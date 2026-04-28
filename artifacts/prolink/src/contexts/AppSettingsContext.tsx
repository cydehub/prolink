import { createContext, useContext, useEffect, useState, ReactNode, useCallback } from "react";
import { Language, t as translate, TranslationKey } from "@/lib/i18n";

type Currency = "KSH" | "USD";

const USD_RATE = 130; // 1 USD ≈ 130 KSh (display only)

interface AppSettingsContextValue {
  language: Language;
  setLanguage: (l: Language) => void;
  currency: Currency;
  setCurrency: (c: Currency) => void;
  t: (key: TranslationKey) => string;
  formatPrice: (amountInKsh: number) => string;
  convertFromKsh: (amountInKsh: number) => number;
  currencySymbol: string;
}

const AppSettingsContext = createContext<AppSettingsContextValue | null>(null);

export const AppSettingsProvider = ({ children }: { children: ReactNode }) => {
  const [language, setLanguageState] = useState<Language>(
    () => (typeof window !== "undefined" && (localStorage.getItem("prolink:lang") as Language)) || "en",
  );
  const [currency, setCurrencyState] = useState<Currency>(
    () => (typeof window !== "undefined" && (localStorage.getItem("prolink:currency") as Currency)) || "KSH",
  );

  useEffect(() => {
    localStorage.setItem("prolink:lang", language);
  }, [language]);
  useEffect(() => {
    localStorage.setItem("prolink:currency", currency);
  }, [currency]);

  const setLanguage = (l: Language) => setLanguageState(l);
  const setCurrency = (c: Currency) => setCurrencyState(c);

  const t = useCallback((key: TranslationKey) => translate(language, key), [language]);

  const convertFromKsh = useCallback(
    (amountInKsh: number) => (currency === "USD" ? amountInKsh / USD_RATE : amountInKsh),
    [currency],
  );

  const formatPrice = useCallback(
    (amountInKsh: number) => {
      if (currency === "USD") {
        const usd = amountInKsh / USD_RATE;
        return `$ ${new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 }).format(usd)}`;
      }
      return `KSh ${new Intl.NumberFormat("en-KE", { maximumFractionDigits: 0 }).format(amountInKsh)}`;
    },
    [currency],
  );

  const currencySymbol = currency === "USD" ? "$" : "KSh";

  return (
    <AppSettingsContext.Provider value={{ language, setLanguage, currency, setCurrency, t, formatPrice, convertFromKsh, currencySymbol }}>
      {children}
    </AppSettingsContext.Provider>
  );
};

export const useAppSettings = () => {
  const ctx = useContext(AppSettingsContext);
  if (!ctx) throw new Error("useAppSettings must be used within AppSettingsProvider");
  return ctx;
};
