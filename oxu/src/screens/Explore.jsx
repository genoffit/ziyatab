import { useState, useEffect, useRef } from "react";
import { T } from "../theme";
import BookCover from "../components/BookCover";

const GAP = 16;
const MIN_COL = 96;

/** Konteynerin enini ölçür — üz ölçüləri piksel dəqiqliyi ilə hesablansın. */
const useMeasuredWidth = (ref) => {
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    ro.observe(el);
    setWidth(el.getBoundingClientRect().width);
    return () => ro.disconnect();
  }, [ref]);
  return width;
};

export default function Explore({ books, onOpen }) {
  const gridRef = useRef(null);
  const width = useMeasuredWidth(gridRef);

  const [tag, setTag] = useState(null);
  const tags = [...new Set(books.map((b) => b.tag).filter(Boolean))];
  const list = tag ? books.filter((b) => b.tag === tag) : books;

  const cols = Math.max(2, Math.floor((width + GAP) / (MIN_COL + GAP))) || 3;
  const colWidth = width ? (width - GAP * (cols - 1)) / cols : 0;

  return (
    <div style={{ padding: "8px 20px 0", display: "flex", flexDirection: "column", gap: 16 }}>
      <h1 style={{ fontSize: 19, fontWeight: 700, color: T.ink }}>Kəşf et</h1>

      {tags.length > 1 && (
        <div style={{ display: "flex", gap: 8, overflowX: "auto", scrollbarWidth: "none" }}>
          {[null, ...tags].map((t) => (
            <button key={t ?? "all"} onClick={() => setTag(t)} style={{
              font: "inherit", cursor: "pointer", padding: "8px 15px", flexShrink: 0,
              borderRadius: T.r.pill, fontSize: 12.5, fontWeight: 600, border: "none",
              background: tag === t ? T.ink : T.surface,
              color: tag === t ? "#fff" : T.muted,
              boxShadow: tag === t ? "none" : T.shadow.card,
            }}>{t ?? "Hamısı"}</button>
          ))}
        </div>
      )}

      <div
        ref={gridRef}
        style={{
          display: "grid",
          gridTemplateColumns: `repeat(${cols}, 1fr)`,
          gap: GAP,
        }}
      >
        {colWidth > 0 && list.map((b) => (
          <button key={b.id} onClick={() => onOpen(b.id)} style={{
            font: "inherit", border: "none", background: "none", padding: 0,
            cursor: "pointer", textAlign: "left", minWidth: 0,
          }}>
            <BookCover book={b} width={colWidth} />
            <div style={{
              fontSize: 12, fontWeight: 600, color: T.ink, marginTop: 8,
              overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
            }}>{b.title}</div>
            <div style={{
              fontSize: 10.5, color: T.muted, marginTop: 1,
              overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
            }}>{b.author || "Naməlum"}</div>
          </button>
        ))}
      </div>

      {!list.length && (
        <div style={{ textAlign: "center", padding: "40px 0", color: T.muted, fontSize: 13 }}>
          Kitab tapılmadı.
        </div>
      )}
    </div>
  );
}
