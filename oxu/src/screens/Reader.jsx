import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { T, store } from "../theme";
import { ChevronLeft, Dots, Star, Pen, TypeIcon, Menu, Copy, Send, Close } from "../components/Icons";

/* ── Oxu mövzuları ── */
const SHEETS = {
  light: { id: "light", label: "İşıqlı", bg: "#FFFFFF", text: "#3D3D3D", head: "#141414", muted: "#9B9DA3", line: "#EFEFF1" },
  sepia: { id: "sepia", label: "Sepiya", bg: "#F6EFE1", text: "#4A3D28", head: "#2E2416", muted: "#A4917A", line: "#E6DAC6" },
  dark:  { id: "dark",  label: "Gecə",   bg: "#16181C", text: "#C9CFD6", head: "#F2F4F7", muted: "#6B7480", line: "#2A2E35" },
};

const SIZES = [15, 17, 19, 21, 24, 27];
const SPACING = { dar: 1.6, orta: 1.85, geniş: 2.15 };
const PREF_KEY = "oxu.reader.prefs";
const marksKey = (bookId) => `oxu.marks.${bookId}`;

/** Mətn qovşağındakı mövqeyi abzasın əvvəlindən hesablayır. */
const offsetInPara = (paraEl, node, offset) => {
  const walker = document.createTreeWalker(paraEl, NodeFilter.SHOW_TEXT);
  let total = 0;
  let n;
  while ((n = walker.nextNode())) {
    if (n === node) return total + offset;
    total += n.textContent.length;
  }
  return total;
};

/** Üst-üstə düşən markerləri birləşdirir. */
const mergeMarks = (marks) => {
  const sorted = [...marks].sort((a, b) => a.start - b.start);
  const out = [];
  for (const m of sorted) {
    const last = out[out.length - 1];
    if (last && last.color === m.color && m.start <= last.end) {
      last.end = Math.max(last.end, m.end);
    } else {
      out.push({ ...m });
    }
  }
  return out;
};

/** Abzası markerlərlə birlikdə render edir. */
const renderPara = (text, marks) => {
  if (!marks?.length) return text;
  const sorted = [...marks].sort((a, b) => a.start - b.start);
  const out = [];
  let pos = 0;
  sorted.forEach((m, i) => {
    const s = Math.max(pos, m.start);
    const e = Math.min(text.length, m.end);
    if (s > pos) out.push(text.slice(pos, s));
    if (e > s) {
      out.push(
        <mark key={i} style={{
          background: `${m.color}38`, color: "inherit",
          borderRadius: 3, padding: "1px 0", boxDecorationBreak: "clone",
        }}>{text.slice(s, e)}</mark>
      );
    }
    pos = Math.max(pos, e);
  });
  if (pos < text.length) out.push(text.slice(pos));
  return out;
};

/* ── Aşağıdan açılan panel ── */
function Sheet({ open, onClose, title, children, sheet }) {
  if (!open) return null;
  return (
    <div
      onClick={onClose}
      style={{
        position: "absolute", inset: 0, zIndex: 40,
        background: "rgba(10,10,12,.38)",
        display: "flex", alignItems: "flex-end",
        animation: "fade .18s ease",
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: "100%", maxHeight: "72%", overflowY: "auto",
          background: sheet.bg, color: sheet.text,
          borderRadius: `${T.r.xl}px ${T.r.xl}px 0 0`,
          padding: "10px 20px 22px",
          animation: "slideUp .24s cubic-bezier(.2,.9,.3,1)",
          boxShadow: "0 -8px 40px rgba(0,0,0,.18)",
        }}
      >
        <div style={{
          width: 38, height: 4, borderRadius: 4, background: sheet.line,
          margin: "0 auto 14px",
        }} />
        <div style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          marginBottom: 14,
        }}>
          <div style={{ fontSize: 15, fontWeight: 700, color: sheet.head }}>{title}</div>
          <button onClick={onClose} aria-label="Bağla" style={{
            border: "none", background: "none", cursor: "pointer",
            color: sheet.muted, display: "flex", padding: 4,
          }}><Close /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

