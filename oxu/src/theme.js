/* ─────────────────────────────────────────
   Oxu — dizayn tokenləri

   Açıq boz fon, ağ səthlər, qara aksent.
   Bütün ölçülər tək mənbədən idarə olunur.
───────────────────────────────────────── */

export const T = {
  /* Rənglər */
  bg: "#E8E9EB",          // ekranın fonu
  surface: "#FFFFFF",     // kartlar və panellər
  ink: "#141414",         // əsas mətn və qara düymələr
  inkSoft: "#3D3D3D",     // oxu mətni
  muted: "#9B9DA3",       // ikinci dərəcəli mətn
  faint: "#C9CBD0",       // sərhədlər, passiv ikonlar
  hairline: "#EFEFF1",    // ayırıcı xətlər
  field: "#F5F5F6",       // input fonu
  green: "#12B76A",       // tərəqqi
  star: "#FFC02D",        // reytinq ulduzu
  danger: "#E5484D",

  /* Mətn seçimi üçün marker rəngləri */
  marks: ["#FF4D4F", "#FF8A00", "#8B5CF6", "#2E7DF6", "#12B76A"],

  /* Radius */
  r: { sm: 10, md: 14, lg: 20, xl: 26, pill: 999 },

  /* Kölgələr */
  shadow: {
    card: "0 6px 24px rgba(20,20,20,.06)",
    lift: "0 10px 34px rgba(20,20,20,.10)",
    pop: "0 12px 40px rgba(20,20,20,.18)",
  },

  /* Şrift */
  font: "'Inter', system-ui, -apple-system, sans-serif",
};

/* Kitab üzləri üçün palitra — serverdən rəng gəlməsə istifadə olunur */
export const COVER_PALETTE = [
  { bg: "#E8E2D4", ink: "#1C1C1C" },
  { bg: "#1C1C1C", ink: "#F5F1E8" },
  { bg: "#C8443C", ink: "#F7EFE4" },
  { bg: "#2E4A7D", ink: "#F2F4F8" },
  { bg: "#D8CEBF", ink: "#2A2A2A" },
  { bg: "#2F6B4F", ink: "#F1F6F2" },
];

/** Sabit id-dən sabit palitra seçir ki, üz hər açılışda eyni olsun. */
export const coverPalette = (id = "") => {
  let sum = 0;
  for (let i = 0; i < id.length; i++) sum = (sum + id.charCodeAt(i)) % 997;
  return COVER_PALETTE[sum % COVER_PALETTE.length];
};

/* localStorage — WebView-də bloklana bilər */
export const store = {
  get(key, fallback = null) {
    try {
      const raw = localStorage.getItem(key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* yaddaş bağlıdır */
    }
  },
  del(key) {
    try {
      localStorage.removeItem(key);
    } catch {
      /* yaddaş bağlıdır */
    }
  },
};
