'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CheckIcon } from 'lucide-react';
import Counter from '@/components/Counter';
import { Alert, AlertDescription } from '@/components/reui/alert';
import { Badge } from '@/components/reui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { GlowingEffect } from '@/components/ui/glowing-effect';
import { Spinner } from '@/components/ui/spinner';
import { Headline } from '@/components/vrindel/headline';
import { includedBenefits, tiers, type PlanId, type Tier } from '@/lib/plans';
import { useAccount } from './accounts';
import { day, openBilling, type Entitlement } from './billing';

type PlanStatus = 'loading' | 'failed' | 'unconfirmed' | 'none' | { plan: PlanId; ending: boolean; until?: string | null; managed: boolean };

const activePlan = (item?: Entitlement | null): PlanStatus | null => item && (item.status === 'active' || item.status === 'ending')
  ? { plan: item.plan as PlanId, ending: item.status === 'ending', until: item.status === 'ending' ? item.cancelAt : item.renewsAt, managed: item.provider === 'dodo' } : null;

function resultWait(result: string | null, read: () => Promise<void>) {
  if (result !== 'complete') return () => {};
  const timer = window.setInterval(() => { void read(); }, 2500);
  return () => window.clearInterval(timer);
}

export function Plans() {
  const { userId, billing } = useAccount();
  return <section id="plans" aria-labelledby="plans-title">
    <Headline id="plans-title" lines={['Every model. Choose how much you use.']}/>
    <p>Switch between models in one conversation, on either plan.</p>
    <Comparison key={userId} userId={userId}/>
    <p className="plans-note">{billing ? 'Your draft stays in this browser through sign-in and checkout.' : 'Plan preview. Checkout isn’t open yet.'}</p>
  </section>;
}

