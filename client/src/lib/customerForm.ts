import { keepTypedDuringSave } from './keepTyped';

// The editable part of a customer on the Customers detail page.
export interface CustomerForm { notes: string; tags: string; email: string; phone: string }

export function customerForm(c: { notes: string | null; tags: string[]; email: string | null; phone: string | null }): CustomerForm {
  return { notes: c.notes ?? '', tags: c.tags.join(', '), email: c.email ?? '', phone: c.phone ?? '' };
}

// The detail page reloads the customer after a save and after a stage change. The reloaded record
// must not undo what the merchant typed: a field that differs from `base` (the last value known to
// be stored) keeps the typed text and is still unsaved; every other field takes the stored value.
// With no base yet (the first load) the stored record is taken as is.
export function reloadCustomerForm(current: CustomerForm, base: CustomerForm | null, stored: CustomerForm): { value: CustomerForm; pending: boolean } {
  if (!base) return { value: stored, pending: false };
  return keepTypedDuringSave(current, base, stored);
}
