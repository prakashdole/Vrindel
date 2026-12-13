import type { Metadata } from 'next';
import localFont from 'next/font/local';
import { Navigation, Footer } from './shell';
import './style.css';

const mark = localFont({ src: './fonts/michroma.woff2', variable: '--michroma' });
const sans = localFont({ src: './fonts/instrument.woff2', variable: '--instrument', weight: '400 700' });

export const metadata: Metadata = {
  title: { default: 'VRINDEL — Switch models. Keep the thread.', template: '%s — VRINDEL' },
  description: 'Explore multi-model AI chat with VRINDEL. Carry one idea across frontier, fast and open-weight AI models in a guided demo.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" className={mark.variable + ' ' + sans.variable}>
    <body>
      <a className="skip-link" href="#main">Skip to content</a>
      <Navigation/>
      {children}
      <Footer/>
    </body>
  </html>;
}
