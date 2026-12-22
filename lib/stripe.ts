import 'server-only';
import { stripe } from '@better-auth/stripe';
import { APIError, createAuthMiddleware } from 'better-auth/api';
import Stripe from 'stripe';
import { billingConfig } from './auth-config';
import { billingUrls, matchesMonthlyPrice, tiers } from './plans';

export const checkPlan = createAuthMiddleware(async context => {
  if (context.path !== '/subscription/upgrade') return;
  const body = context.body;
  // Checkout is for a single personal plan. Changes to existing plans go through the billing portal.
  if (!tiers.some(tier => tier.id === body.plan) || body.annual || (body.seats ?? 1) !== 1 ||
      body.metadata || body.referenceId || body.subscriptionId || body.scheduleAtPeriodEnd ||
      body.successUrl !== billingUrls.successUrl || body.cancelUrl !== billingUrls.cancelUrl ||
      body.returnUrl !== billingUrls.returnUrl) {
    throw new APIError('BAD_REQUEST', { message: 'Choose a monthly Core or Pro plan.' });
  }
});

export function billingPlugins() {
  if (!billingConfig) return [];
  const { key, webhook, prices } = billingConfig;
  const client = new Stripe(key, {
    httpClient: Stripe.createFetchHttpClient(),
    maxNetworkRetries: 1,
    timeout: 10000,
  });
  return [stripe({
    stripeClient: client,
    stripeWebhookSecret: webhook,
    createCustomerOnSignUp: false,
    subscription: {
      enabled: true,
      plans: tiers.map(tier => ({ name: tier.id, priceId: prices[tier.id] })),
      async getCheckoutSessionParams({ plan, subscription }) {
        const tier = tiers.find(t => t.id === plan.name);
        if (!tier || !plan.priceId) throw new APIError('BAD_REQUEST');
        const price = await client.prices.retrieve(plan.priceId);
        if (!matchesMonthlyPrice(price, tier)) {
          throw new APIError('BAD_REQUEST', { message: 'This Stripe price does not match the plan.' });
        }
        return {
          params: { adaptive_pricing: { enabled: false }, allowed_payment_method_types: ['card'] },
          // Repeat clicks on the same pending subscription share a Checkout session for five minutes.
          options: { idempotencyKey: ['abcde', subscription.id, price.id, Math.floor(Date.now() / 300000)].join('-') },
        };
      },
    },
  })];
}
