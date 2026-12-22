import type Stripe from 'stripe';

// The homepage, Stripe configuration and price checks all use the same USD amounts.
export const tiers = [
  { id: 'core', name: 'Core', price: 10, frame: 85 },
  { id: 'pro', name: 'Pro', price: 30, frame: 162 },
] as const;

export type Tier = typeof tiers[number];

export function isTestKey(value?: string): value is string {
  return !!value && /^(sk|rk)_test_\w+$/.test(value);
}

export function matchesMonthlyPrice(price: Stripe.Price, tier: Tier) {
  return price.active && !price.livemode && price.currency === 'usd' &&
    price.unit_amount === tier.price * 100 && price.billing_scheme === 'per_unit' &&
    !price.transform_quantity && price.recurring?.interval === 'month' &&
    price.recurring.interval_count === 1 && price.recurring.usage_type === 'licensed' &&
    !price.recurring.trial_period_days;
}

export const billingUrls = {
  successUrl: '/?billing=complete#plans',
  cancelUrl: '/?billing=canceled#plans',
  returnUrl: '/#plans',
};
