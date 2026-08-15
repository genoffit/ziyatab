import { useState } from "react";
import { getApiUrl, setApiUrl, validateApiUrl, loadBooks } from "./api";

const F = { fredoka: "'Fredoka', cursive", nunito: "'Nunito', sans-serif" };
const C = { teal: "#4ECDC4", dark: "#2A7B9B", soft: "#8ECFC7", border: "#C8EEEB" };

/**
 * Valideyn bölməsi — kitab serverinin ünvanı burada təyin edilir.
 * Ünvan boş qalarsa tətbiq öz içindəki kitabları göstərir.
 */
export default function ServerSettings({ compact, onSaved }) {
  const [url, setUrl] = useState(getApiUrl);
  const [state, setState] = useState({ kind: "idle", text: "" });

  const test = async (save) => {
    const problem = validateApiUrl(url);
    if (problem) {
      setState({ kind: "err", text: problem });
      return;
    }

    setState({ kind: "busy", text: "Serverə qoşulur…" });

    const previous = getApiUrl();
    setApiUrl(url);
    const res = await loadBooks();

    if (res.source === "server") {
      if (save) {
        setState({ kind: "ok", text: `Qoşuldu — ${res.books.length} kitab tapıldı və yadda saxlanıldı.` });
        onSaved?.();
      } else {
        setApiUrl(previous);
        setState({ kind: "ok", text: `Qoşulma uğurlu — ${res.books.length} kitab tapıldı. Yadda saxlamaq üçün «Yadda saxla» düyməsinə toxunun.` });
      }
    } else {
      setApiUrl(previous);
      setState({
        kind: "err",
        text: res.error
          ? `${res.error} Ünvanı və internet bağlantısını yoxlayın.`
          : "Serverdən kitab alınmadı.",
      });
    }
  };

  const clear = () => {
    setApiUrl("");
    setUrl("");
    setState({ kind: "ok", text: "Server ünvanı silindi — tətbiqdəki kitablar göstərilir." });
    onSaved?.();
  };

  const box = {
    width: "100%", font: "inherit", padding: "12px 14px",
    fontFamily: F.nunito, fontSize: compact ? 13 : 14, fontWeight: 700,
    color: C.dark, background: "rgba(255,255,255,.9)",
    border: `1.5px solid ${C.border}`, borderRadius: 14,
  };

  const btn = (bg, color = "#fff") => ({
    font: "inherit", cursor: "pointer", border: "none", borderRadius: 50,
    padding: compact ? "10px 18px" : "11px 22px",
    fontFamily: F.nunito, fontSize: compact ? 12 : 13, fontWeight: 900,
    background: bg, color,
  });

  const msgColor = { ok: "#1E7A46", err: "#C0392B", busy: C.dark, idle: C.soft }[state.kind];
  const msgBg = { ok: "#EDFFF5", err: "#FFF0F0", busy: "#EFFAFA", idle: "transparent" }[state.kind];
  const msgBorder = { ok: "#A9E9C4", err: "#FFC9C9", busy: C.border, idle: "transparent" }[state.kind];

  return (
    <div style={{
      flex: 1, minHeight: 0, overflowY: "auto", WebkitOverflowScrolling: "touch",
      padding: compact ? "6px 16px 0" : "6px 28px 0",
      display: "flex", flexDirection: "column", gap: 12,
    }}>
      <div style={{ textAlign: "center", fontFamily: F.fredoka, fontSize: compact ? 18 : 20, color: C.dark }}>
        Server ayarları 🔧
      </div>

      <div style={{
        width: "100%", maxWidth: 620, margin: "0 auto",
        background: "rgba(255,255,255,.85)", borderRadius: 20,
        padding: compact ? "16px 16px" : "20px 22px",
        border: `1.5px solid ${C.border}`, boxShadow: "0 4px 16px rgba(78,205,196,.1)",
        display: "flex", flexDirection: "column", gap: 12,
      }}>
        <div style={{ fontFamily: F.nunito, fontSize: 12, fontWeight: 800, color: "#8A9AA3", lineHeight: 1.6 }}>
          Kitablar admin paneldən idarə olunur. Aşağıya panelin verdiyi API ünvanını yazın —
          tətbiq kitabları oradan çəkəcək və cihazda saxlayacaq ki, internet olmayanda da oxumaq mümkün olsun.
        </div>

        <div>
          <div style={{
            fontFamily: F.nunito, fontSize: 10, fontWeight: 900, color: C.soft,
            letterSpacing: 1, marginBottom: 6,
          }}>API ÜNVANI</div>
          <input
            type="url"
            inputMode="url"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            value={url}
            onChange={(e) => { setUrl(e.target.value); setState({ kind: "idle", text: "" }); }}
            placeholder="https://domen.com/ziyatab/api/books.php"
            style={box}
          />
        </div>

        {state.text && (
          <div style={{
            borderRadius: 14, padding: "10px 14px",
            background: msgBg, border: `1.5px solid ${msgBorder}`,
            fontFamily: F.nunito, fontSize: 12, fontWeight: 800,
            color: msgColor, lineHeight: 1.5,
          }}>{state.text}</div>
        )}

        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button
            onClick={() => test(true)}
            disabled={state.kind === "busy"}
            style={{ ...btn(C.teal), opacity: state.kind === "busy" ? 0.6 : 1 }}
          >Yadda saxla</button>
          <button
            onClick={() => test(false)}
            disabled={state.kind === "busy"}
            style={{ ...btn("rgba(255,255,255,.9)", C.dark), border: `1.5px solid ${C.border}`, opacity: state.kind === "busy" ? 0.6 : 1 }}
          >Yoxla</button>
          <button
            onClick={clear}
            style={btn("rgba(255,255,255,.9)", "#C0392B")}
          >Sil</button>
        </div>
      </div>

      <div style={{
        width: "100%", maxWidth: 620, margin: "0 auto 12px",
        fontFamily: F.nunito, fontSize: 11, fontWeight: 700, color: "#9BB0BA", lineHeight: 1.7,
      }}>
        <strong style={{ color: C.dark }}>Qeyd:</strong> Android yalnız <code>https://</code> ünvanlarına
        icazə verir. Hostinger hPanel-də pulsuz SSL sertifikatını aktivləşdirməyi unutmayın.
      </div>
    </div>
  );
}
