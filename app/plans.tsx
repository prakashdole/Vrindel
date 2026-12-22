'use client';

import { useEffect, useState } from 'react';
import { Alert, AlertDescription } from '@/components/reui/alert';
import { Badge } from '@/components/reui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Spinner } from '@/components/ui/spinner';
import { billingUrls, tiers, type Tier } from '@/lib/plans';
import { auth, useAccount } from './accounts';

const features = [
  ['Astra, Fable, Argan', 'Set allowance', 'Unlimited'],
  ['GPT Soul, Opus', 'Unlimited', 'Unlimited'],
  ['Uncensored chat', 'Set allowance', 'Unlimited'],
  ['API access', 'Not included', 'Included'],
];

function TierHeading({ tier }: { tier: Tier }) {
  return <div className="tier-head">
    <img loading="lazy" src={`/motion/ribbons60/assembly-1280/${tier.frame}.webp`} alt=""/>
    <h3>{tier.name}</h3>
    <strong>${tier.price}</strong>
  </div>;
}

type PlanStatus = 'loading' | 'failed' | 'unconfirmed' | 'none' | { tier: Tier; ending: boolean };

export function Plans() {
  const { userId } = useAccount();
  // A session change must discard all billing state, including pending requests.
  return <section id="plans" aria-labelledby="plans-title">
    <h2 id="plans-title">Compare plans</h2>
    <p>Monthly billing in USD. No free trial.</p>
    <Comparison key={userId} userId={userId}/>
  </section>;
}

