import 'server-only';
import { randomBytes } from 'node:crypto';
import { mkdirSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { betterAuth } from 'better-auth';
import { authEnabled, authURL, billingConfig, socialProviders } from '@/lib/auth-config';
import { billingPlugins, checkPlan } from '@/lib/stripe';

async function createAuth() {
  mkdirSync('.data', { recursive: true, mode: 0o700 });
  const database = new DatabaseSync(process.env.AUTH_DATABASE_PATH || '.data/accounts.sqlite');
  const auth = betterAuth({
    appName: 'Vrindel',
    database,
    baseURL: authURL || { allowedHosts: ['localhost:*', '127.0.0.1:*'], protocol: 'http' },
    secret: process.env.BETTER_AUTH_SECRET || randomBytes(32).toString('base64url'),
    emailAndPassword: { enabled: true, minPasswordLength: 12 },
    socialProviders,
    plugins: billingPlugins(),
    hooks: { before: checkPlan },
    account: { encryptOAuthTokens: true, accountLinking: { enabled: false } },
    advanced: { cookiePrefix: 'abcde' },
    rateLimit: { enabled: true },
  });
  try {
    await (await auth.$context).runMigrations();
    return auth;
  } catch (error) {
    database.close();
    throw error;
  }
}

let ready: ReturnType<typeof createAuth> | undefined;

export async function getAuth() {
  if (!authEnabled) throw new Error('Sign-in is unavailable.');
  ready ??= createAuth().catch(error => {
    ready = undefined;
    throw error;
  });
  return ready;
}

export async function getSessionUser(request: Request) {
  if (!authEnabled) return null;
  const auth = await getAuth();
  const session = await auth.api.getSession({ headers: request.headers });
  return session?.user ?? null;
}

export { billingConfig };
