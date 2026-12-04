'use client';

import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { DICT, type Lang } from './dict';

export type Theme = 'light' | 'dark';

type UiContext = {
  lang: Lang;
  theme: Theme;
  setLang: (lang: Lang) => void;
  toggleTheme: () => void;
  t: (text: string) => string;
};

const Ctx = createContext<UiContext | null>(null);

const YEAR = 60 * 60 * 24 * 365;

export function UiProvider({
  initialLang,
  initialTheme,
  children,
}: {
  initialLang: Lang;
  initialTheme: Theme;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [lang, setLangState] = useState<Lang>(initialLang);
  const [theme, setThemeState] = useState<Theme>(initialTheme);

  const setLang = useCallback(
    (next: Lang) => {
      setLangState(next);
      document.cookie = `lang=${next}; path=/; max-age=${YEAR}; samesite=lax`;
      document.documentElement.lang = next;
      document.documentElement.dataset.lang = next;
      // সার্ভার কম্পোনেন্টের লেখাগুলোও নতুন ভাষায় আনার জন্য
      router.refresh();
    },
    [router]
  );

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => {
      const next: Theme = prev === 'dark' ? 'light' : 'dark';
      document.documentElement.dataset.theme = next;
      document.cookie = `theme=${next}; path=/; max-age=${YEAR}; samesite=lax`;
      return next;
    });
  }, []);

  const value = useMemo<UiContext>(
    () => ({
      lang,
      theme,
      setLang,
      toggleTheme,
      t: (text: string) => (lang === 'bn' ? text : DICT[text] ?? text),
    }),
    [lang, theme, setLang, toggleTheme]
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useUi(): UiContext {
  const ctx = useContext(Ctx);
  if (!ctx) {
    return {
      lang: 'bn',
      theme: 'dark',
      setLang: () => {},
      toggleTheme: () => {},
      t: (text: string) => text,
    };
  }
  return ctx;
}
