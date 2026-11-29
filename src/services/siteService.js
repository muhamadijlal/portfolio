import { getJson } from "@/services/http";
import { resolveAssetUrl } from "@/lib/assetUrl";

/** Pengaturan situs publik: identitas, peran, sosial, potret, dan `heroBio`. Potret null -> placeholder di ImageFrame. */
export async function getSiteSettings() {
  const settings = await getJson("/api/site-settings");
  return {
    ...settings,
    PORTRAIT: resolveAssetUrl(settings.PORTRAIT),
    PORTRAIT_LIGHT: resolveAssetUrl(settings.PORTRAIT_LIGHT),
  };
}
