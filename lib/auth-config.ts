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

// The homepage is a preview. Never collect a live payment for the scripted demo.
export const billingConfig = configured && isTestKey(key) &&
  webhook?.startsWith('whsec_') && core?.startsWith('price_') && pro?.startsWith('price_') && core !== pro
  ? { key, webhook, prices: { core, pro } }
  : null;
