import { useMemo, useState } from "react";
import { T } from "../theme";
import BookCover from "../components/BookCover";
import { Search, Refresh } from "../components/Icons";

/* ── Axtarış sahəsi ── */
function SearchField({ value, onChange }) {
  return (
    <div style={{
      display: "flex", alignItems: "center", gap: 10,
      background: T.surface, borderRadius: T.r.md,
      padding: "13px 16px", boxShadow: T.shadow.card,
    }}>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Kitab axtar …"
        style={{
          flex: 1, minWidth: 0, border: "none", outline: "none",
          background: "transparent", font: "inherit",
          fontSize: 14, color: T.ink,
        }}
      />
      <span style={{ color: value ? T.ink : T.muted, display: "flex" }}><Search /></span>
    </div>
  );
}

/* ── Davam et kartı ── */
function ContinueCard({ book, page, onOpen }) {
  const total = book.pages.length;
  const pct = Math.round(((page + 1) / total) * 100);

  return (
    <div style={{
      background: T.surface, borderRadius: T.r.lg, padding: 14,
      display: "flex", gap: 14, boxShadow: T.shadow.card,
    }}>
      <BookCover book={book} width={78} radius={T.r.sm} />

      <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column" }}>
        <div style={{
          fontSize: 15, fontWeight: 700, color: T.ink, lineHeight: 1.3,
          overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
        }}>{book.title}</div>

        <div style={{ fontSize: 11.5, fontWeight: 500, color: T.muted, marginTop: 3 }}>
          {page + 1} / {total} səhifə
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: "auto" }}>
          <div style={{ flex: 1, height: 5, borderRadius: 5, background: T.hairline, overflow: "hidden" }}>
            <div style={{
              width: `${pct}%`, height: "100%", background: T.green,
              borderRadius: 5, transition: "width .4s ease",
            }} />
          </div>
          <span style={{ fontSize: 11, fontWeight: 700, color: T.ink }}>{pct}%</span>
        </div>

        <button
          onClick={() => onOpen(book.id)}
          style={{
            marginTop: 10, width: "100%", font: "inherit", cursor: "pointer",
            background: T.ink, color: "#fff", border: "none",
            borderRadius: T.r.sm, padding: "11px 0",
            fontSize: 13, fontWeight: 600,
          }}
        >Davam et</button>
      </div>
    </div>
  );
}

/* ── Bölmə başlığı ── */
function SectionHead({ title, action, onAction }) {
  return (
    <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", marginBottom: 12 }}>
      <h2 style={{ fontSize: 15.5, fontWeight: 700, color: T.ink }}>{title}</h2>
      {action && (
        <button onClick={onAction} style={{
          font: "inherit", border: "none", background: "none", cursor: "pointer",
          fontSize: 12, fontWeight: 600, color: T.muted, padding: 0,
        }}>{action}</button>
      )}
    </div>
  );
}

/* ── Yatay kitab lentı ── */
function BookRail({ books, onOpen }) {
  return (
    <div style={{
      display: "flex", gap: 14, overflowX: "auto", paddingBottom: 4,
      scrollbarWidth: "none", WebkitOverflowScrolling: "touch",
    }}>
      {books.map((b) => (
        <button
          key={b.id}
          onClick={() => onOpen(b.id)}
          style={{
            font: "inherit", border: "none", background: "none", padding: 0,
            cursor: "pointer", textAlign: "left", flexShrink: 0, width: 124,
          }}
        >
          <BookCover book={b} width={124} />
          <div style={{
            fontSize: 12.5, fontWeight: 600, color: T.ink, marginTop: 9,
            overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
          }}>{b.title}</div>
          <div style={{
            fontSize: 11, fontWeight: 500, color: T.muted, marginTop: 2,
            overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
          }}>{b.author || "Naməlum müəllif"}</div>
        </button>
      ))}
    </div>
  );
}

/* ── Ana səhifə ── */
export default function Home({ books, progress, status, onOpen, onRefresh, onSeeAll }) {
  const [query, setQuery] = useState("");

  /* Ən son oxunan kitab */
  const continuing = useMemo(() => {
    const entries = Object.entries(progress)
      .filter(([id, p]) => p.page > 0 && books.some((b) => b.id === id))
      .sort((a, b) => (b[1].at || 0) - (a[1].at || 0));
    if (!entries.length) return null;
    const [id, p] = entries[0];
    return { book: books.find((b) => b.id === id), page: p.page };
  }, [books, progress]);

  const results = useMemo(() => {
    const q = query.trim().toLocaleLowerCase("az");
    if (!q) return null;
    return books.filter(
      (b) =>
        b.title.toLocaleLowerCase("az").includes(q) ||
        (b.author || "").toLocaleLowerCase("az").includes(q) ||
        (b.tag || "").toLocaleLowerCase("az").includes(q)
    );
  }, [books, query]);

  return (
    <div style={{ padding: "8px 20px 0", display: "flex", flexDirection: "column", gap: 22 }}>
      {/* Salamlama */}
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12 }}>
        <div>
          <div style={{ fontSize: 12, fontWeight: 500, color: T.muted }}>Salam!</div>
          <div style={{ fontSize: 19, fontWeight: 700, color: T.ink, marginTop: 2 }}>
            Ən yaxşı kitabını tap
          </div>
        </div>
        <button
          onClick={onRefresh}
          disabled={status.loading}
          aria-label="Kitabları yenilə"
          style={{
            width: 42, height: 42, borderRadius: "50%", flexShrink: 0,
            background: T.surface, border: "none", cursor: "pointer",
            display: "flex", alignItems: "center", justifyContent: "center",
            color: T.ink, boxShadow: T.shadow.card,
            opacity: status.loading ? 0.5 : 1,
          }}
        >
          <span style={{ display: "flex", animation: status.loading ? "spin 1s linear infinite" : "none" }}>
            <Refresh />
          </span>
        </button>
      </div>

      <SearchField value={query} onChange={setQuery} />

      {/* Oflayn xəbərdarlığı */}
      {status.source !== "server" && status.error && (
        <div style={{
          background: "#FFF6E5", border: "1px solid #FFE2AC", borderRadius: T.r.md,
          padding: "11px 14px", fontSize: 11.5, fontWeight: 600, color: "#8A6212",
        }}>
          Serverə qoşulmaq alınmadı — cihazdakı kitablar göstərilir.
        </div>
      )}

      {/* Axtarış nəticələri */}
      {results !== null ? (
        <div>
          <SectionHead title={`Nəticə: ${results.length}`} />
          {results.length ? (
            <BookRail books={results} onOpen={onOpen} />
          ) : (
            <div style={{ fontSize: 13, color: T.muted, padding: "20px 0" }}>
              «{query}» üzrə kitab tapılmadı.
            </div>
          )}
        </div>
      ) : (
        <>
          {continuing && (
            <div>
              <SectionHead title="Oxumağa davam et" />
              <ContinueCard book={continuing.book} page={continuing.page} onOpen={onOpen} />
            </div>
          )}

          <div>
            <SectionHead title="Sizin üçün seçdik" action="Hamısı" onAction={onSeeAll} />
            <BookRail books={books.slice(0, 10)} onOpen={onOpen} />
          </div>

          {books.length > 10 && (
            <div>
              <SectionHead title="Kitabxanada" />
              <BookRail books={books.slice(10)} onOpen={onOpen} />
            </div>
          )}

          {!books.length && !status.loading && (
            <div style={{ textAlign: "center", padding: "40px 0", color: T.muted, fontSize: 13 }}>
              Kitabxana boşdur.
            </div>
          )}
        </>
      )}
    </div>
  );
}
