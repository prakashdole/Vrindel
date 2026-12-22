// Creates only sandbox products and prices. Never creates a customer or starts a subscription.
import Stripe from 'stripe';
import { isTestKey, matchesMonthlyPrice, tiers } from '../lib/plans.ts';

const key = process.env.STRIPE_SECRET_KEY;
if (!isTestKey(key)) {
  console.error('Set a Stripe sandbox secret key in .env.local. Live keys are disabled.');
  process.exitCode = 1;
} else {
  const stripe = new Stripe(key, { timeout: 10000, maxNetworkRetries: 1 });
  for (const tier of tiers) {
    const variable = 'STRIPE_' + tier.id.toUpperCase() + '_PRICE_ID';
    const lookup = 'abcde_' + tier.id + '_usd_monthly';
    try {
      const configured = process.env[variable];
      let price = configured
        ? await stripe.prices.retrieve(configured)
        : (await stripe.prices.list({ lookup_keys: [lookup] })).data[0];
      price ??= await stripe.prices.create({
        product_data: { name: 'ABCDE ' + tier.name },
        currency: 'usd',
        recurring: { interval: 'month' },
        unit_amount: tier.price * 100,
        lookup_key: lookup,
      }, { idempotencyKey: lookup });
      if (!matchesMonthlyPrice(price, tier)) {
        console.error('Verify ' + variable + ' in the Stripe sandbox. Expected $' + tier.price + ' USD monthly without a trial.');
        process.exitCode = 1;
        break;
      }
      console.log(variable + '=' + price.id);
    } catch (error) {
      console.error('Stripe could not set up ' + tier.name + '. Verify the key, price and permissions.', error.code || error.type);
      process.exitCode = 1;
      break;
    }
  }
}
