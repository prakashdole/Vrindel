'use client';

import { useEffect, useState } from 'react';

export type ChatTheme = 'dark' | 'light';

// The marketing site is always dark, so the choice is undone when the chat unmounts.
export function useChatTheme() {
  const [theme, setTheme] = useState<ChatTheme>('dark');
  useEffect(() => {
    try { if (localStorage.getItem('vrindel:chat-theme') === 'light') setTheme('light'); } catch { /* Stay dark if storage is blocked. */ }
  }, []);
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.chatTheme = theme;
    root.classList.toggle('dark', theme === 'dark');
    return () => {
      delete root.dataset.chatTheme;
      root.classList.add('dark');
    };
  }, [theme]);
  return {
    theme,
    choose(next: ChatTheme) {
      setTheme(next);
      try { localStorage.setItem('vrindel:chat-theme', next); } catch { /* The theme still applies for this visit. */ }
    },
  };
}
