import { useSyncExternalStore } from "react";
import { getThemeSnapshot, setThemePreference, subscribeTheme } from "@/lib/theme";

/**
 * @returns {{ preference: "light"|"dark"|"system", theme: "light"|"dark", setPreference: (value: string) => void }}
 * preference = pilihan pengguna, theme = tema yang sedang tampil.
 */
export function useTheme() {
  const snapshot = useSyncExternalStore(subscribeTheme, getThemeSnapshot);
  const [preference, theme] = snapshot.split(":");
  return { preference, theme, setPreference: setThemePreference };
}
