// Only the availability flags cross the server/client boundary.
export const authURL = process.env.BETTER_AUTH_URL;
export const authEnabled = process.env.NODE_ENV === 'development' ||
  Boolean(authURL && process.env.BETTER_AUTH_SECRET && process.env.BETTER_AUTH_SECRET.length >= 32);

function provider(clientId?: string, clientSecret?: string) {
  if (authURL && clientId && clientSecret) return { clientId, clientSecret };
}

export const socialProviders = {
  google: provider(process.env.GOOGLE_CLIENT_ID, process.env.GOOGLE_CLIENT_SECRET),
  github: provider(process.env.GITHUB_CLIENT_ID, process.env.GITHUB_CLIENT_SECRET),
};
