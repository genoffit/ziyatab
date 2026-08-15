import { useMemo, useState } from "react";
import { T, store } from "../theme";
import { getApiUrl, setApiUrl, validateApiUrl, loadBooks } from "../api";

const NAME_KEY = "oxu.name";

/* ── Statistika kartı ── */
function StatCard({ value, label }) {
  return (
    <div style={{
      flex: 1, background: T.surface, borderRadius: T.r.md,
      padding: "15px 10px", textAlign: "center", boxShadow: T.shadow.card,
    }}>
      <div style={{ fontSize: 20, fontWeight: 700, color: T.ink }}>{value}</div>
      <div style={{ fontSize: 10.5, fontWeight: 500, color: T.muted, marginTop: 3 }}>{label}</div>
    </div>
  );
}

export default function Profile({ books, progress, savedIds, onServerChange }) {
  const [name, setName] = useState(() => store.get(NAME_KEY, ""));
  const [url, setUrl] = useState(getApiUrl);
  const [state, setState] = useState({ kind: "idle", text: "" });

  const stats = useMemo(() => {
    const started = Object.values(progress).filter((p) => p.page > 0).length;
    const finished = books.filter((b) => (progress[b.id]?.page || 0) >= b.pages.length - 1 && (progress[b.id]?.page || 0) > 0).length;
    const pages = Object.entries(progress).reduce((sum, [id, p]) => {
      const book = books.find((b) => b.id === id);
      return book ? sum + Math.min(p.page + 1, book.pages.length) : sum;
    }, 0);
    return { started, finished, pages, saved: savedIds.length };
  }, [books, progress, savedIds]);

  const saveName = (v) => {
    setName(v);
    store.set(NAME_KEY, v);
  };

  const connect = async (persist) => {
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
      if (persist) {
        setState({ kind: "ok", text: `Qoşuldu — ${res.books.length} kitab tapıldı.` });
        onServerChange();
      } else {
        setApiUrl(previous);
        setState({ kind: "ok", text: `Bağlantı işləyir — ${res.books.length} kitab tapıldı. Yadda saxlaya bilərsiniz.` });
      }
    } else {
      setApiUrl(previous);
      setState({ kind: "err", text: res.error || "Serverdən kitab alınmadı." });
    }
  };

  const clear = () => {
    setApiUrl("");
    setUrl("");
    setState({ kind: "ok", text: "Server ünvanı silindi — cihazdakı kitablar göstərilir." });
    onServerChange();
  };

  const field = {
    width: "100%", font: "inherit", fontSize: 13.5, color: T.ink,
    background: T.field, border: "none", outline: "none",
    borderRadius: T.r.sm, padding: "13px 14px",
  };

  const btn = (bg, color) => ({
    font: "inherit", cursor: "pointer", border: "none",
    borderRadius: T.r.sm, padding: "12px 20px",
    fontSize: 13, fontWeight: 600, background: bg, color,
  });

  const msgStyle = {
    ok:   { bg: "#EAF9F0", border: "#B9E7CC", color: "#106B3D" },
    err:  { bg: "#FDEEEE", border: "#F5C6C6", color: "#B4262A" },
    busy: { bg: T.field, border: T.hairline, color: T.muted },
    idle: null,
  }[state.kind];

  return (
    <div style={{ padding: "8px 20px 0", display: "flex", flexDirection: "column", gap: 18 }}>
      <h1 style={{ fontSize: 19, fontWeight: 700, color: T.ink }}>Profil</h1>

      {/* Ad */}
      <div style={{
        background: T.surface, borderRadius: T.r.lg, padding: 16,
        boxShadow: T.shadow.card, display: "flex", alignItems: "center", gap: 14,
      }}>
        <div style={{
          width: 54, height: 54, borderRadius: "50%", flexShrink: 0,
          background: T.ink, color: "#fff",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 20, fontWeight: 700,
        }}>{(name.trim()[0] || "O").toLocaleUpperCase("az")}</div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 10.5, fontWeight: 600, color: T.muted, marginBottom: 5 }}>ADINIZ</div>
          <input
            value={name}
            onChange={(e) => saveName(e.target.value)}
            placeholder="Adınızı yazın"
            style={field}
          />
        </div>
      </div>

      {/* Statistika */}
      <div style={{ display: "flex", gap: 10 }}>
        <StatCard value={stats.started} label="Başlanmış" />
        <StatCard value={stats.finished} label="Bitmiş" />
        <StatCard value={stats.pages} label="Səhifə" />
        <StatCard value={stats.saved} label="Seçilmiş" />
      </div>

      {/* Server */}
      <div style={{
        background: T.surface, borderRadius: T.r.lg, padding: 16,
        boxShadow: T.shadow.card, display: "flex", flexDirection: "column", gap: 12,
      }}>
        <div>
          <div style={{ fontSize: 14.5, fontWeight: 700, color: T.ink }}>Kitab serveri</div>
          <div style={{ fontSize: 11.5, lineHeight: 1.65, color: T.muted, marginTop: 5 }}>
            Admin panelin verdiyi API ünvanını yazın. Kitablar oradan çəkilir və
            cihazda saxlanılır — internet olmayanda da oxumaq mümkündür.
          </div>
        </div>

        <input
          type="url"
          inputMode="url"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          value={url}
          onChange={(e) => { setUrl(e.target.value); setState({ kind: "idle", text: "" }); }}
          placeholder="https://domen.com/ziyatab/api/books.php"
          style={field}
        />

        {msgStyle && state.text && (
          <div style={{
            background: msgStyle.bg, border: `1px solid ${msgStyle.border}`,
            borderRadius: T.r.sm, padding: "10px 13px",
            fontSize: 12, fontWeight: 600, lineHeight: 1.55, color: msgStyle.color,
          }}>{state.text}</div>
        )}

        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button onClick={() => connect(true)} disabled={state.kind === "busy"}
            style={{ ...btn(T.ink, "#fff"), opacity: state.kind === "busy" ? 0.6 : 1 }}>
            Yadda saxla
          </button>
          <button onClick={() => connect(false)} disabled={state.kind === "busy"}
            style={{ ...btn(T.field, T.ink), opacity: state.kind === "busy" ? 0.6 : 1 }}>
            Yoxla
          </button>
          <button onClick={clear} style={btn(T.field, T.danger)}>Sil</button>
        </div>

        <div style={{ fontSize: 11, lineHeight: 1.6, color: T.muted }}>
          Android yalnız <strong>https://</strong> ünvanlarına icazə verir.
          Hostinger hPanel-də pulsuz SSL sertifikatını aktivləşdirin.
        </div>
      </div>
    </div>
  );
}
