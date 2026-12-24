import { toNextJsHandler } from 'better-auth/next-js';
import { authEnabled } from '@/lib/auth-config';
import { getAuth } from '@/lib/auth';

export const { GET, POST } = toNextJsHandler(async request => {
  if (!authEnabled) return Response.json({ message: 'Sign-in is unavailable.' }, { status: 503 });
  return (await getAuth()).handler(request);
});
