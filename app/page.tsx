import type { Metadata } from 'next';
import { connection } from 'next/server';
import { TooltipProvider } from '@/components/ui/tooltip';
import { authEnabled, checkoutAvailable, socialProviders } from '@/lib/auth-config';
import { Accounts } from './accounts';
import Landing from './landing';
import './ui.css';
import './style.css';
import './sections.css';
import './look.css';

export const metadata: Metadata = {
  description: 'Explore how Vrindel lets you switch AI models in one conversation. Try a scripted chat, compare answers and build a prompt in your browser.',
};

export default async function Home() {
  await connection();
  return <TooltipProvider>
    <Accounts enabled={authEnabled} billing={checkoutAvailable} google={!!socialProviders.google} github={!!socialProviders.github}>
      <Landing/>
    </Accounts>
  </TooltipProvider>;
}
