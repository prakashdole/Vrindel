import 'server-only';
import { isTestKey } from './plans';

// Only the availability flags cross the server/client boundary.
export const authURL = process.env.BETTER_AUTH_URL;
const configured = !!authURL && (process.env.BETTER_AUTH_SECRET?.length ?? 0) >= 32;
export const authEnabled = process.env.NODE_ENV === 'development' || configured;

function provider(clientId?: string, clientSecret?: string) {
  if (configured && clientId && clientSecret) return { clientId, clientSecret };
}

export const socialProviders = {
  google: provider(process.env.GOOGLE_CLIENT_ID, process.env.GOOGLE_CLIENT_SECRET),
  github: provider(process.env.GITHUB_CLIENT_ID, process.env.GITHUB_CLIENT_SECRET),
};

const key = process.env.STRIPE_SECRET_KEY;
const webhook = process.env.STRIPE_WEBHOOK_SECRET;
const core = process.env.STRIPE_CORE_PRICE_ID;
const pro = process.env.STRIPE_PRO_PRICE_ID;

// Historical Stripe test checkout. New purchases use Dodo when that gateway is configured.
export const billingConfig = configured && isTestKey(key) &&
  webhook?.startsWith('whsec_') && core?.startsWith('price_') && pro?.startsWith('price_') && core !== pro
  ? { key, webhook, prices: { core, pro } }
  : null;

function dodoTestKey(value?: string) {
  return !!value && /^(dodo_test_|test_)/.test(value);
}

const dodoKey = process.env.DODO_PAYMENTS_API_KEY;
const dodoWebhook = process.env.DODO_PAYMENTS_WEBHOOK_KEY;
const dodoCore = process.env.DODO_CORE_PRODUCT_ID;
const dodoPro = process.env.DODO_PRO_PRODUCT_ID;

// Live Dodo charges stay disabled. An unconfigured product remains unavailable.
export const dodoConfig = dodoTestKey(dodoKey) && !!dodoWebhook &&
  !!dodoCore && !!dodoPro && dodoCore !== dodoPro &&
  process.env.DODO_PAYMENTS_ENVIRONMENT !== 'live_mode'
  ? { key: dodoKey, webhook: dodoWebhook, products: { core: dodoCore, pro: dodoPro }, host: 'https://test.dodopayments.com' }
  : null;

export const checkoutAvailable = !!dodoConfig;

export function missingDodoSettings() {
  return [
    !dodoTestKey(dodoKey) && 'DODO_PAYMENTS_API_KEY',
    !dodoWebhook && 'DODO_PAYMENTS_WEBHOOK_KEY',
    !dodoCore && 'DODO_CORE_PRODUCT_ID',
    !dodoPro && 'DODO_PRO_PRODUCT_ID',
    process.env.DODO_PAYMENTS_ENVIRONMENT === 'live_mode' && 'DODO_PAYMENTS_ENVIRONMENT',
  ].filter(Boolean) as string[];
}
