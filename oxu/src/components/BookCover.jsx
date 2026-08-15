import { T, coverPalette } from "../theme";

/**
 * Kitab üzü.
 *
 * Serverdən şəkil gəlmirsə, başlıqdan tipoqrafik üz qurulur:
 * başlıq sözlərə bölünür, ən uzun söz sətrin enini müəyyən edir,
 * beləliklə hər kitab öz xarakterini alır.
 */

/** Başlığı sətirlərə bölür — uzun sözlər öz sətrini alır. */
const layoutTitle = (title, maxLines = 4) => {
  const words = title.trim().split(/\s+/).filter(Boolean);
  if (!words.length) return ["?"];
  if (words.length <= maxLines) return words;

  // Sözləri sətirlərə bərabər paylayır
  const perLine = Math.ceil(words.length / maxLines);
  const lines = [];
  for (let i = 0; i < words.length; i += perLine) {
    lines.push(words.slice(i, i + perLine).join(" "));
  }
  return lines;
};

/* Qalın böyük hərflərin orta eni — em vahidində */
const CHAR_W = 0.66;
const PAD = 0.09;

export default function BookCover({ book, width, radius = T.r.md, showAuthor = false }) {
  // Rəng həmişə redaksiya palitrasından gəlir — tətbiqin öz dizayn dili
  const pal = coverPalette(book.id);

  const lines = layoutTitle(book.title);
  const longest = Math.max(...lines.map((l) => l.length), 1);

  // Ən uzun sətir kənarlara toxunmadan yerləşsin
  const usable = width * (1 - PAD * 2);
  const fontSize = Math.max(8, Math.min(width / 4.6, usable / (longest * CHAR_W)));

  return (
    <div
      style={{
        width,
        aspectRatio: "2 / 3",
        borderRadius: radius,
        background: pal.bg,
        color: pal.ink,
        overflow: "hidden",
        position: "relative",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        padding: width * 0.09,
        boxShadow: T.shadow.card,
        flexShrink: 0,
      }}
    >
      {/* Dekorativ dairə — üzə dərinlik verir */}
      <div style={{
        position: "absolute", top: "-18%", right: "-22%",
        width: "70%", aspectRatio: "1", borderRadius: "50%",
        border: `1px solid ${pal.ink}`, opacity: 0.16,
      }} />
      <div style={{
        position: "absolute", bottom: "-26%", left: "-20%",
        width: "62%", aspectRatio: "1", borderRadius: "50%",
        border: `1px solid ${pal.ink}`, opacity: 0.12,
      }} />

      <div style={{ position: "relative", textAlign: "center", width: "100%" }}>
        {lines.map((line, i) => (
          <div
            key={i}
            style={{
              fontSize,
              lineHeight: 1.02,
              fontWeight: 800,
              letterSpacing: "-0.02em",
              textTransform: "uppercase",
              overflowWrap: "break-word",
            }}
          >
            {line}
          </div>
        ))}
      </div>

      {showAuthor && book.author && (
        <div style={{
          position: "relative", marginTop: width * 0.07,
          fontSize: Math.max(7, width * 0.05), fontWeight: 600,
          opacity: 0.72, textAlign: "center", letterSpacing: "0.02em",
        }}>
          {book.author}
        </div>
      )}
    </div>
  );
}
