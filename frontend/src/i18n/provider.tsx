"use client";
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { defaultLocale, LOCALE_KEY, type Locale } from "./config";
import { es } from "./es";
import { en } from "./en";

type Dict = typeof es;
const dicts: Record<Locale, Dict> = { es, en };
type Ctx = { locale: Locale; setLocale: (l: Locale) => void; t: Dict };
const I18nContext = createContext<Ctx | null>(null);

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(defaultLocale);
  useEffect(() => {
    const stored = window.localStorage.getItem(LOCALE_KEY);
    if (stored === "es" || stored === "en") { setLocaleState(stored); document.documentElement.lang = stored; }
  }, []);
  const setLocale = (l: Locale) => { setLocaleState(l); window.localStorage.setItem(LOCALE_KEY, l); document.documentElement.lang = l; };
  const value = useMemo(() => ({ locale, setLocale, t: dicts[locale] }), [locale]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used within I18nProvider");
  return ctx;
}
