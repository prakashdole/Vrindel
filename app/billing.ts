export type Entitlement = { plan: string; status: string; provider?: string; renewsAt?: string | null; cancelAt?: string | null };

export const day = (value: string) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString(undefined, { dateStyle: 'long' });
};

/** Leaves for the payment provider's billing page. Returns a message only when that fails. */
export async function openBilling(): Promise<string> {
  try {
    const response = await fetch('/api/billing/portal', { method: 'POST' });
    const data = await response.json() as { url?: string; message?: string };
    if (!response.ok || !data.url) return data.message || 'Billing is unavailable.';
    location.assign(data.url);
    return '';
  } catch {
    return 'Couldn’t reach billing. Check your connection and try again.';
  }
}
