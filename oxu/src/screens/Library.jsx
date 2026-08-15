import { useMemo, useState } from "react";
import { T } from "../theme";
import BookCover from "../components/BookCover";
import { Clock } from "../components/Icons";

const TABS = [
  { id: "saved", label: "Seçilmişlər" },
  { id: "reading", label: "Oxunur" },
  { id: "done", label: "Bitmiş" },
];

/* ── Siyahı sətri ── */
function Row({ book, page, onOpen }) {
  const total = book.pages.length;
  const pct = Math.round(((page + 1) / total) * 100);

  return (
    <button
      onClick={() => onOpen(book.id)}
      style={{
        font: "inherit", textAlign: "left", border: "none", cursor: "pointer",
        background: T.surface, borderRadius: T.r.md, padding: 12,
        display: "flex", gap: 13, alignItems: "center",
        boxShadow: T.shadow.card, width: "100%",
      }}
    >
      <BookCover book={book} width={54} radius={T.r.sm} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{
          fontSize: 14, fontWeight: 600, color: T.ink,
          overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
        }}>{book.title}</div>
        <div style={{
          fontSize: 11.5, color: T.muted, marginTop: 2,
          overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
        }}>{book.author || "Naməlum müəllif"}</div>

        <div style={{ display: "flex", alignItems: "center", gap: 7, marginTop: 8 }}>
          {page > 0 ? (
            <>
              <div style={{ flex: 1, height: 4, borderRadius: 4, background: T.hairline, overflow: "hidden" }}>
                <div style={{ width: `${pct}%`, height: "100%", background: T.green, borderRadius: 4 }} />
              </div>
              <span style={{ fontSize: 10.5, fontWeight: 600, color: T.muted }}>{pct}%</span>
            </>
          ) : (
            <span style={{
              display: "flex", alignItems: "center", gap: 4,
              fontSize: 10.5, fontWeight: 500, color: T.muted,
            }}>
              <Clock size={13} /> {book.minutes} dəq · {total} səhifə
            </span>
          )}
        </div>
      </div>
    </button>
  );
}

export default function Library({ books, progress, savedIds, onOpen }) {
  const [tab, setTab] = useState("saved");

  const lists = useMemo(() => {
    const withProgress = (b) => progress[b.id]?.page || 0;
    return {
      saved: books.filter((b) => savedIds.includes(b.id)),
      reading: books.filter((b) => {
        const p = withProgress(b);
        return p > 0 && p < b.pages.length - 1;
      }),
      done: books.filter((b) => withProgress(b) >= b.pages.length - 1 && withProgress(b) > 0),
    };
  }, [books, progress, savedIds]);

  const list = lists[tab];

  const empty = {
    saved: "Seçilmiş kitab yoxdur. Kitab səhifəsindəki əlfəcin ikonu ilə əlavə edin.",
    reading: "Oxunan kitab yoxdur.",
    done: "Bitmiş kitab yoxdur.",
  }[tab];

  return (
    <div style={{ padding: "8px 20px 0", display: "flex", flexDirection: "column", gap: 16 }}>
      <h1 style={{ fontSize: 19, fontWeight: 700, color: T.ink }}>Kitabxanam</h1>

      <div style={{ display: "flex", gap: 8 }}>
        {TABS.map((t) => (
          <button key={t.id} onClick={() => setTab(t.id)} style={{
            font: "inherit", cursor: "pointer", padding: "9px 15px",
            borderRadius: T.r.pill, fontSize: 12.5, fontWeight: 600,
            border: "none",
            background: tab === t.id ? T.ink : T.surface,
            color: tab === t.id ? "#fff" : T.muted,
            boxShadow: tab === t.id ? "none" : T.shadow.card,
          }}>
            {t.label}
            {lists[t.id].length > 0 && (
              <span style={{ marginLeft: 6, opacity: 0.7 }}>{lists[t.id].length}</span>
            )}
          </button>
        ))}
      </div>

      {list.length ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {list.map((b) => (
            <Row key={b.id} book={b} page={progress[b.id]?.page || 0} onOpen={onOpen} />
          ))}
        </div>
      ) : (
        <div style={{
          padding: "44px 20px", textAlign: "center",
          fontSize: 13, lineHeight: 1.7, color: T.muted,
        }}>{empty}</div>
      )}
    </div>
  );
}
