import { createContext, useContext } from "react";
import { useAsyncData } from "@/hooks/useAsyncData";
import { getSiteSettings } from "@/services/siteService";

const SiteSettingsContext = createContext({ settings: null, isLoading: true, error: null, reload: () => {} });

/** Satu kali fetch pengaturan situs untuk seluruh aplikasi (Navbar, Footer, Hero, Contact memakai hasil yang sama). */
export function SiteSettingsProvider({ children }) {
  const { data, isLoading, error, reload } = useAsyncData(getSiteSettings, null);
  return <SiteSettingsContext.Provider value={{ settings: data, isLoading, error, reload }}>{children}</SiteSettingsContext.Provider>;
}

/** @returns {{ settings: object | null, isLoading: boolean, error: Error | null, reload: () => void }} */
export function useSiteSettings() {
  return useContext(SiteSettingsContext);
}
