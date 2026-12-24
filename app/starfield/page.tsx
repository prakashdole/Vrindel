import type { Metadata } from 'next';
import { Starfield } from '@/components/vrindel/starfield';

export const metadata: Metadata = { title: 'Starfield preview' };

export default function StarfieldPreview() {
  return <main style={{ position: 'relative', height: '100dvh', background: '#0A0A0A' }}>
    <Starfield/>
  </main>;
}
