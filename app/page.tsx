import type { Metadata } from 'next';
import { connection } from 'next/server';
import { TooltipProvider } from '@/components/ui/tooltip';
import { authEnabled, billingConfig, socialProviders } from '@/lib/auth-config';
import { Accounts } from './accounts';
import Landing from './landing';
import './ui.css';
import './style.css';
import './look.css';

export const metadata: Metadata = {
  title: 'Multi-model AI chat',
  description: 'Explore Astra, Fable, Argan, GPT Soul and Opus in one AI chat workspace. Compare monthly plans from $10.',
};

export default async function Home() {
  await connection();
  return <TooltipProvider>
    <Accounts enabled={authEnabled} billing={!!billingConfig} google={!!socialProviders.google} github={!!socialProviders.github}>
      <Landing/>
    </Accounts>
  </TooltipProvider>;
}
