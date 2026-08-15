import { useState, useEffect, useRef, useCallback } from "react";
import { loadBooks } from "./api";

const F = { fredoka: "'Fredoka', cursive", nunito: "'Nunito', sans-serif" };
const C = { teal: "#4ECDC4", dark: "#2A7B9B", soft: "#8ECFC7", border: "#C8EEEB" };

/* Oxu mövzuları */
const THEMES = {
  light: { id: "light", label: "İşıqlı", icon: "☀️", bg: "#FFFFFF", paper: "#FFFFFF", text: "#2C3A42", muted: "#9BB0BA" },
  sepia: { id: "sepia", label: "Sepiya", icon: "📜", bg: "#F6ECD9", paper: "#F6ECD9", text: "#4A3B28", muted: "#A9967A" },
  dark:  { id: "dark",  label: "Gecə",   icon: "🌙", bg: "#1B2229", paper: "#1B2229", text: "#DCE6EC", muted: "#6C8391" },
};

const FONT_SIZES = [16, 19, 22, 26, 30, 35];
const STORE_KEY = "ziyatab.reader.v1";

/* localStorage — WebView-də bloklana bilər, ona görə qorunur */
const loadState = () => {
  try {
    return JSON.parse(localStorage.getItem(STORE_KEY) || "{}");
  } catch {
    return {};
  }
};
const saveState = (state) => {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(state));
  } catch {
    /* yaddaş yoxdursa səssizcə keç */
  }
};

