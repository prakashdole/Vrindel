import type { Metadata } from 'next';
import { connection } from 'next/server';
import { TooltipProvider } from '@/components/ui/tooltip';
import { authEnabled, checkoutAvailable, socialProviders } from '@/lib/auth-config';
import { Accounts } from '../accounts';
import { ChatApp } from './chat-app';
import '../ui.css';
import './chat.css';

export const metadata: Metadata = { title: 'Chat' };

export default async function ChatPage() {
  await connection();
  return <TooltipProvider>
    <Accounts enabled={authEnabled} billing={checkoutAvailable} google={!!socialProviders.google} github={!!socialProviders.github}>
      <ChatApp/>
    </Accounts>
  </TooltipProvider>;
}
