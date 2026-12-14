// The plan cards on the home and /pricing pages. Read from the confirmed ladder in
// packages/core (the same list the API serves at /api/pricing and the FAQ and structured
// data use), so the prices on the site cannot drift from what checkout charges.
import { SITE_LADDER, type Plan } from '../../../packages/core/src/pricing';

export interface PlanCard {
  id: string;            // short id, e.g. 'starter'
  name: string;
  price: number;         // US dollars a month
  replies: number;       // AI drafted replies a month; -1 = unlimited
  sources: number;       // connected sources; -1 = unlimited
  contactOnly: boolean;  // sold by contract: the card links to email, not sign up
}

export function planCards(ladder: Plan[] = SITE_LADDER): PlanCard[] {
  return ladder.map((p) => ({
    id: p.slug.replace(/^eqence-/, ''),
    name: p.name,
    price: p.monthlyUsd,
    replies: p.aiActionsPerMonth,
    sources: p.channels,
    contactOnly: Boolean(p.contactOnly),
  }));
}

/** Lowest self serve monthly price, for copy such as "start at $29 a month". */
export function lowestMonthlyUsd(ladder: Plan[] = SITE_LADDER): number {
  return Math.min(...ladder.filter((p) => !p.contactOnly).map((p) => p.monthlyUsd));
}

const num = (v: number) => v.toLocaleString('en-US');

/**
 * The three feature lines on a plan card, in the visitor's language.
 * "Unlimited" lines have their own keys so each language can order the words itself
 * (Arabic puts "unlimited" after the noun and agrees with it; Japanese drops the counter 件).
 * One source has its own key because Arabic says "one connected source" without the digit.
 * Numbers always use Latin digits with a comma, the same as the prices next to them.
 */
export function planFeatureLines(plan: PlanCard, t: (key: string) => string): string[] {
  const replies = plan.replies === -1
    ? t('pricing.f.replies_unlimited')
    : `${num(plan.replies)} ${t('pricing.f.replies')}`;
  const sources = plan.sources === -1
    ? t('pricing.f.sources_unlimited')
    : plan.sources === 1
      ? t('pricing.f.source_one')
      : `${num(plan.sources)} ${t('pricing.f.sources')}`;
  return [replies, sources, t('pricing.f.included')];
}