/* ─────────────────────────────────────────
   Kitabxana — kitab seçimi
───────────────────────────────────────── */
function Library({ books, onOpen, progress, compact, status, onRefresh }) {
  const note = {
    server: null,
    cache: "📥 Serverə qoşulmaq alınmadı — yaddaşdakı nüsxə göstərilir",
    bundled: status.error ? "📴 Serverə qoşulmaq alınmadı — tətbiqdəki kitablar göstərilir" : null,
  }[status.source];

  return (
    <div style={{ flex: 1, minHeight: 0, display: "flex", flexDirection: "column", gap: 10 }}>
      <div style={{ textAlign: "center", flexShrink: 0, position: "relative" }}>
        <div style={{ fontFamily: F.fredoka, fontSize: compact ? 18 : 20, color: C.dark }}>Kitabxana 📚</div>
        <div style={{ fontFamily: F.nunito, fontSize: 11, fontWeight: 800, color: C.soft, marginTop: 2 }}>
          {status.loading ? "Yüklənir…" : "Oxumaq üçün bir kitab seç"}
        </div>
        <button
          onClick={onRefresh}
          disabled={status.loading}
          title="Kitabları yenilə"
          style={{
            position: "absolute", right: 0, top: 0, font: "inherit",
            width: 34, height: 34, borderRadius: "50%",
            background: "rgba(255,255,255,.85)", border: `1.5px solid ${C.border}`,
            cursor: status.loading ? "default" : "pointer", fontSize: 15,
            opacity: status.loading ? 0.5 : 1,
          }}
        >⟳</button>
      </div>

      {note && (
        <div style={{
          flexShrink: 0, textAlign: "center", borderRadius: 14, padding: "8px 12px",
          background: "#FFF9E8", border: "1.5px solid #FFE0A3",
          fontFamily: F.nunito, fontSize: 11, fontWeight: 800, color: "#A9761C",
        }}>{note}</div>
      )}

      <div style={{
        flex: 1, minHeight: 0, overflowY: "auto", overflowX: "hidden",
        WebkitOverflowScrolling: "touch", padding: "2px 2px 8px",
        width: "100%", maxWidth: 1080, margin: "0 auto",
        display: "grid",
        gridTemplateColumns: compact ? "repeat(auto-fill,minmax(140px,1fr))" : "repeat(auto-fill,minmax(230px,1fr))",
        gap: compact ? 10 : 14, alignContent: "start",
      }}>
        {!books.length && !status.loading && (
          <div style={{
            gridColumn: "1/-1", textAlign: "center", padding: "40px 20px",
            fontFamily: F.nunito, fontSize: 13, fontWeight: 800, color: C.soft,
          }}>
            <div style={{ fontSize: 40, marginBottom: 8 }}>📭</div>
            Kitabxana boşdur.<br />
            Admin paneldən kitab əlavə edin, sonra ⟳ düyməsinə toxunun.
          </div>
        )}

        {books.map((b) => {
          const done = progress[b.id]?.page || 0;
          const pct = Math.round((done / (b.pages.length - 1 || 1)) * 100);
          return (
            <button
              key={b.id}
              onClick={() => onOpen(b.id)}
              style={{
                textAlign: "left", cursor: "pointer", font: "inherit",
                background: b.bg, border: `2px solid ${b.color}44`, borderRadius: 20,
                padding: compact ? "12px 12px" : "14px 16px",
                display: "flex", flexDirection: "column", gap: 8,
                boxShadow: `0 4px 18px ${b.color}22`,
                transition: "transform .18s cubic-bezier(.34,1.56,.64,1)",
              }}
              onMouseEnter={(e) => (e.currentTarget.style.transform = "translateY(-5px) scale(1.03)")}
              onMouseLeave={(e) => (e.currentTarget.style.transform = "")}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{
                  width: compact ? 42 : 52, height: compact ? 42 : 52, borderRadius: 14, flexShrink: 0,
                  background: `${b.color}26`, border: `2px solid ${b.color}44`,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: compact ? 22 : 28,
                }}>{b.cover}</div>
                <div style={{ minWidth: 0 }}>
                  <div style={{
                    fontFamily: F.fredoka, fontSize: compact ? 14 : 16, color: C.dark,
                    lineHeight: 1.2, wordBreak: "break-word",
                  }}>{b.title}</div>
                  <div style={{ fontFamily: F.nunito, fontSize: 10, fontWeight: 800, color: "#AAA", marginTop: 2 }}>
                    {b.author}
                  </div>
                </div>
              </div>

              <div style={{
                fontFamily: F.nunito, fontSize: compact ? 10 : 11, fontWeight: 700,
                color: "#8A9AA3", lineHeight: 1.45,
              }}>{b.summary}</div>

              <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                {[`${b.age}`, `${b.minutes} dəq`, b.tag].map((t, i) => (
                  <span key={i} style={{
                    fontFamily: F.nunito, fontSize: 9, fontWeight: 900, color: b.color,
                    background: "rgba(255,255,255,.75)", border: `1px solid ${b.color}33`,
                    borderRadius: 50, padding: "3px 8px",
                  }}>{t}</span>
                ))}
              </div>

              {done > 0 && (
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <div style={{ flex: 1, height: 6, background: "rgba(255,255,255,.8)", borderRadius: 6, overflow: "hidden" }}>
                    <div style={{ width: `${pct}%`, height: "100%", background: b.color, borderRadius: 6 }} />
                  </div>
                  <span style={{ fontFamily: F.nunito, fontSize: 9, fontWeight: 900, color: b.color }}>{pct}%</span>
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────
   Oxucu — səhifə-səhifə mətn
───────────────────────────────────────── */
function Reader({ book, startPage, onClose, onProgress, compact }) {
  const stored = loadState();
  const [page, setPage] = useState(startPage);
  const [fontIdx, setFontIdx] = useState(
    stored.fontIdx ?? (compact ? 1 : 2)
  );
  const [themeId, setThemeId] = useState(stored.themeId ?? "light");
  const [panel, setPanel] = useState(false);
  const bodyRef = useRef(null);
  const touch = useRef(null);

  const theme = THEMES[themeId];
  const total = book.pages.length;
  const fontSize = FONT_SIZES[fontIdx];

  const go = useCallback(
    (dir) => {
      setPage((p) => {
        const next = Math.min(total - 1, Math.max(0, p + dir));
        return next;
      });
    },
    [total]
  );

  /* Səhifə dəyişəndə yuxarı qaytar + tərəqqini yadda saxla */
  useEffect(() => {
    if (bodyRef.current) bodyRef.current.scrollTop = 0;
    onProgress(book.id, page);
  }, [page, book.id, onProgress]);

  /* Ayarları yadda saxla */
  useEffect(() => {
    const s = loadState();
    saveState({ ...s, fontIdx, themeId });
  }, [fontIdx, themeId]);

  /* Klaviatura ilə naviqasiya (planşet klaviaturası / masaüstü) */
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "ArrowRight" || e.key === "PageDown" || e.key === " ") { e.preventDefault(); go(1); }
      else if (e.key === "ArrowLeft" || e.key === "PageUp") { e.preventDefault(); go(-1); }
      else if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, onClose]);

  /* Toxunuşla sürüşdürmə */
  const onTouchStart = (e) => {
    const t = e.touches[0];
    touch.current = { x: t.clientX, y: t.clientY };
  };
  const onTouchEnd = (e) => {
    if (!touch.current) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - touch.current.x;
    const dy = t.clientY - touch.current.y;
    touch.current = null;
    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.6) go(dx < 0 ? 1 : -1);
  };

  const pct = Math.round(((page + 1) / total) * 100);
  const isLast = page === total - 1;

  const roundBtn = (extra = {}) => ({
    width: 38, height: 38, borderRadius: "50%", flexShrink: 0,
    background: themeId === "dark" ? "rgba(255,255,255,.08)" : "rgba(255,255,255,.85)",
    border: `1.5px solid ${themeId === "dark" ? "#33424E" : C.border}`,
    display: "flex", alignItems: "center", justifyContent: "center",
    fontSize: 16, cursor: "pointer", color: theme.text,
    transition: "transform .15s", font: "inherit", ...extra,
  });

  return (
    <div
      style={{
        position: "absolute", inset: 0, zIndex: 60,
        background: theme.bg, display: "flex", flexDirection: "column",
        animation: "popIn .25s cubic-bezier(.34,1.56,.64,1)",
      }}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      {/* Üst panel */}
      <div style={{
        display: "flex", alignItems: "center", gap: 10, flexShrink: 0,
        padding: compact ? "10px 14px 8px" : "14px 22px 10px",
      }}>
        <button onClick={onClose} style={roundBtn()} aria-label="Geri">←</button>

        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{
            fontFamily: F.fredoka, fontSize: compact ? 15 : 18, color: theme.text,
            whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
          }}>{book.title}</div>
          <div style={{ fontFamily: F.nunito, fontSize: 10, fontWeight: 800, color: theme.muted }}>
            {book.author} · {page + 1}/{total} səhifə
          </div>
        </div>

        <button onClick={() => setPanel((v) => !v)} style={roundBtn({ background: panel ? C.teal : roundBtn().background, color: panel ? "#fff" : theme.text })} aria-label="Ayarlar">Aa</button>
      </div>

      {/* Ayarlar paneli */}
      {panel && (
        <div style={{
          margin: compact ? "0 14px 8px" : "0 22px 10px", flexShrink: 0,
          background: themeId === "dark" ? "rgba(255,255,255,.06)" : "rgba(255,255,255,.9)",
          border: `1.5px solid ${themeId === "dark" ? "#33424E" : C.border}`,
          borderRadius: 18, padding: "10px 14px",
          display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap",
          animation: "fadeUp .25s ease",
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ fontFamily: F.nunito, fontSize: 10, fontWeight: 900, color: theme.muted }}>ÖLÇÜ</span>
            <button onClick={() => setFontIdx((i) => Math.max(0, i - 1))} style={roundBtn({ width: 32, height: 32, fontSize: 14 })}>A−</button>
            <span style={{ fontFamily: F.fredoka, fontSize: 14, color: theme.text, minWidth: 26, textAlign: "center" }}>{fontSize}</span>
            <button onClick={() => setFontIdx((i) => Math.min(FONT_SIZES.length - 1, i + 1))} style={roundBtn({ width: 32, height: 32, fontSize: 14 })}>A+</button>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <span style={{ fontFamily: F.nunito, fontSize: 10, fontWeight: 900, color: theme.muted }}>MÖVZU</span>
            {Object.values(THEMES).map((t) => (
              <button key={t.id} onClick={() => setThemeId(t.id)} style={{
                font: "inherit", cursor: "pointer",
                padding: "6px 12px", borderRadius: 50,
                background: themeId === t.id ? C.teal : "transparent",
                color: themeId === t.id ? "#fff" : theme.muted,
                border: `1.5px solid ${themeId === t.id ? C.teal : (themeId === "dark" ? "#33424E" : C.border)}`,
                fontFamily: F.nunito, fontSize: 10, fontWeight: 900,
              }}>{t.icon} {t.label}</button>
            ))}
          </div>
        </div>
      )}

      {/* Mətn */}
      <div
        ref={bodyRef}
        style={{
          flex: 1, minHeight: 0, overflowY: "auto", WebkitOverflowScrolling: "touch",
          padding: compact ? "4px 20px 12px" : "6px 40px 16px",
          display: "flex", justifyContent: "center",
        }}
      >
        <div key={page} style={{ width: "100%", maxWidth: 720, animation: "fadeUp .3s ease" }}>
          {page === 0 && (
            <div style={{ textAlign: "center", marginBottom: 18 }}>
              <div style={{ fontSize: compact ? 46 : 60, lineHeight: 1 }}>{book.cover}</div>
              <div style={{ fontFamily: F.fredoka, fontSize: compact ? 22 : 28, color: theme.text, marginTop: 6 }}>
                {book.title}
              </div>
              <div style={{ fontFamily: F.nunito, fontSize: 12, fontWeight: 800, color: theme.muted }}>
                {book.author}
              </div>
            </div>
          )}

          {book.pages[page].map((para, i) => (
            <p key={i} style={{
              fontFamily: F.nunito, fontWeight: 700,
              fontSize, lineHeight: 1.75, color: theme.text,
              marginBottom: fontSize * 0.85, textAlign: "left",
            }}>{para}</p>
          ))}

          {isLast && (
            <div style={{
              marginTop: 20, padding: "16px 18px", borderRadius: 20,
              background: `${book.color}1F`, border: `2px solid ${book.color}44`,
              textAlign: "center",
            }}>
              <div style={{ fontSize: 30 }}>🎉</div>
              <div style={{ fontFamily: F.fredoka, fontSize: 18, color: theme.text, marginTop: 4 }}>
                Kitabı bitirdin!
              </div>
              <div style={{ fontFamily: F.nunito, fontSize: 12, fontWeight: 800, color: theme.muted, marginTop: 2 }}>
                Afərin! Növbəti kitabı seçə bilərsən.
              </div>
              <button onClick={onClose} style={{
                marginTop: 12, font: "inherit", cursor: "pointer",
                fontFamily: F.nunito, fontSize: 12, fontWeight: 900, color: "#fff",
                background: C.teal, border: "none", borderRadius: 50, padding: "10px 22px",
                boxShadow: "0 4px 14px rgba(78,205,196,.4)",
              }}>Kitabxanaya qayıt</button>
            </div>
          )}
        </div>
      </div>

      {/* Alt naviqasiya */}
      <div style={{
        flexShrink: 0, padding: compact ? "8px 14px 12px" : "10px 22px 16px",
        display: "flex", alignItems: "center", gap: 12,
      }}>
        <button
          onClick={() => go(-1)}
          disabled={page === 0}
          style={{
            font: "inherit", cursor: page === 0 ? "default" : "pointer", opacity: page === 0 ? 0.35 : 1,
            fontFamily: F.nunito, fontSize: 12, fontWeight: 900,
            color: themeId === "dark" ? "#DCE6EC" : C.dark,
            background: themeId === "dark" ? "rgba(255,255,255,.08)" : "rgba(255,255,255,.9)",
            border: `1.5px solid ${themeId === "dark" ? "#33424E" : C.border}`,
            borderRadius: 50, padding: compact ? "10px 16px" : "11px 22px",
          }}
        >← Əvvəlki</button>

        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 4 }}>
          <div style={{
            height: 8, borderRadius: 6, overflow: "hidden",
            background: themeId === "dark" ? "#2A343D" : "#E8F8F6",
          }}>
            <div style={{
              width: `${pct}%`, height: "100%", borderRadius: 6,
              background: `linear-gradient(90deg,${book.color},${C.teal})`,
              transition: "width .3s ease",
            }} />
          </div>
          <div style={{
            fontFamily: F.nunito, fontSize: 9, fontWeight: 900,
            color: theme.muted, textAlign: "center",
          }}>{pct}% oxundu</div>
        </div>

        <button
          onClick={() => go(1)}
          disabled={isLast}
          style={{
            font: "inherit", cursor: isLast ? "default" : "pointer", opacity: isLast ? 0.35 : 1,
            fontFamily: F.nunito, fontSize: 12, fontWeight: 900, color: "#fff",
            background: C.teal, border: "none", borderRadius: 50,
            padding: compact ? "10px 16px" : "11px 22px",
            boxShadow: "0 4px 14px rgba(78,205,196,.4)",
          }}
        >Növbəti →</button>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────
   Kitab bölməsi — kitabxana + oxucu
───────────────────────────────────────── */
export default function BookSection({ compact, reloadKey = 0 }) {
  const [openId, setOpenId] = useState(null);
  const [progress, setProgress] = useState(() => loadState().progress || {});
  const [tick, setTick] = useState(0);
  const [data, setData] = useState({ books: [], source: "bundled", error: null, key: null });

  /* Kitabxananı yüklə — açılışda, server ünvanı dəyişəndə və yenilə düyməsində */
  const requestKey = `${reloadKey}:${tick}`;
  useEffect(() => {
    let cancelled = false;
    loadBooks().then((res) => {
      if (!cancelled) setData({ ...res, key: requestKey });
    });
    return () => { cancelled = true; };
  }, [requestKey]);

  const books = data.books;
  const status = { loading: data.key !== requestKey, source: data.source, error: data.error };

  const handleProgress = useCallback((bookId, page) => {
    setProgress((prev) => {
      if (prev[bookId]?.page === page) return prev;
      const next = { ...prev, [bookId]: { page } };
      const s = loadState();
      saveState({ ...s, progress: next });
      return next;
    });
  }, []);

  /* Kitab siyahıdan silinibsə (serverdə dərci dayandırılıb) oxucu açılmır */
  const book = openId ? books.find((b) => b.id === openId) : null;

  return (
    <div style={{
      flex: 1, minHeight: 0, display: "flex", flexDirection: "column",
      padding: compact ? "4px 14px 0" : "6px 28px 0",
    }}>
      <Library
        books={books}
        onOpen={setOpenId}
        progress={progress}
        compact={compact}
        status={status}
        onRefresh={() => setTick((t) => t + 1)}
      />
      {book && (
        <Reader
          book={book}
          startPage={progress[book.id]?.page || 0}
          onClose={() => setOpenId(null)}
          onProgress={handleProgress}
          compact={compact}
        />
      )}
    </div>
  );
}
