import { getJson } from "@/services/http";
import { formatPeriod, formatJourneyTitle, formatJourneyPlace } from "@/lib/formatPeriod";

export async function getAbout() {
  return getJson("/api/about");
}

export async function getTechStack() {
  return getJson("/api/tech-stack");
}

/** Periode, judul, dan tempat disusun di sini dari tanggal API (aturan per kind: docs/api.md 4.3). */
export async function getJourney() {
  const items = await getJson("/api/journey");
  return items.map((item) => ({
    id: item.id,
    kind: item.kind,
    period: formatPeriod(item),
    title: formatJourneyTitle(item),
    place: formatJourneyPlace(item),
    isCurrent: item.endDate === null,
  }));
}

export async function getPrinciples() {
  return getJson("/api/principles");
}