/* ── Oxucu ── */
export default function Reader({ book, startPage, saved, onClose, onProgress, onToggleSave }) {
  const prefs = store.get(PREF_KEY, {});
  const [page, setPage] = useState(() => Math.min(startPage, book.pages.length - 1));
  const [sizeIdx, setSizeIdx] = useState(prefs.sizeIdx ?? 1);
  const [spacing, setSpacing] = useState(prefs.spacing ?? "orta");
  const [themeId, setThemeId] = useState(prefs.themeId ?? "light");
  const [justify, setJustify] = useState(prefs.justify ?? true);
  const [panel, setPanel] = useState(null);          // "type" | "chapters" | "marks"
  const [sel, setSel] = useState(null);              // aktiv mətn seçimi
  const [marks, setMarks] = useState(() => store.get(marksKey(book.id), {}));
  const [toast, setToast] = useState("");

  const bodyRef = useRef(null);
  const touch = useRef(null);

  const sheet = SHEETS[themeId];
  const total = book.pages.length;
  const fontSize = SIZES[sizeIdx];
  const lineHeight = SPACING[spacing];

  /* Ayarları saxla */
  useEffect(() => {
    store.set(PREF_KEY, { sizeIdx, spacing, themeId, justify });
  }, [sizeIdx, spacing, themeId, justify]);

  /* Səhifə dəyişəndə yuxarı qayıt və tərəqqini yaz */
  useEffect(() => {
    if (bodyRef.current) bodyRef.current.scrollTop = 0;
    onProgress(book.id, page);
  }, [page, book.id, onProgress]);

  /* Səhifə keçidləri seçimi də təmizləyir */
  const jumpTo = useCallback((next) => {
    setSel(null);
    setPage((p) => {
      const target = typeof next === "function" ? next(p) : next;
      return Math.min(total - 1, Math.max(0, target));
    });
  }, [total]);

  const go = useCallback((dir) => jumpTo((p) => p + dir), [jumpTo]);

  /* Klaviatura */
  useEffect(() => {
    const onKey = (e) => {
      if (panel) return;
      if (e.key === "ArrowRight" || e.key === "PageDown") { e.preventDefault(); go(1); }
      else if (e.key === "ArrowLeft" || e.key === "PageUp") { e.preventDefault(); go(-1); }
      else if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, onClose, panel]);

  /* Toxunuşla sürüşdürmə — seçim aparılanda söndürülür */
  const onTouchStart = (e) => {
    const t = e.touches[0];
    touch.current = { x: t.clientX, y: t.clientY };
  };
  const onTouchEnd = (e) => {
    const start = touch.current;
    touch.current = null;
    if (!start || sel) return;
    if (!window.getSelection()?.isCollapsed) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.7) go(dx < 0 ? 1 : -1);
  };

  /* Mətn seçimi */
  const captureSelection = useCallback(() => {
    const selection = window.getSelection();
    if (!selection || selection.isCollapsed || !selection.rangeCount) {
      setSel(null);
      return;
    }
    const range = selection.getRangeAt(0);
    const paraEl = range.startContainer.parentElement?.closest("[data-para]");
    if (!paraEl || !bodyRef.current?.contains(paraEl)) {
      setSel(null);
      return;
    }

    const paraIdx = Number(paraEl.dataset.para);
    const text = paraEl.textContent || "";
    let start = offsetInPara(paraEl, range.startContainer, range.startOffset);
    let end = range.endContainer.parentElement?.closest("[data-para]") === paraEl
      ? offsetInPara(paraEl, range.endContainer, range.endOffset)
      : text.length;                       // abzasdan kənara çıxan seçim kəsilir
    if (end < start) [start, end] = [end, start];
    if (end - start < 1) {
      setSel(null);
      return;
    }

    const rect = range.getBoundingClientRect();
    const host = bodyRef.current.getBoundingClientRect();
    setSel({
      paraIdx, start, end,
      text: text.slice(start, end),
      top: rect.top - host.top + bodyRef.current.scrollTop,
      left: rect.left - host.left + rect.width / 2,
    });
  }, []);

  const flash = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 1600);
  };

  const applyMark = (color) => {
    if (!sel) return;
    const key = `${page}:${sel.paraIdx}`;
    const next = {
      ...marks,
      [key]: mergeMarks([...(marks[key] || []), { start: sel.start, end: sel.end, color }]),
    };
    setMarks(next);
    store.set(marksKey(book.id), next);
    window.getSelection()?.removeAllRanges();
    setSel(null);
  };

  const clearMark = (key, idx) => {
    const list = (marks[key] || []).filter((_, i) => i !== idx);
    const next = { ...marks };
    if (list.length) next[key] = list;
    else delete next[key];
    setMarks(next);
    store.set(marksKey(book.id), next);
  };

  const copySel = async () => {
    if (!sel) return;
    try {
      await navigator.clipboard.writeText(sel.text);
      flash("Mətn kopyalandı");
    } catch {
      flash("Kopyalamaq alınmadı");
    }
    window.getSelection()?.removeAllRanges();
    setSel(null);
  };

  const shareSel = async () => {
    if (!sel) return;
    const payload = { title: book.title, text: `“${sel.text}”\n\n— ${book.title}` };
    try {
      if (navigator.share) await navigator.share(payload);
      else {
        await navigator.clipboard.writeText(payload.text);
        flash("Sitat kopyalandı");
      }
    } catch {
      /* istifadəçi ləğv etdi */
    }
    window.getSelection()?.removeAllRanges();
    setSel(null);
  };

  /* Bütün markerlərin siyahısı */
  const markList = useMemo(() => {
    const out = [];
    Object.entries(marks).forEach(([key, list]) => {
      const [p, para] = key.split(":").map(Number);
      const text = book.pages[p]?.[para];
      if (!text) return;
      list.forEach((m, i) => {
        out.push({ key, i, page: p, color: m.color, quote: text.slice(m.start, m.end) });
      });
    });
    return out.sort((a, b) => a.page - b.page);
  }, [marks, book.pages]);

  const pct = Math.round(((page + 1) / total) * 100);

  const iconBtn = (active) => ({
    border: "none", background: "none", cursor: "pointer", padding: 8,
    display: "flex", color: active ? sheet.head : sheet.muted,
  });

  return (
    <div style={{
      position: "absolute", inset: 0, zIndex: 30,
      background: sheet.bg, display: "flex", flexDirection: "column",
      animation: "fade .2s ease",
    }}>
      {/* Başlıq */}
      <div style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "4px 16px 10px", flexShrink: 0,
      }}>
        <button onClick={onClose} aria-label="Geri" style={iconBtn(true)}><ChevronLeft /></button>
        <div style={{ textAlign: "center", minWidth: 0, padding: "0 8px" }}>
          <div style={{
            fontSize: 14, fontWeight: 600, color: sheet.head,
            overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
          }}>{book.title}</div>
        </div>
        <button onClick={() => setPanel("chapters")} aria-label="Səhifələr" style={iconBtn(false)}><Dots /></button>
      </div>

      {/* Mətn */}
      <div
        ref={bodyRef}
        onMouseUp={captureSelection}
        onTouchStart={onTouchStart}
        onTouchEnd={(e) => { onTouchEnd(e); setTimeout(captureSelection, 60); }}
        style={{
          flex: 1, minHeight: 0, overflowY: "auto", WebkitOverflowScrolling: "touch",
          padding: "0 22px 20px", position: "relative",
        }}
      >
        <div key={page} style={{ animation: "fade .25s ease" }}>
          <div style={{
            fontSize: 12, fontWeight: 600, color: sheet.muted,
            letterSpacing: ".06em", textTransform: "uppercase",
          }}>Səhifə {page + 1}</div>

          {page === 0 && (
            <h1 style={{
              fontSize: fontSize + 7, fontWeight: 700, color: sheet.head,
              lineHeight: 1.25, margin: "10px 0 4px",
            }}>{book.title}</h1>
          )}

          {page === 0 && book.author && (
            <div style={{ fontSize: 12.5, fontWeight: 500, color: sheet.muted, marginBottom: 8 }}>
              {book.author}
            </div>
          )}

          <div style={{ height: 14 }} />

          {book.pages[page].map((para, i) => (
            <p
              key={i}
              data-para={i}
              style={{
                fontSize, lineHeight, color: sheet.text,
                marginBottom: fontSize * 0.95,
                textAlign: justify ? "justify" : "left",
                hyphens: justify ? "auto" : "manual",
                fontWeight: 400,
              }}
            >{renderPara(para, marks[`${page}:${i}`])}</p>
          ))}

          {page === total - 1 && (
            <div style={{
              marginTop: 10, padding: "18px 16px", borderRadius: T.r.md,
              border: `1px solid ${sheet.line}`, textAlign: "center",
            }}>
              <div style={{ fontSize: 15, fontWeight: 700, color: sheet.head }}>Kitab bitdi</div>
              <div style={{ fontSize: 12.5, color: sheet.muted, marginTop: 4 }}>
                Oxuduğunuz üçün təşəkkür.
              </div>
              <button onClick={onClose} style={{
                marginTop: 12, font: "inherit", cursor: "pointer",
                background: sheet.head, color: sheet.bg, border: "none",
                borderRadius: T.r.pill, padding: "10px 22px",
                fontSize: 13, fontWeight: 600,
              }}>Kitabxanaya qayıt</button>
            </div>
          )}
        </div>

        {/* Seçim paneli */}
        {sel && (
          <div
            onMouseDown={(e) => e.preventDefault()}
            style={{
              position: "absolute", zIndex: 20,
              top: Math.max(4, sel.top - 56),
              left: "50%", transform: "translateX(-50%)",
              display: "flex", alignItems: "center", gap: 6,
              background: themeId === "dark" ? "#23262C" : "#FFFFFF",
              border: `1px solid ${sheet.line}`,
              borderRadius: T.r.pill, padding: "7px 10px",
              boxShadow: T.shadow.pop,
            }}
          >
            {T.marks.map((c) => (
              <button key={c} onClick={() => applyMark(c)} aria-label="Rəngləyici" style={{
                width: 21, height: 21, borderRadius: "50%", background: c,
                border: "none", cursor: "pointer", flexShrink: 0,
              }} />
            ))}
            <div style={{ width: 1, height: 18, background: sheet.line, margin: "0 3px" }} />
            <button onClick={copySel} aria-label="Kopyala" style={{ ...iconBtn(true), padding: 4 }}><Copy /></button>
            <button onClick={shareSel} aria-label="Paylaş" style={{ ...iconBtn(true), padding: 4 }}><Send /></button>
          </div>
        )}
      </div>

      {/* Tərəqqi */}
      <div style={{ padding: "0 22px 8px", flexShrink: 0 }}>
        <div style={{ height: 3, borderRadius: 3, background: sheet.line, overflow: "hidden" }}>
          <div style={{
            width: `${pct}%`, height: "100%", background: sheet.head,
            borderRadius: 3, transition: "width .3s ease",
          }} />
        </div>
        <div style={{
          display: "flex", justifyContent: "space-between", marginTop: 6,
          fontSize: 10.5, fontWeight: 600, color: sheet.muted,
        }}>
          <button onClick={() => go(-1)} disabled={page === 0} style={{
            border: "none", background: "none", font: "inherit", padding: 0,
            color: "inherit", cursor: page === 0 ? "default" : "pointer",
            opacity: page === 0 ? 0.35 : 1,
          }}>← Əvvəlki</button>
          <span>{page + 1} / {total}</span>
          <button onClick={() => go(1)} disabled={page === total - 1} style={{
            border: "none", background: "none", font: "inherit", padding: 0,
            color: "inherit", cursor: page === total - 1 ? "default" : "pointer",
            opacity: page === total - 1 ? 0.35 : 1,
          }}>Növbəti →</button>
        </div>
      </div>

      {/* Alət zolağı */}
      <div style={{
        display: "flex", alignItems: "center", justifyContent: "space-around",
        padding: "6px 12px 10px", flexShrink: 0,
        borderTop: `1px solid ${sheet.line}`,
      }}>
        <button onClick={() => onToggleSave(book.id)} aria-label="Seçilmişlər" style={iconBtn(saved)}>
          <Star filled={saved} />
        </button>
        <button onClick={() => setPanel("marks")} aria-label="Qeydlər" style={iconBtn(panel === "marks")}>
          <Pen />
        </button>
        <button onClick={() => setPanel("type")} aria-label="Şrift" style={iconBtn(panel === "type")}>
          <TypeIcon />
        </button>
        <button onClick={() => setPanel("chapters")} aria-label="Səhifələr" style={iconBtn(panel === "chapters")}>
          <Menu />
        </button>
      </div>

      {/* Şrift paneli */}
      <Sheet open={panel === "type"} onClose={() => setPanel(null)} title="Görünüş" sheet={sheet}>
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div>
            <div style={{ fontSize: 11.5, fontWeight: 600, color: sheet.muted, marginBottom: 8 }}>ŞRİFT ÖLÇÜSÜ</div>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <button onClick={() => setSizeIdx((i) => Math.max(0, i - 1))} style={{
                font: "inherit", cursor: "pointer", width: 42, height: 42,
                borderRadius: T.r.sm, border: `1px solid ${sheet.line}`,
                background: "transparent", color: sheet.head, fontSize: 15, fontWeight: 700,
              }}>A−</button>
              <div style={{ flex: 1, textAlign: "center", fontSize: 15, fontWeight: 700, color: sheet.head }}>
                {fontSize} px
              </div>
              <button onClick={() => setSizeIdx((i) => Math.min(SIZES.length - 1, i + 1))} style={{
                font: "inherit", cursor: "pointer", width: 42, height: 42,
                borderRadius: T.r.sm, border: `1px solid ${sheet.line}`,
                background: "transparent", color: sheet.head, fontSize: 15, fontWeight: 700,
              }}>A+</button>
            </div>
          </div>

          <div>
            <div style={{ fontSize: 11.5, fontWeight: 600, color: sheet.muted, marginBottom: 8 }}>SƏTİR ARALIĞI</div>
            <div style={{ display: "flex", gap: 8 }}>
              {Object.keys(SPACING).map((k) => (
                <button key={k} onClick={() => setSpacing(k)} style={{
                  flex: 1, font: "inherit", cursor: "pointer", padding: "11px 0",
                  borderRadius: T.r.sm, fontSize: 12.5, fontWeight: 600,
                  border: `1px solid ${spacing === k ? sheet.head : sheet.line}`,
                  background: spacing === k ? sheet.head : "transparent",
                  color: spacing === k ? sheet.bg : sheet.text,
                  textTransform: "capitalize",
                }}>{k}</button>
              ))}
            </div>
          </div>

          <div>
            <div style={{ fontSize: 11.5, fontWeight: 600, color: sheet.muted, marginBottom: 8 }}>MÖVZU</div>
            <div style={{ display: "flex", gap: 8 }}>
              {Object.values(SHEETS).map((s) => (
                <button key={s.id} onClick={() => setThemeId(s.id)} style={{
                  flex: 1, font: "inherit", cursor: "pointer", padding: "11px 0",
                  borderRadius: T.r.sm, fontSize: 12.5, fontWeight: 600,
                  border: `1px solid ${themeId === s.id ? sheet.head : sheet.line}`,
                  background: s.bg, color: s.head,
                }}>{s.label}</button>
              ))}
            </div>
          </div>

          <button onClick={() => setJustify((v) => !v)} style={{
            font: "inherit", cursor: "pointer", padding: "13px 0",
            borderRadius: T.r.sm, fontSize: 13, fontWeight: 600,
            border: `1px solid ${sheet.line}`, background: "transparent", color: sheet.head,
          }}>
            Kənarlara düzləndirmə: {justify ? "açıq" : "bağlı"}
          </button>
        </div>
      </Sheet>

      {/* Səhifələr paneli */}
      <Sheet open={panel === "chapters"} onClose={() => setPanel(null)} title="Səhifələr" sheet={sheet}>
        <div style={{ display: "flex", flexDirection: "column" }}>
          {book.pages.map((p, i) => (
            <button
              key={i}
              onClick={() => { jumpTo(i); setPanel(null); }}
              style={{
                font: "inherit", cursor: "pointer", textAlign: "left",
                border: "none", background: "none", padding: "12px 0",
                borderBottom: `1px solid ${sheet.line}`,
                display: "flex", gap: 12, alignItems: "baseline",
              }}
            >
              <span style={{
                fontSize: 12, fontWeight: 700, minWidth: 24,
                color: i === page ? sheet.head : sheet.muted,
              }}>{i + 1}</span>
              <span style={{
                flex: 1, fontSize: 13, color: i === page ? sheet.head : sheet.text,
                fontWeight: i === page ? 600 : 400,
                overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
              }}>{p[0]}</span>
            </button>
          ))}
        </div>
      </Sheet>

      {/* Qeydlər paneli */}
      <Sheet open={panel === "marks"} onClose={() => setPanel(null)} title={`Qeydlər (${markList.length})`} sheet={sheet}>
        {!markList.length ? (
          <div style={{ fontSize: 13, color: sheet.muted, padding: "16px 0", lineHeight: 1.7 }}>
            Hələ qeyd yoxdur. Mətndə istədiyiniz hissəni barmağınızla seçin —
            açılan paneldən rəng seçib işarələyə bilərsiniz.
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {markList.map((m) => (
              <div key={`${m.key}-${m.i}`} style={{
                display: "flex", gap: 10, alignItems: "flex-start",
                padding: "11px 12px", borderRadius: T.r.sm,
                border: `1px solid ${sheet.line}`,
              }}>
                <span style={{
                  width: 9, height: 9, borderRadius: "50%", background: m.color,
                  marginTop: 5, flexShrink: 0,
                }} />
                <button
                  onClick={() => { jumpTo(m.page); setPanel(null); }}
                  style={{
                    flex: 1, font: "inherit", textAlign: "left", border: "none",
                    background: "none", cursor: "pointer", padding: 0,
                    fontSize: 12.5, lineHeight: 1.6, color: sheet.text,
                  }}
                >
                  {m.quote}
                  <span style={{ display: "block", fontSize: 10.5, color: sheet.muted, marginTop: 4 }}>
                    Səhifə {m.page + 1}
                  </span>
                </button>
                <button onClick={() => clearMark(m.key, m.i)} aria-label="Sil" style={{
                  border: "none", background: "none", cursor: "pointer",
                  color: sheet.muted, display: "flex", padding: 2,
                }}><Close size={16} /></button>
              </div>
            ))}
          </div>
        )}
      </Sheet>

      {/* Bildiriş */}
      {toast && (
        <div style={{
          position: "absolute", bottom: 78, left: "50%", transform: "translateX(-50%)",
          background: sheet.head, color: sheet.bg, zIndex: 50,
          borderRadius: T.r.pill, padding: "9px 18px",
          fontSize: 12, fontWeight: 600, whiteSpace: "nowrap",
          animation: "fade .2s ease",
        }}>{toast}</div>
      )}
    </div>
  );
}
