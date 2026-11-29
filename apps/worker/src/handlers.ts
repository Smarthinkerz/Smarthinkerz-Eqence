import {
  aiConfigFromEnv, classifyInteraction, judgeme, loadConnection, upsertInteractions,
} from '@eqence/core';
import { connections, interactions, responses, tenants, user, type Db } from '@eqence/db';
import { and, eq, sql } from 'drizzle-orm';
import type { Handler } from './outbox';

// Kept in responses.error while a reply is being posted to the store (see response.publish).
export const PUBLISH_IN_FLIGHT = 'publish in flight';
export const PUBLISH_UNCONFIRMED = 'Eqence could not confirm whether the store received this reply. Check the review on the store before you approve it again';

const MAX_PAGES_PER_SYNC = 200; // 200 x 50 = 10,000 reviews per pass

async function markConnectionError(db: Db, connectionId: string, err: unknown) {
  const message = err instanceof Error ? err.message : String(err);
  await db.update(connections).set({ status: 'error', error: message.slice(0, 500), updatedAt: new Date() })
    .where(eq(connections.id, connectionId));
}

// Outside services are injectable so tests can stub them; production uses the defaults.
export type HandlerDeps = {
  connector: Pick<typeof judgeme, 'ingest' | 'fetchReview' | 'publish'>;
  loadConnection: typeof loadConnection;
  fetchImpl: typeof fetch;
};