function Comparison({ userId }: { userId?: string }) {
  const { pending, billing, open, review, setReview } = useAccount();
  const [choice, setChoice] = useState<PlanId>('core');
  const [status, setStatus] = useState<PlanStatus>(userId ? 'loading' : 'none');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [canceled, setCanceled] = useState(false);
  const selected = tiers.find(tier => tier.id === choice)!;

  useEffect(() => {
    if (!userId) return;
    let disposed = false;
    const url = new URL(location.href);
    const result = url.searchParams.get('billing');
    setCanceled(result === 'canceled');
    setStatus('loading');
    async function read() {
      try {
        const response = await fetch('/api/billing/status');
        if (disposed) return;
        if (!response.ok) return setStatus('failed');
        const active = activePlan((await response.json() as { entitlement?: Entitlement | null }).entitlement);
        if (active) {
          setStatus(active);
        } else if (result === 'complete') {
          return setStatus('unconfirmed');
        } else {
          setStatus('none');
        }
        if (result) {
          url.searchParams.delete('billing');
          history.replaceState(history.state, '', url);
        }
      } catch {
        if (!disposed) setStatus('failed');
      }
    }
    void read();
    const timer = resultWait(result, read);
    return () => { disposed = true; timer(); };
  }, [userId]);

  function choose(plan: PlanId) {
    setChoice(plan);
    setError('');
  }

  // Changing an existing plan happens in the provider's portal, which shows the amount and asks before charging.
  async function manage() {
    if (busy) return;
    setBusy(true);
    setError(await openBilling());
    setBusy(false);
  }

  function startReview() {
    setError('');
    if (!userId) open('signup', selected);
    else setReview(selected);
  }

  async function checkout(tier: Tier) {
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      const response = await fetch('/api/billing/checkout', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ plan: tier.id }),
      });
      const data = await response.json() as { url?: string; message?: string };
      if (!response.ok || !data.url) {
        setError(data.message || 'Checkout is unavailable.');
        return;
      }
      const allowed = ['https://test.checkout.dodopayments.com', 'https://checkout.dodopayments.com'];
      if (!allowed.includes(new URL(data.url).origin)) {
        setError('Checkout returned an unexpected destination.');
        return;
      }
      location.assign(data.url);
    } catch {
      setError('Couldn’t reach Dodo Payments. Check your connection and try again.');
    } finally {
      setBusy(false);
    }
  }

  return <>
    <div className="plan-picker">
      <RadioGroup className="plan-options" value={choice} onValueChange={value => choose(value as PlanId)} aria-label="Paid plans">
        {tiers.map(tier =>
          <label key={tier.id} className="plan-option" data-selected={choice === tier.id ? '' : undefined}>
            {choice === tier.id && <motion.i className="plan-outline" layoutId="plan-outline" aria-hidden="true"
              transition={{ type: 'spring', stiffness: 420, damping: 36 }}/>}
            <RadioGroupItem value={tier.id}/>
            <span>
              <strong>{tier.name}</strong>
              <small>{tier.promise}</small>
            </span>
            <b>${tier.price} / month</b>
          </label>)}
      </RadioGroup>
      <aside className="plan-summary" aria-live="polite">
        <GlowingEffect disabled={false} variant="white" spread={40} proximity={80} inactiveZone={0.1} borderWidth={1} movementDuration={1.1}/>
        <div className="plan-art" aria-hidden="true">
          <AnimatePresence initial={false}>
            <motion.img key={selected.id} src={`/motion/ribbons60/assembly-1280/${selected.frame}.webp`} alt="" loading="lazy"
              initial={{ opacity: 0, scale: 1.08, rotate: -4 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}/>
          </AnimatePresence>
        </div>
        <h3>{selected.name}</h3>
        <p className="plan-price"><Counter value={selected.price} prefix="$" fontSize="1em" intro={false} duration={0.6}/><small>/ month</small></p>
        <p className="plan-promise">{selected.promise}</p>
        <dl>
          {[['Model catalog', selected.catalog], ['Opus, Sonnet, Sol by GPT and Terra', 'Unlimited'],
            ['Top frontier models such as Fable and Astra', selected.limited], ['Uncensored models', selected.limited]].map(([term, value]) =>
            <div key={term}><dt>{term}</dt><dd><motion.span key={value} initial={{ opacity: 0, y: 6, filter: 'blur(4px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} transition={{ duration: 0.3 }}>{value}</motion.span></dd></div>)}
        </dl>
        {status === 'none' && <Button type="button" size="lg" disabled={pending || busy} onClick={startReview}>
          {choice === 'core' ? 'Choose Core' : 'Choose Pro'}
        </Button>}
        {typeof status === 'object' && status.managed && status.plan !== choice && <Button type="button" size="lg" disabled={busy} onClick={() => void manage()}>
          Change to {choice === 'core' ? 'Core' : 'Pro'} in billing
        </Button>}
      </aside>
      <div className="plan-benefits">
        <h3>Included in both plans</h3>
        <ul>{includedBenefits.map(item => <li key={item}><CheckIcon aria-hidden/>{item}</li>)}</ul>
      </div>
      <article className="api-card" aria-label="API access">
        <p>API access</p>
        <p>Coming soon</p>
      </article>
    </div>
    <div aria-live="polite" className="flex flex-wrap items-center gap-3 text-sm">
      {status === 'loading' && <span className="mt-4 flex items-center gap-2"><Spinner/>Checking your subscription…</span>}
      {status === 'none' && canceled && <p className="mt-4">Checkout canceled.</p>}
      {(status === 'failed' || status === 'unconfirmed') && <div className="mt-4 flex flex-wrap items-center gap-3">
        <p>{status === 'failed' ? 'We couldn’t check your plan.' : 'Waiting for payment confirmation'}</p>
        <Button type="button" variant="outline" onClick={() => { setStatus('loading'); void fetch('/api/billing/status').then(async response => {
          if (!response.ok) return setStatus('failed');
          const active = activePlan((await response.json() as { entitlement?: Entitlement | null }).entitlement);
          setStatus(active ?? (status === 'unconfirmed' ? 'unconfirmed' : 'none'));
        }).catch(() => setStatus('failed')); }}>Check again</Button>
      </div>}
      {typeof status === 'object' && <div className="mt-4 flex flex-wrap items-center gap-3">
        <Badge variant="outline">{status.plan === 'pro' ? 'Pro' : 'Core'} · {status.ending ? 'Ending' : 'Current plan'}</Badge>
        {status.until && <span>{status.ending ? 'Access until ' : 'Renews '}{day(status.until)}</span>}
        <Button nativeButton={false} render={<a href="/chat"/>}>Open chat</Button>
        <Button nativeButton={false} render={<a href="/chat/settings"/>} variant="outline">Plan & billing</Button>
      </div>}
      {error && <Alert variant="destructive"><AlertDescription>{error}</AlertDescription></Alert>}
    </div>
    <Dialog open={!!review && status === 'none' && (!billing || !!userId)}
      onOpenChange={value => { if (!value && !busy) setReview(undefined); }}>
      <DialogContent showCloseButton={!busy}>
        <DialogHeader>
          <DialogTitle>Review {review?.name}</DialogTitle>
          <DialogDescription>${review?.price} USD per month. Renews monthly until canceled.</DialogDescription>
        </DialogHeader>
        {billing ? <>
          <p className="text-muted-foreground">You will leave Vrindel to finish payment with Dodo Payments in test mode. Returning from checkout does not by itself activate a plan.</p>
          {error && <Alert variant="destructive"><AlertDescription>{error}</AlertDescription></Alert>}
          <Button type="button" disabled={busy} onClick={() => review && checkout(review)}>
            {busy && <Spinner data-icon="inline-start"/>}{review?.id === 'pro' ? 'Continue with Pro' : 'Continue with Core'}
          </Button>
        </> : <>
          <p className="text-muted-foreground">Checkout isn’t open yet. You can still try the scripted example and build prompts.</p>
          <DialogClose render={<Button type="button" variant="outline"/>}>Back to plans</DialogClose>
        </>}
      </DialogContent>
    </Dialog>
  </>;
}
