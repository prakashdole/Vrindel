'use client';

import { useState } from 'react';

export function Copy({ text }: { text: string }) {
  const [result, setResult] = useState('');
  return <div className="copy">
    <button onClick={async () => {
      try {
        await navigator.clipboard.writeText(text);
        setResult('Copied');
      } catch {
        setResult('Select the prompt above to copy it manually.');
      }
    }}>
      <svg width="17" height="17" viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5">
        <rect x="6.5" y="6.5" width="11" height="11" rx="2"/><path d="M13 4v-.2A1.8 1.8 0 0 0 11.2 2H4a2 2 0 0 0-2 2v7.2A1.8 1.8 0 0 0 3.8 13H4"/>
      </svg>
      Copy prompt
    </button>
    <span role="status">{result}</span>
  </div>;
}
