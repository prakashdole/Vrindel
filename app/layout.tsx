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

// Runs before first paint, so the hero can hold its text back while the ribbon film opens.
// Only the first homepage visit in a tab (or /#intro) plays the film; CSS still reveals the text if scripts fail.
const intro = "try{var h=location.hash;if(location.pathname==='/'&&(h==='#intro'||(!h&&!sessionStorage.getItem('vrindel:unfolded')))&&!matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.dataset.intro='1'}catch(e){}";

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" className={mark.variable + ' ' + sans.variable} suppressHydrationWarning>
    <head><script dangerouslySetInnerHTML={{ __html: intro }}/></head>
    <body>
      <a className="skip-link" href="#main">Skip to content</a>
      <Navigation/>
      {children}
      <Footer/>
    </body>
  </html>;
}
