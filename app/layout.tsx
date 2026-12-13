import type { Metadata } from 'next';
import localFont from 'next/font/local';
import './style.css';

const display = localFont({ src: './fonts/michroma.woff2', variable: '--michroma' });
const body = localFont({ src: './fonts/manrope.woff2', variable: '--manrope', weight: '200 800' });

export const metadata: Metadata = {
  title: 'ABCDE — Multi-model AI chat',
  description: 'Explore Astra, Fable, Argan, GPT Soul and Opus in one AI chat workspace. Compare paid plans from $10.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" className={display.variable + ' ' + body.variable}><body>{children}</body></html>;
}
