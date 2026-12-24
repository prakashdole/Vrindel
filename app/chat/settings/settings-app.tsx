'use client';

import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeftIcon, CreditCardIcon, LockIcon, SunMoonIcon, UserIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { tiers } from '@/lib/plans';
import { auth, useAccount } from '../../accounts';
import { day, openBilling, type Entitlement } from '../../billing';
import { useChatTheme } from '../theme';

const panels = [
  ['Profile', UserIcon], ['Appearance', SunMoonIcon], ['Privacy & data', LockIcon], ['Plan & billing', CreditCardIcon],
] as const;
type Panel = (typeof panels)[number][0];

const statusLabels: Record<string, string> = {
  active: 'Active', ending: 'Ending', pending: 'Waiting for payment confirmation', failed: 'Payment failed', canceled: 'Canceled', expired: 'Expired',
};

export function SettingsApp() {
  const { userId, pending, open } = useAccount();
  const { theme, choose } = useChatTheme();
  const session = auth.useSession();
  const [panel, setPanel] = useState<Panel>('Plan & billing');
  const [state, setState] = useState<'loading' | 'failed' | Entitlement | null>('loading');
  const [back, setBack] = useState('/chat');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function read() {
    setState('loading');
    try {
      const response = await fetch('/api/billing/status');
      if (!response.ok) throw new Error('status');
      setState(((await response.json()) as { entitlement?: Entitlement | null }).entitlement ?? null);
    } catch { setState('failed'); }
  }

  useEffect(() => { if (userId) void read(); }, [userId]);
  useEffect(() => {
    try {
      const last = sessionStorage.getItem('vrindel:last-chat');
      if (last?.startsWith('/chat/')) setBack(last);
    } catch { /* Stay on the chat home if storage is blocked. */ }
  }, []);

  if (!userId) return <main className="chat-gate" data-cilo-look="chat"><div className="gate-copy">
    {pending ? <p role="status">Checking your account…</p> : <>
      <h1>Sign in to manage your account</h1>
      <div><Button type="button" size="lg" onClick={() => open('login')}>Sign in</Button></div>
    </>}
  </div></main>;

  const entitlement = state && typeof state === 'object' ? state : null;
  const until = entitlement?.status === 'ending' ? entitlement.cancelAt : entitlement?.status === 'active' ? entitlement.renewsAt : null;
  const tier = tiers.find(item => item.id === entitlement?.plan);

  return <div className="settings" data-cilo-look="chat">
    <nav aria-label="Settings">
      <a className="side-button" href={back}><ArrowLeftIcon aria-hidden/><span>Back to chat</span></a>
      <div>{panels.map(([name, Icon]) => <button key={name} type="button" aria-current={panel === name ? 'page' : undefined}
        ref={node => { if (node && panel === name) node.scrollIntoView({ block: 'nearest', inline: 'center' }); }} onClick={() => setPanel(name)}>
        {panel === name && <motion.i layoutId="settings-panel" transition={{ type: 'spring', stiffness: 480, damping: 40 }}/>}
        <Icon aria-hidden/><span>{name}</span></button>)}</div>
    </nav>
    <main aria-live="polite">
      <h1>{panel}</h1>
      {panel === 'Profile' && <>
        <dl className="rows"><div><dt>Email</dt><dd>{session.data?.user.email}</dd></div></dl>
        <Button type="button" variant="outline" onClick={() => void auth.signOut().then(() => location.assign('/'))}>Sign out</Button>
      </>}
      {panel === 'Appearance' && <div className="themes" role="radiogroup" aria-label="Chat theme">
        {(['dark', 'light'] as const).map(item => <button key={item} type="button" role="radio" aria-checked={theme === item} data-theme={item} onClick={() => choose(item)}>
          <span aria-hidden="true"><i/><i/><i/></span>{item === 'dark' ? 'Dark' : 'Light'}</button>)}
      </div>}
      {panel === 'Privacy & data' && <dl className="rows rows-long">
        <div><dt>Conversations</dt><dd>Saved with your account so you can reopen and search them. Delete one from its menu in the sidebar.</dd></div>
        <div><dt>What models receive</dt><dd>Your new question, attached files and the earlier messages you allow. Check it any time with Review what’s shared.</dd></div>
        <div><dt>On this device</dt><dd>Your unsent draft, theme, and favorite and recent models.</dd></div>
        <div><dt>Payments</dt><dd>Dodo Payments handles card details. Vrindel never sees them.</dd></div>
      </dl>}
      {panel === 'Plan & billing' && (state === 'loading' ? <p className="settings-wait"><Spinner/>Checking your plan…</p>
        : state === 'failed' ? <div className="settings-card"><p>We couldn’t check your plan.</p><Button type="button" variant="outline" onClick={() => void read()}>Check again</Button></div>
        : entitlement && tier ? <>
          <div className="settings-card">
            <div><h2>{tier.name}</h2><p>{tier.promise}</p></div>
            <p className="settings-price">${tier.price}<small>/ month</small></p>
          </div>
          <dl className="rows">
            <div><dt>Status</dt><dd>{statusLabels[entitlement.status] ?? entitlement.status}</dd></div>
            {until && <div><dt>{entitlement.status === 'ending' ? 'Access until' : 'Renews'}</dt><dd>{day(until)}</dd></div>}
            <div><dt>Opus, Sonnet, Sol by GPT and Terra</dt><dd>Unlimited</dd></div>
            <div><dt>Top frontier models such as Fable and Astra</dt><dd>{tier.limited}</dd></div>
            <div><dt>Uncensored models</dt><dd>{tier.limited}</dd></div>
          </dl>
          <div className="settings-actions">
            {entitlement.provider === 'dodo' && <Button type="button" disabled={busy} onClick={() => {
              setBusy(true);
              void openBilling().then(message => { setError(message); setBusy(false); });
            }}>{busy && <Spinner data-icon="inline-start"/>}Manage billing</Button>}
            <Button nativeButton={false} variant="outline" render={<a href="/#plans"/>}>Compare plans</Button>
          </div>
          {entitlement.provider === 'dodo' && <p className="settings-note">Change or cancel your plan, update your card and download invoices with Dodo Payments.</p>}
          {error && <p role="alert">{error}</p>}
        </> : <div className="settings-card"><div><h2>No active plan</h2><p>Choose Core or Pro to start chatting.</p></div>
          <Button nativeButton={false} render={<a href="/#plans"/>}>See plans</Button></div>)}
    </main>
  </div>;
}
