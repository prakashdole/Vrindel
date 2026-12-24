import type Stripe from 'stripe';

// The homepage, checkout and entitlement checks all use the same USD amounts.
export const tiers = [
  {
    id: 'core', name: 'Core', price: 10, frame: 85,
    promise: 'Every model, with room to explore.',
    catalog: 'Every model',
    unlimited: 'Opus, Sonnet, Sol by GPT and Terra',
    limited: 'Generous, limited access',
  },
  {
    id: 'pro', name: 'Pro', price: 30, frame: 162,
    promise: 'Every model. Unlimited access.',
    catalog: 'Every model',
    unlimited: 'Every model',
    limited: 'Unlimited',
  },
] as const;

export type Tier = typeof tiers[number];
export type PlanId = Tier['id'];

export function isPlanId(value: unknown): value is PlanId {
  return value === 'core' || value === 'pro';
}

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

export const includedBenefits = [
  'Switch models without starting over',
  'Ask questions about files',
  'Compare answers side by side',
  'Save and search conversations',
  'Dictate and edit a message',
  'Review what each model receives',
] as const;
