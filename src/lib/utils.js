import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/** Menggabungkan className Tailwind secara kondisional tanpa bentrok. */
export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

/**
 * Memotong teks maksimal `max` karakter lalu menambah "…". Bila memungkinkan, dipotong di batas kata
 * supaya tidak berhenti di tengah kata.
 * @param {string} text
 * @param {number} max
 */
export function truncate(text, max) {
  if (!text || text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  const lastSpace = cut.lastIndexOf(" ");
  const end = lastSpace > max * 0.6 ? lastSpace : cut.length;
  return `${cut.slice(0, end).trimEnd()}…`;
}
