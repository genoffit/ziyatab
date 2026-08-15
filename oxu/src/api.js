/* ─────────────────────────────────────────
   Server kitabxanası ilə əlaqə.

   Kitablar admin paneldən idarə olunur, tətbiq onları API-dən çəkir.
   Çəkilən kitablar cihazda keşlənir — internet olmayanda da oxunur.
───────────────────────────────────────── */

import { BOOKS as BUNDLED_BOOKS } from "./books";

const URL_KEY = "ziyatab.apiUrl";
const CACHE_KEY = "ziyatab.books.cache.v1";
const TIMEOUT_MS = 12000;

/* Build zamanı təyin edilən standart ünvan (.env → VITE_API_URL) */
const DEFAULT_URL = (import.meta.env?.VITE_API_URL || "").trim();

const read = (key) => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};
const write = (key, value) => {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {
    /* yaddaş bağlıdırsa səssizcə keç */
  }
};

export const getApiUrl = () => (read(URL_KEY) ?? DEFAULT_URL).trim();

export const setApiUrl = (url) => {
  const clean = (url || "").trim();
  write(URL_KEY, clean === "" ? null : clean);
};

/** Ünvanı yoxlayır və istifadəçiyə anlaşılan xəta mətni qaytarır. */
export const validateApiUrl = (url) => {
  const clean = (url || "").trim();
  if (clean === "") return null;
  let parsed;
  try {
    parsed = new URL(clean);
  } catch {
    return "Ünvan düzgün deyil. Nümunə: https://domen.com/ziyatab/api/books.php";
  }
  if (parsed.protocol === "http:") {
    return "Android təhlükəsizlik səbəbi ilə yalnız https:// ünvanlarına icazə verir. Hostinger-də pulsuz SSL sertifikatını aktivləşdirin.";
  }
  if (parsed.protocol !== "https:") {
    return "Ünvan https:// ilə başlamalıdır.";
  }
  return null;
};

const readCache = () => {
  try {
    const raw = read(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed?.books) && parsed.books.length ? parsed : null;
  } catch {
    return null;
  }
};

/** Serverdən gələn kitabın quruluşunu yoxlayır — zədəli qeyd tətbiqi dağıtmasın. */
const isValidBook = (b) =>
  b &&
  typeof b.id === "string" &&
  typeof b.title === "string" &&
  Array.isArray(b.pages) &&
  b.pages.length > 0 &&
  b.pages.every((p) => Array.isArray(p) && p.every((t) => typeof t === "string"));

const normalize = (b) => ({
  id: b.id,
  title: b.title,
  author: b.author || "",
  cover: b.cover || "📖",
  color: /^#[0-9A-Fa-f]{6}$/.test(b.color || "") ? b.color : "#4ECDC4",
  bg: /^#[0-9A-Fa-f]{6}$/.test(b.bg || "") ? b.bg : "#E8FFFE",
  age: b.age || "4+",
  tag: b.tag || "Kitab",
  minutes: Number.isFinite(b.minutes) ? b.minutes : 5,
  summary: b.summary || "",
  pages: b.pages,
});

/**
 * Kitabxananı yükləyir.
 * Qaytarır: { books, source, error }
 *   source: "server" | "cache" | "bundled"
 */
export async function loadBooks() {
  const url = getApiUrl();

  if (!url) {
    return { books: BUNDLED_BOOKS, source: "bundled", error: null };
  }

  const cached = readCache();
  const fallback = cached
    ? { books: cached.books, source: "cache" }
    : { books: BUNDLED_BOOKS, source: "bundled" };

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: "application/json" },
      cache: "no-store",
    });
    if (!res.ok) throw new Error(`Server ${res.status} cavabı qaytardı`);

    const data = await res.json();
    const books = (Array.isArray(data?.books) ? data.books : [])
      .filter(isValidBook)
      .map(normalize);

    if (!books.length) {
      return { ...fallback, error: "Serverdə dərc edilmiş kitab yoxdur." };
    }

    write(CACHE_KEY, JSON.stringify({ version: data.version ?? 0, books }));
    return { books, source: "server", error: null };
  } catch (err) {
    const message =
      err.name === "AbortError"
        ? "Server cavab vermədi."
        : "Serverə qoşulmaq mümkün olmadı.";
    return { ...fallback, error: message };
  } finally {
    clearTimeout(timer);
  }
}
