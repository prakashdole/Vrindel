import type { Metadata } from 'next';
import localFont from 'next/font/local';

const display = localFont({ src: './fonts/michroma.woff2', variable: '--michroma' });
const body = localFont({ src: './fonts/manrope.woff2', variable: '--manrope', weight: '200 800' });

export const metadata: Metadata = {
  title: { default: 'Vrindel | One chat for multiple AI models', template: '%s | Vrindel' },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" className={display.variable + ' ' + body.variable + ' dark'}><body>{children}</body></html>;
}
