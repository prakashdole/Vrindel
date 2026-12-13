import type { Metadata } from 'next';
import { ChatApp } from './chat';
import './chat.css';

export const metadata: Metadata = {
  title: 'Chat',
  description: 'Chat with frontier, open-weight and uncensored AI models in one thread. This preview opens with sample conversations.',
};

export default function Page() {
  return <ChatApp/>;
}
