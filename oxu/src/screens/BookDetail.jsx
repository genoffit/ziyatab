import { useState } from "react";
import { T } from "../theme";
import BookCover from "../components/BookCover";
import { ChevronLeft, Bookmark, Star } from "../components/Icons";

const TABS = ["Xülasə", "Detallar", "Müəllif"];

/* ── Statistika xanası ── */
function Stat({ label, value, star }) {
  return (
    <div style={{ flex: 1, textAlign: "center", minWidth: 0 }}>
      <div style={{ fontSize: 10.5, fontWeight: 500, color: T.muted }}>{label}</div>
      <div style={{
        display: "flex", alignItems: "center", justifyContent: "center", gap: 4,
        fontSize: 13, fontWeight: 700, color: T.ink, marginTop: 4,
      }}>
        {star && <span style={{ color: T.star, display: "flex" }}><Star size={13} filled /></span>}
        {value}
      </div>
    </div>
  );
}

export default function BookDetail({ book, progress, saved, onBack, onToggleSave, onRead }) {
  const [tab, setTab] = useState(0);

  const page = progress?.page || 0;
  const started = page > 0;
  const totalWords = book.pages.flat().join(" ").split(/\s+/).length;

  const panels = [
    book.summary || "Bu kitab üçün xülasə əlavə edilməyib.",
    `Bu kitab ${book.pages.length} səhifədən ibarətdir və təxminən ${totalWords} söz saxlayır. ` +
      `Oxu müddəti təxminən ${book.minutes} dəqiqədir. Kateqoriya: ${book.tag}. ` +
      `Tövsiyə olunan yaş: ${book.age}.`,
    book.author
      ? `${book.author} — bu kitabın müəllifidir.`
      : "Müəllif haqqında məlumat əlavə edilməyib.",
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
      {/* Başlıq zolağı */}
      <div style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "4px 20px 12px", flexShrink: 0,
      }}>
        <button onClick={onBack} aria-label="Geri" style={{
          border: "none", background: "none", cursor: "pointer", padding: 4,
          color: T.ink, display: "flex",
        }}><ChevronLeft /></button>

        <div style={{ fontSize: 14.5, fontWeight: 600, color: T.ink }}>Kitab haqqında</div>

        <button onClick={() => onToggleSave(book.id)} aria-label="Yadda saxla" style={{
          border: "none", background: "none", cursor: "pointer", padding: 4,
          color: T.ink, display: "flex",
        }}><Bookmark filled={saved} /></button>
      </div>

      {/* Sürüşən məzmun */}
      <div style={{
        flex: 1, minHeight: 0, overflowY: "auto", WebkitOverflowScrolling: "touch",
        padding: "0 20px 16px",
      }}>
        <div style={{ display: "flex", justifyContent: "center", marginBottom: 18 }}>
          <BookCover book={book} width={168} radius={T.r.md} showAuthor />
        </div>

        <h1 style={{
          fontSize: 19, fontWeight: 700, color: T.ink,
          textAlign: "center", lineHeight: 1.3,
        }}>{book.title}</h1>

        <div style={{
          fontSize: 12.5, fontWeight: 500, color: T.muted,
          textAlign: "center", marginTop: 5,
        }}>Müəllif: {book.author || "Naməlum"}</div>

        {/* Statistika */}
        <div style={{
          display: "flex", alignItems: "center", marginTop: 18,
          border: `1px solid ${T.hairline}`, borderRadius: T.r.md,
          padding: "12px 8px", background: T.surface,
        }}>
          <Stat label="Yaş" value={book.age} />
          <div style={{ width: 1, height: 28, background: T.hairline }} />
          <Stat label="Səhifə" value={book.pages.length} />
          <div style={{ width: 1, height: 28, background: T.hairline }} />
          <Stat label="Müddət" value={`${book.minutes} dəq`} />
          <div style={{ width: 1, height: 28, background: T.hairline }} />
          <Stat label="Kateqoriya" value={book.tag} />
        </div>

        {/* Tablar */}
        <div style={{
          display: "flex", gap: 22, marginTop: 20,
          borderBottom: `1px solid ${T.hairline}`,
        }}>
          {TABS.map((t, i) => (
            <button key={t} onClick={() => setTab(i)} style={{
              font: "inherit", border: "none", background: "none", cursor: "pointer",
              padding: "0 0 9px", fontSize: 13,
              fontWeight: tab === i ? 700 : 500,
              color: tab === i ? T.ink : T.muted,
              borderBottom: `2px solid ${tab === i ? T.ink : "transparent"}`,
              marginBottom: -1,
            }}>{t}</button>
          ))}
        </div>

        <p style={{
          fontSize: 13.5, lineHeight: 1.75, color: T.muted,
          marginTop: 14, fontWeight: 500,
        }}>{panels[tab]}</p>
      </div>

      {/* Oxu düyməsi */}
      <div style={{ padding: "12px 20px 4px", flexShrink: 0 }}>
        <button onClick={() => onRead(book.id)} style={{
          width: "100%", font: "inherit", cursor: "pointer",
          background: T.ink, color: "#fff", border: "none",
          borderRadius: T.r.md, padding: "16px 0",
          fontSize: 14.5, fontWeight: 600,
        }}>
          {started ? `Davam et — ${page + 1}-ci səhifə` : "Oxumağa başla"}
        </button>
      </div>
    </div>
  );
}
