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