export function buildHandlers(db: Db, overrides: Partial<HandlerDeps> = {}): Record<string, Handler> {
  const deps: HandlerDeps = { connector: judgeme, loadConnection, fetchImpl: (...a) => fetch(...a), ...overrides };
  const { connector } = deps;
  return {
    'system.noop': async () => {},

    // Full pass over a store's reviews. Upserts are idempotent, so retries are safe.
    'connection.sync': async (payload) => {
      const { connectionId } = payload as { connectionId: string };
      const loaded = await deps.loadConnection(db, connectionId);
      if (!loaded || loaded.row.status === 'revoked') return;
      let cursor = null as Record<string, unknown> | null;
      try {
        for (let i = 0; i < MAX_PAGES_PER_SYNC; i++) {
          const page = await connector.ingest(loaded.ctx, cursor);
          await upsertInteractions(db, { id: connectionId, tenantId: loaded.row.tenantId, source: loaded.row.source }, page.interactions);
          cursor = page.cursor;
          if (!page.hasMore) break;
        }
        await db.update(connections).set({ cursor, lastSyncAt: new Date(), status: 'active', error: null, updatedAt: new Date() })
          .where(eq(connections.id, connectionId));
      } catch (err) {
        await markConnectionError(db, connectionId, err);
        throw err;
      }
    },

    // A verified webhook named a review: fetch the authoritative copy and upsert it.
    'judgeme.review': async (payload) => {
      const { connectionId, reviewId } = payload as { connectionId: string; reviewId: string };
      const loaded = await deps.loadConnection(db, connectionId);
      if (!loaded || loaded.row.status !== 'active') return;
      const item = await connector.fetchReview(loaded.ctx, reviewId);
      await upsertInteractions(db, { id: connectionId, tenantId: loaded.row.tenantId, source: loaded.row.source }, [item]);
    },

    'interaction.classify': async (payload) => {
      const { interactionId } = payload as { interactionId: string };
      await classifyInteraction(db, aiConfigFromEnv(), interactionId);
    },

    'response.publish': async (payload, job) => {
      const { responseId } = payload as { responseId: string };
      const [r] = await db.select().from(responses).where(eq(responses.id, responseId));
      if (!r || r.status !== 'approved') return; // rejected or already published meanwhile
      // An earlier attempt reached the store call and never recorded how it ended (the
      // database update after a successful post failed, or the worker stopped mid call).
      // The store may already show this reply, so posting again could send the customer a
      // second reply and a second email. Stop and let the merchant check first.
      if (r.error === PUBLISH_IN_FLIGHT) {
        await db.update(responses).set({ status: 'failed', error: PUBLISH_UNCONFIRMED, updatedAt: new Date() })
          .where(and(eq(responses.id, r.id), eq(responses.status, 'approved')));
        return;
      }
      const [it] = await db.select().from(interactions).where(eq(interactions.id, r.interactionId));
      const loaded = it?.connectionId ? await deps.loadConnection(db, it.connectionId) : null;
      if (!it || !loaded) {
        await db.update(responses).set({ status: 'failed', error: 'source connection no longer exists', updatedAt: new Date() }).where(eq(responses.id, r.id));
        return;
      }
      // Record that the store call is starting. Approving again clears it (approveResponse
      // sets error to null), and every way the call can end below overwrites it.
      const [claimed] = await db.update(responses).set({ error: PUBLISH_IN_FLIGHT, updatedAt: new Date() })
        .where(and(eq(responses.id, r.id), eq(responses.status, 'approved'), sql`${responses.error} is distinct from ${PUBLISH_IN_FLIGHT}`))
        .returning({ id: responses.id });
      if (!claimed) return; // changed meanwhile (rejected, edited, or another worker has it)
      let out: { externalId: string | null };
      try {
        out = await connector.publish(loaded.ctx, { interactionExternalId: it.externalId, channelType: it.channelType }, r.body);
      } catch (err) {
        const message = (err instanceof Error ? err.message : String(err)).slice(0, 500);
        // A 4xx will not fix itself: fail visibly so the merchant can edit and retry.
        // Network or 5xx: the outbox retries with backoff. On the last attempt, mark the reply
        // failed too, so it does not sit as "approved" forever after the job is dead-lettered.
        // Either way the error replaces the in flight marker, so a retry posts again.
        const fail = /returned 4\d\d/.test(message) || job?.final;
        await db.update(responses).set({ ...(fail ? { status: 'failed' as const } : {}), error: message, updatedAt: new Date() })
          .where(and(eq(responses.id, r.id), eq(responses.status, 'approved')));
        if (/returned 4\d\d/.test(message)) return;
        throw err;
      }
      // The store accepted the reply. If recording that fails, the marker stays and the next
      // attempt marks the reply failed instead of posting it a second time.
      await db.update(responses).set({ status: 'published', publishedAt: new Date(), externalId: out.externalId, error: null, updatedAt: new Date() })
        .where(and(eq(responses.id, r.id), eq(responses.status, 'approved')));
      await db.update(interactions).set({ status: 'responded' }).where(eq(interactions.id, it.id));
    },

    // One email per negative interaction to the workspace owner.
    'alert.negative': async (payload) => {
      const { interactionId } = payload as { interactionId: string };
      const [row] = await db.select({ it: interactions, email: user.email, store: tenants.name })
        .from(interactions).innerJoin(tenants, eq(tenants.id, interactions.tenantId)).innerJoin(user, eq(user.id, tenants.ownerUserId))
        .where(eq(interactions.id, interactionId));
      if (!row) return;
      const key = process.env.RESEND_API_KEY;
      if (!key) throw new Error('RESEND_API_KEY is not set; alert stays queued');
      const stars = row.it.rating != null ? `${row.it.rating}/5 stars` : 'no rating';
      const excerpt = row.it.body.slice(0, 400);
      const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
      const link = `${process.env.WEB_URL || 'https://www.eqence.com'}/app/inbox?i=${row.it.id}`;
      const res = await deps.fetchImpl('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          from: process.env.EMAIL_FROM || 'Eqence <noreply@smarthinkerz.com>',
          to: [row.email],
          subject: `Negative review needs a reply (${stars})`,
          text: `A customer left a negative review${row.it.subject ? ` on ${row.it.subject}` : ''} (${stars}):\n\n"${excerpt}"\n\nReply: ${link}`,
          html: `<p>A customer left a negative review${row.it.subject ? ` on <b>${esc(row.it.subject)}</b>` : ''} (${esc(stars)}):</p><blockquote>${esc(excerpt)}</blockquote><p><a href="${esc(link)}">Draft a reply in Eqence</a></p>`,
        }),
      });
      if (!res.ok) throw new Error(`Resend returned ${res.status}: ${(await res.text()).slice(0, 200)}`);
    },
  };
}