function Comparison({ userId }: { userId?: string }) {
  const { pending, billing, open, review, setReview } = useAccount();
  const [status, setStatus] = useState<PlanStatus>(billing && userId ? 'loading' : 'none');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [refresh, setRefresh] = useState(0);
  const [canceled, setCanceled] = useState(false);

  useEffect(() => {
    if (!billing || !userId) return;
    let disposed = false;
    const url = new URL(location.href);
    const result = url.searchParams.get('billing');
    setCanceled(result === 'canceled');
    setStatus('loading');
    async function readSubscription() {
      try {
        const response = await auth.subscription.list();
        if (disposed) return;
        if (response.error) return setStatus('failed');
        const subscription = response.data.find(sub => sub.status === 'active');
        const tier = tiers.find(item => item.id === subscription?.plan);
        if (subscription && tier) {
          setStatus({ tier, ending: !!(subscription.cancelAtPeriodEnd || subscription.cancelAt) });
        } else if (result === 'complete') {
          // A return link never proves payment. Wait for the server's signed Stripe confirmation.
          return setStatus('unconfirmed');
        } else {
          setStatus(response.data.length ? 'failed' : 'none');
        }
        if (result) {
          url.searchParams.delete('billing');
          url.hash = location.hash;
          history.replaceState(history.state, '', url);
        }
      } catch {
        if (!disposed) setStatus('failed');
      }
    }
    void readSubscription();
    return () => { disposed = true; };
  }, [billing, userId, refresh]);

  function choose(tier: Tier) {
    setError('');
    if (billing && !userId) open('signup', tier);
    else setReview(tier);
  }

  async function redirect(tier?: Tier) {
    if (busy || !billing || !userId) return;
    setBusy(true);
    setError('');
    try {
      const response = tier
        ? await auth.subscription.upgrade({ plan: tier.id, ...billingUrls, disableRedirect: true })
        : await auth.subscription.billingPortal({ returnUrl: billingUrls.returnUrl, disableRedirect: true });
      const url = response.data?.url;
      if (!url || !['https://checkout.stripe.com', 'https://billing.stripe.com'].includes(new URL(url).origin)) {
        setError('Stripe couldn’t open. Please try again.');
        return;
      }
      location.assign(url);
    } catch {
      setError('Couldn’t reach Stripe. Check your connection and try again.');
    } finally {
      setBusy(false);
    }
  }

  const chooseButton = (tier: Tier) =>
    <Button type="button" className="w-full" variant={tier.id === 'core' ? 'outline' : 'default'}
      disabled={pending || busy} onClick={() => choose(tier)}>Choose {tier.name}</Button>;
  const problem = error && <Alert variant="destructive"><AlertDescription>{error}</AlertDescription></Alert>;

  return <>
    <div className="tiers">
      {tiers.map((tier, index) =>
        <article key={tier.id}>
          <Card>
            <CardHeader><TierHeading tier={tier}/></CardHeader>
            <CardContent className="flex flex-col gap-5">
              <dl>
                {features.map(row => <div key={row[0]}><dt>{row[0]}</dt><dd>{row[index+1]}</dd></div>)}
              </dl>
              {status === 'none' && chooseButton(tier)}
            </CardContent>
          </Card>
        </article>
      )}
    </div>
    {/* The phone comparison uses row and column headers so screen readers can associate each allowance with its plan. */}
    <table className="comparison" aria-labelledby="plans-title">
      <thead><tr>
        <th scope="col">Access</th>
        {tiers.map(tier => <th key={tier.id} scope="col"><TierHeading tier={tier}/></th>)}
      </tr></thead>
      <tbody>{features.map(([name, core, pro]) => <tr key={name}>
        <th scope="row">{name}</th><td>{core}</td><td>{pro}</td>
      </tr>)}</tbody>
    </table>
    {status === 'none' && <div className="mobile-plans">
      {tiers.map(tier => <div key={tier.id}>{chooseButton(tier)}</div>)}
    </div>}
    <div aria-live="polite" className="flex flex-wrap items-center gap-3 text-sm">
      {status === 'loading' && <span className="mt-4 flex items-center gap-2"><Spinner/>Checking your subscription…</span>}
      {status === 'none' && canceled && <p className="mt-4">Checkout canceled.</p>}
      {(status === 'failed' || status === 'unconfirmed') && <div className="mt-4 flex flex-wrap items-center gap-3">
        <p>{status === 'failed' ? 'We couldn’t check your plan.' : 'Waiting for Stripe to confirm your subscription.'}</p>
        <Button type="button" variant="outline" onClick={() => setRefresh(n => n + 1)}>Check status</Button>
      </div>}
      {typeof status === 'object' && <div className="mt-4 flex flex-wrap items-center gap-3">
        <Badge variant="outline">{status.tier.name} · {status.ending ? 'Ends this billing period' : 'Active'}</Badge>
        <Button type="button" disabled={busy} onClick={() => redirect()}>
          {busy && <Spinner data-icon="inline-start"/>}Manage billing
        </Button>
        {problem}
      </div>}
    </div>
    <p className="limits">Both plans have request, concurrency and token speed limits. Astra and Fable may respond more slowly.</p>
    <Dialog open={!!review && status === 'none' && (!billing || !!userId)}
      onOpenChange={value => { if (!value && !busy) setReview(undefined); }}>
      <DialogContent showCloseButton={!busy}>
        <DialogHeader>
          <DialogTitle>Review {review?.name}</DialogTitle>
          <DialogDescription>${review?.price} USD per month. Renews monthly until canceled. No free trial.</DialogDescription>
        </DialogHeader>
        {billing ? <>
          <p className="text-muted-foreground">Stripe is in test mode. Use a test card. This preview won’t charge you or activate live AI access.</p>
          {problem}
          <Button type="button" disabled={busy} onClick={() => redirect(review)}>
            {busy && <Spinner data-icon="inline-start"/>}Continue to Stripe
          </Button>
        </> : <>
          <p className="text-muted-foreground">Stripe Checkout is unavailable in this preview. You can try the demo and build prompts without a subscription.</p>
          <DialogClose render={<Button type="button" variant="outline"/>}>Back to plans</DialogClose>
        </>}
      </DialogContent>
    </Dialog>
  </>;
}
