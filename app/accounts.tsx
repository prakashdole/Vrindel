'use client';

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { stripeClient } from '@better-auth/stripe/client';
import { tiers, type Tier } from '@/lib/plans';
import { createAuthClient } from 'better-auth/react';
import { EyeIcon, EyeOffIcon } from 'lucide-react';
import { SocialButtons } from '@/components/examples/c-button-59';
import { Alert, AlertDescription } from '@/components/reui/alert';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Field, FieldGroup, FieldLabel, FieldSeparator } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from '@/components/ui/input-group';
import { Spinner } from '@/components/ui/spinner';
import { InfoLinks } from './info';

export const auth = createAuthClient({ plugins: [stripeClient({ subscription: true })] });
type Mode = 'login' | 'signup';
type Provider = 'google' | 'github';
type Config = { enabled: boolean; google: boolean; github: boolean; billing: boolean };
type User = { id: string; email: string };
type AccountState = {
  userId?: string;
  pending: boolean;
  billing: boolean;
  open: (mode: Mode, plan?: Tier) => void;
  review?: Tier;
  setReview: (tier?: Tier) => void;
};
const AccountContext = createContext<AccountState | null>(null);

export function useAccount() {
  const account = useContext(AccountContext);
  if (!account) throw new Error('Missing account provider.');
  return account;
}

export function AccountButtons() {
  const { userId, pending, open } = useAccount();
  if (userId) return <>
    <Button nativeButton={false} render={<a href="/chat"/>} variant="outline">Open chat</Button>
    <Button type="button" variant="outline" onClick={() => open('login')}>Account</Button>
  </>;
  return <>
    <Button type="button" variant="ghost" disabled={pending} onClick={() => open('login')}>Sign in</Button>
    <Button type="button" disabled={pending} onClick={() => open('signup')}>Sign up</Button>
  </>;
}

export function Accounts({ children, ...config }: Config & { children: ReactNode }) {
  const [mode, setMode] = useState<Mode>('login');
  const [plan, setPlan] = useState<Tier>();
  const [review, setReview] = useState<Tier>();
  const [open, setOpen] = useState(false);
  const [failedRedirect, setFailedRedirect] = useState(false);
  useEffect(() => {
    const url = new URL(location.href);
    if (!url.searchParams.has('error') && !url.searchParams.has('review')) return;
    if (url.searchParams.has('error')) {
      setFailedRedirect(true);
      setOpen(true);
    } else {
      setReview(tiers.find(tier => tier.id === url.searchParams.get('review')));
    }
    url.searchParams.delete('review');
    url.searchParams.delete('error');
    url.searchParams.delete('error_description');
    history.replaceState(history.state, '', url);
  }, []);

  const show = (next: Mode, tier?: Tier) => {
    setPlan(tier);
    setMode(next);
    setOpen(true);
  };
  const dialog = (user?: User, pending = false, failed = false) =>
    <AccountContext.Provider value={{
      userId: user?.id, pending, billing: config.billing, open: show, review, setReview,
    }}>
      {children}
      <Dialog open={open} onOpenChange={value => {
        setOpen(value);
        if (!value) setPlan(undefined);
      }} onOpenChangeComplete={value => {
        if (!value) {
          // Hand focus to review only after the account dialog has finished closing.
          setFailedRedirect(false);
          setReview(plan);
          setPlan(undefined);
        }
      }}>
        <DialogContent className="max-h-[90dvh] overflow-y-auto">
          {!config.enabled || failed ? <DialogHeader>
            <DialogTitle>Sign-in unavailable</DialogTitle>
            <DialogDescription>You can still try the chat preview and build prompts without an account.</DialogDescription>
          </DialogHeader> : <AccountForm key={mode} mode={mode} config={config} email={user?.email} plan={plan}
            onSwitch={setMode} close={() => setOpen(false)} failedRedirect={failedRedirect}/>}
        </DialogContent>
      </Dialog>
    </AccountContext.Provider>;

  return config.enabled ? <Session>{dialog}</Session> : dialog();
}

function Session({ children }: { children: (user?: User, pending?: boolean, failed?: boolean) => ReactNode }) {
  const session = auth.useSession();
  return children(session.data?.user, session.isPending, !!session.error);
}

