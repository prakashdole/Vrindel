import { applyDodoEvent, rememberEvent, seenEvent, verifyWebhook } from '@/lib/dodo';
import { dodoConfig } from '@/lib/auth-config';

export async function POST(request: Request) {
  if (!dodoConfig) return Response.json({ message: 'Webhook unavailable.' }, { status: 503 });
  const raw = await request.text();
  if (!verifyWebhook(raw, request.headers)) return Response.json({ message: 'Invalid signature.' }, { status: 400 });
  const id = request.headers.get('webhook-id') ?? '';
  if (seenEvent(id)) return Response.json({ received: true, duplicate: true });
  let event: { type?: string; data?: Record<string, unknown>; timestamp?: string };
  try { event = JSON.parse(raw); } catch { return Response.json({ message: 'Unreadable event.' }, { status: 400 }); }
  // A failure here answers with an error, so the provider sends the event again.
  applyDodoEvent(event);
  rememberEvent(id);
  return Response.json({ received: true });
}