function AccountForm({ mode, config, email, plan, onSwitch, close, failedRedirect }: {
  mode: Mode; config: Config; email?: string; plan?: Tier; onSwitch: (mode: Mode) => void;
  close: () => void; failedRedirect: boolean;
}) {
  const signup = mode === 'signup';
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(failedRedirect ? 'Sign-in didn’t finish. Try again or use your work email.' : '');
  const submit = email ? 'Log out' : signup ? 'Create account' : 'Sign in';
  const unavailable = [!config.google && 'Google', !config.github && 'GitHub'].filter(Boolean);

  async function run(action: FormData | Provider | 'logout') {
    if (busy) return;
    setError('');
    setBusy(true);
    try {
      if (action === 'logout') {
        const result = await auth.signOut();
        if (result.error) setError('Couldn’t log out. Please try again.');
        else close();
      } else if (typeof action === 'string') {
        const callbackURL = plan ? '/?review=' + plan.id + '#plans' : '/#home';
        const result = await auth.signIn.social({ provider: action, callbackURL, errorCallbackURL: '/#home' });
        if (result.error) setError('Couldn’t start sign-in. Try your work email.');
      } else {
        const address = String(action.get('email')).trim();
        const password = String(action.get('password'));
        const result = signup
          ? await auth.signUp.email({ email: address, password, name: address.split('@')[0] })
          : await auth.signIn.email({ email: address, password });
        if (!result.error) close();
        else if (result.error.status === 429) setError('Too many attempts. Please wait a minute and try again.');
        else setError(signup ? 'Couldn’t create this account. Check your email or try logging in.' :
          'Check your email and password and try again.');
      }
    } catch {
      setError('Couldn’t reach the account service. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return <>
    <DialogHeader>
      <DialogTitle>{email ? 'Your account' : signup ? 'Sign up for Vrindel' : 'Sign in to Vrindel'}</DialogTitle>
      <DialogDescription className="break-words">
        {email || (plan ? `Continue to review ${plan.name} at $${plan.price} USD per month. Signing in won’t start a subscription.` :
          signup ? 'Creating an account won’t start a subscription.' : 'Continue with your existing account.')}
      </DialogDescription>
    </DialogHeader>
    <form method="post" className="flex flex-col gap-4" onSubmit={event => {
      event.preventDefault();
      void run(email ? 'logout' : new FormData(event.currentTarget));
    }}>
      {!email && <>
        <SocialButtons google={config.google && !busy} github={config.github && !busy} onSelect={run}/>
        {unavailable.length > 0 && <p className="text-xs text-muted-foreground">
          {unavailable.join(' and ')} sign-in is unavailable in this preview.
        </p>}
        <FieldSeparator/>
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="work-email">Email</FieldLabel>
            <Input id="work-email" name="email" type="email" autoComplete="email" maxLength={254}
              placeholder="you@example.com" disabled={busy} required/>
          </Field>
          <Field>
            <FieldLabel htmlFor="password">Password</FieldLabel>
            <InputGroup>
              <InputGroupInput id="password" name="password" type={visible ? 'text' : 'password'}
                autoComplete={signup ? 'new-password' : 'current-password'}
                placeholder={signup ? 'At least 12 characters' : 'Enter your password'}
                minLength={signup ? 12 : 1} maxLength={128} disabled={busy} required/>
              <InputGroupAddon align="inline-end">
                <InputGroupButton type="button" size="icon-xs" aria-label={visible ? 'Hide password' : 'Show password'}
                  onClick={() => setVisible(!visible)}>
                  {visible ? <EyeOffIcon aria-hidden/> : <EyeIcon aria-hidden/>}
                </InputGroupButton>
              </InputGroupAddon>
            </InputGroup>
          </Field>
        </FieldGroup>
      </>}
      {error && <Alert variant="destructive"><AlertDescription>{error}</AlertDescription></Alert>}
      <Button type="submit" disabled={busy}>{busy && <Spinner data-icon="inline-start"/>}{submit}</Button>
    </form>
    {!email && <div className="flex items-center justify-center gap-1 text-sm text-muted-foreground">
      {signup ? 'Already have an account?' : 'New to Vrindel?'}
      <Button type="button" variant="link" disabled={busy} onClick={() => onSwitch(signup ? 'login' : 'signup')}>
        {signup ? 'Sign in' : 'Sign up'}
      </Button>
    </div>}
    {!email && <div className="flex items-center justify-center gap-2">
      <InfoLinks policiesOnly/>
    </div>}
  </>;
}
