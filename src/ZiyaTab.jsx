import { useState, useEffect } from "react";
import BookSection from "./BookReader";
import ServerSettings from "./ServerSettings";

/* ─────────────────────────────────────────
   Ekran ölçüsü — telefon / planşet / masaüstü
───────────────────────────────────────── */
const useViewport = () => {
  const read = () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    return {
      w, h,
      compact: w < 720,                       // telefon
      native: !!window.Capacitor?.isNativePlatform?.() || w < 1000 || h < 680,
    };
  };
  const [vp, setVp] = useState(read);
  useEffect(() => {
    const onResize = () => setVp(read());
    window.addEventListener("resize", onResize);
    window.addEventListener("orientationchange", onResize);
    return () => {
      window.removeEventListener("resize", onResize);
      window.removeEventListener("orientationchange", onResize);
    };
  }, []);
  return vp;
};

/* ─────────────────────────────────────────
   Ziya Maskot
───────────────────────────────────────── */
const ZiyaSVG = ({ size = 56 }) => (
  <svg width={size} height={size} viewBox="0 0 120 120" fill="none">
    {[0, 45, 90, 135, 180, 225, 270, 315].map((a, i) => (
      <line
        key={i}
        x1={60 + 38 * Math.cos((a * Math.PI) / 180)}
        y1={60 + 38 * Math.sin((a * Math.PI) / 180)}
        x2={60 + 52 * Math.cos((a * Math.PI) / 180)}
        y2={60 + 52 * Math.sin((a * Math.PI) / 180)}
        stroke="#FFD93D"
        strokeWidth={i % 2 === 0 ? 4 : 2.5}
        strokeLinecap="round"
        style={{ animation: `ray ${1.3 + i * 0.2}s ease-in-out infinite alternate`, transformOrigin: "60px 60px" }}
      />
    ))}
    <circle cx="60" cy="60" r="32" fill="#FFD93D" />
    <circle cx="60" cy="60" r="29" fill="#FFE566" />
    <ellipse cx="41" cy="70" rx="6" ry="4" fill="#FFAA44" fillOpacity="0.4" />
    <ellipse cx="79" cy="70" rx="6" ry="4" fill="#FFAA44" fillOpacity="0.4" />
    <rect x="35" y="52" width="19" height="13" rx="6.5" fill="white" fillOpacity="0.9" stroke="#3D2C00" strokeWidth="2.3" />
    <rect x="66" y="52" width="19" height="13" rx="6.5" fill="white" fillOpacity="0.9" stroke="#3D2C00" strokeWidth="2.3" />
    <path d="M54 58.5 Q60 56 66 58.5" stroke="#3D2C00" strokeWidth="1.8" fill="none" strokeLinecap="round" />
    <circle cx="44.5" cy="58.5" r="3" fill="#3D2C00" />
    <circle cx="75.5" cy="58.5" r="3" fill="#3D2C00" />
    <circle cx="45.5" cy="57.3" r="1" fill="white" />
    <circle cx="76.5" cy="57.3" r="1" fill="white" />
    <path d="M47 70 Q60 79 73 70" stroke="#3D2C00" strokeWidth="2.5" fill="none" strokeLinecap="round" />
  </svg>
);

/* ─────────────────────────────────────────
   Dairəvi Progress
───────────────────────────────────────── */
const CircleProgress = ({ pct, color, size = 52, stroke = 6 }) => {
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (pct / 100) * circ;
  return (
    <svg width={size} height={size} style={{ transform: "rotate(-90deg)", flexShrink: 0 }}>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#E8F8F6" strokeWidth={stroke} />
      <circle
        cx={size / 2} cy={size / 2} r={r}
        fill="none" stroke={color} strokeWidth={stroke}
        strokeDasharray={circ} strokeDashoffset={offset}
        strokeLinecap="round"
        style={{ transition: "stroke-dashoffset 1s ease" }}
      />
    </svg>
  );
};

/* ─────────────────────────────────────────
   Dekorativ nöqtələr
───────────────────────────────────────── */
const Dots = () => (
  <>
    {[
      { t: "10%", l: "5%",   s: 10, op: 0.5,  d: "0s"    },
      { t: "15%", r: "7%",   s: 8,  op: 0.4,  d: "0.5s"  },
      { t: "72%", l: "3%",   s: 12, op: 0.3,  d: "1s"    },
      { t: "78%", r: "5%",   s: 9,  op: 0.45, d: "0.3s"  },
      { t: "42%", l: "1.5%", s: 6,  op: 0.3,  d: "1.5s"  },
      { t: "55%", r: "2%",   s: 7,  op: 0.35, d: "0.8s"  },
    ].map((d, i) => (
      <div key={i} style={{
        position: "absolute", top: d.t, left: d.l, right: d.r,
        width: d.s, height: d.s, borderRadius: "50%",
        background: "#FFD93D", opacity: d.op,
        animation: `floatDot 3s ${d.d} ease-in-out infinite alternate`,
        pointerEvents: "none",
      }} />
    ))}
  </>
);

/* ─────────────────────────────────────────
   Məlumatlar
───────────────────────────────────────── */
const NAV_ITEMS = [
  { id: "home",     icon: "🏠", label: "Ana Səhifə" },
  { id: "books",    icon: "📖", label: "Kitablar"   },
  { id: "lessons",  icon: "📋", label: "Dərslər"    },
  { id: "subjects", icon: "📚", label: "Fənlər"     },
  { id: "profile",  icon: "👤", label: "Profil"     },
  { id: "parent",   icon: "🔒", label: "Valideyn"   },
];

const SUBJECTS = [
  { id: 1, label: "Riyaziyyat", icon: "🔢", color: "#FFD93D", bg: "#FFFBE6" },
  { id: 2, label: "Əlifba",     icon: "🔤", color: "#4ECDC4", bg: "#E8FFFE" },
  { id: 3, label: "Nağıllar",   icon: "📖", color: "#A78BFA", bg: "#F3EEFF" },
  { id: 4, label: "Elm",        icon: "🔬", color: "#4FC3F7", bg: "#E8F7FF" },
  { id: 5, label: "Yarışma",    icon: "🏆", color: "#FF6B6B", bg: "#FFF0F0" },
  { id: 6, label: "Rəsm",       icon: "🎨", color: "#F97316", bg: "#FFF4EC" },
  { id: 7, label: "Musiqi",     icon: "🎵", color: "#22C55E", bg: "#EDFFF5" },
  { id: 8, label: "İdman",      icon: "⚽", color: "#EC4899", bg: "#FFF0F8" },
];

const LESSONS = [
  { id: 1, title: "Rəqəmlər 1-10",       sub: "3 dərs · 7 dəq",      pct: 78, locked: false },
  { id: 2, title: "Toplama əməliyyatı",   sub: "8 dərs · 1s 33dəq",   pct: 14, locked: false },
  { id: 3, title: "Hərflər A-Z",          sub: "6 dərs · 27 dəq",     pct: 0,  locked: true  },
  { id: 4, title: "Rənglər",              sub: "4 dərs · 40 dəq",     pct: 0,  locked: true  },
];

/* ─────────────────────────────────────────
   Ortaq stillər
───────────────────────────────────────── */
const F = { fredoka: "'Fredoka', cursive", nunito: "'Nunito', sans-serif" };
const C = { teal: "#4ECDC4", dark: "#2A7B9B", soft: "#8ECFC7", border: "#C8EEEB" };

/* ─────────────────────────────────────────
   Ana komponent
───────────────────────────────────────── */
export default function ZiyaTab() {
  const [screen, setScreen]   = useState("home");
  const [loaded, setLoaded]   = useState(false);
  const [showPin, setShowPin] = useState(false);
  const [pin, setPin]         = useState("");
  const [wrong, setWrong]     = useState(false);
  const [time, setTime]       = useState(new Date());
  const { compact, native }   = useViewport();
  const [booksKey, setBooksKey] = useState(0);

  useEffect(() => {
    const t1 = setTimeout(() => setLoaded(true), 80);
    const t2 = setInterval(() => setTime(new Date()), 1000);
    return () => { clearTimeout(t1); clearInterval(t2); };
  }, []);

  /* ── Nav handler ── */
  const goTo = (id) => {
    if (id === "parent") { setShowPin(true); return; }
    setScreen(id);
  };

  /* ── PIN handler ── */
  const handlePin = (d) => {
    if (d === "⌫") { setPin((p) => p.slice(0, -1)); return; }
    const np = pin + d;
    setPin(np);
    if (np.length === 4) {
      if (np === "1234") {
        setTimeout(() => { setShowPin(false); setPin(""); setScreen("parent"); }, 400);
      } else {
        setWrong(true);
        setTimeout(() => { setPin(""); setWrong(false); }, 700);
      }
    }
  };

  const timeStr = time.toLocaleTimeString("az", { hour: "2-digit", minute: "2-digit" });

  /* ── Hover helpers ── */
  const hoverUp   = (e) => { e.currentTarget.style.transform = "translateY(-6px) scale(1.04)"; };
  const hoverOut  = (e) => { e.currentTarget.style.transform = ""; };
  const hoverRight= (e) => { e.currentTarget.style.transform = "translateX(4px)"; };
  const hoverBig  = (e) => { e.currentTarget.style.transform = "translateY(-5px) scale(1.05)"; };
  const hoverScale= (e) => { e.currentTarget.style.transform = "scale(1.1)"; };
  const hoverNone = (e) => { e.currentTarget.style.transform = ""; };

  /* ════════════════════════════════════════
     EKRANLAR
  ════════════════════════════════════════ */

  /* ── Ana Səhifə ── */
  const HomeScreen = (
    <div style={{
      flex: 1, minHeight: 0, overflowY: "auto", WebkitOverflowScrolling: "touch",
      display: "flex", flexDirection: "column",
      padding: compact ? "8px 16px 0" : "8px 28px 0", gap: 12,
    }}>

      <div style={{ textAlign: "center" }}>
        <div style={{ fontFamily: F.fredoka, fontSize: compact ? 20 : 24, color: C.dark }}>Salam, Murad! 👋</div>
        <div style={{ fontFamily: F.nunito, fontSize: 13, fontWeight: 800, color: C.soft, marginTop: 2 }}>
          Bugün nə öyrənmək istəyirsən?
        </div>
      </div>

      {/* Kartlar */}
      <div style={{
        display: "grid", gap: compact ? 10 : 14, justifyContent: "center",
        gridTemplateColumns: compact ? "repeat(2,1fr)" : "repeat(4,minmax(0,180px))",
      }}>
        {[
          { label: "Başla",        sub: "İndi oyna",      icon: "⚡", color: "#FFD93D", bg: "#FFFBE6", action: "subjects" },
          { label: "Nağıllar",     sub: "Oxu və dinlə",   icon: "📖", color: "#4ECDC4", bg: "#E8FFFE", action: "books"    },
          { label: "Valideyn",     sub: "Tərəqqini izlə", icon: "👨‍👩‍👧", color: "#A78BFA", bg: "#F3EEFF", action: "parent"   },
          { label: "Bütün Fənlər", sub: "Fənni seç",      icon: "📚", color: "#4FC3F7", bg: "#E8F7FF", action: "subjects" },
        ].map((c, i) => (
          <div key={i} onClick={() => goTo(c.action)}
            onMouseEnter={hoverUp} onMouseLeave={hoverOut}
            style={{
              background: c.bg,
              border: `2px solid ${c.color}44`, borderRadius: 24,
              padding: compact ? "14px 10px" : "18px 12px",
              display: "flex", flexDirection: "column", alignItems: "center", gap: compact ? 7 : 10,
              cursor: "pointer", boxShadow: `0 6px 24px ${c.color}22`,
              animation: loaded ? `fadeUp .4s ${0.08 * i}s ease both` : "none",
              transition: "transform .2s cubic-bezier(.34,1.56,.64,1)",
            }}
          >
            <div style={{
              width: compact ? 48 : 60, height: compact ? 48 : 60, borderRadius: "50%",
              background: `${c.color}22`, border: `2px solid ${c.color}44`,
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: compact ? 22 : 28,
            }}>{c.icon}</div>
            <div style={{ fontFamily: F.fredoka, fontSize: compact ? 14 : 16, color: C.dark, textAlign: "center" }}>{c.label}</div>
            <div style={{ fontFamily: F.nunito, fontSize: 11, fontWeight: 800, color: "#AAA" }}>{c.sub}</div>
          </div>
        ))}
      </div>

      {/* Gündəlik progress */}
      <div style={{
        background: "rgba(255,255,255,.85)", borderRadius: 20,
        padding: compact ? "10px 14px" : "12px 20px", flexShrink: 0,
        display: "flex", alignItems: "center", gap: compact ? 8 : 12, flexWrap: "wrap",
        border: `1.5px solid ${C.border}`, boxShadow: "0 4px 16px rgba(78,205,196,.1)",
        animation: loaded ? "fadeUp .4s .32s ease both" : "none",
      }}>
        <div style={{ fontFamily: F.nunito, fontSize: 11, fontWeight: 900, color: C.soft, whiteSpace: "nowrap" }}>BUGÜNKÜ HƏDƏFİN</div>
        <div style={{ flex: 1, height: 10, background: "#E8F8F6", borderRadius: 6, overflow: "hidden" }}>
          <div style={{ width: "40%", height: "100%", background: "linear-gradient(90deg,#4ECDC4,#44A08D)", borderRadius: 6 }} />
        </div>
        <div style={{ fontFamily: F.fredoka, fontSize: 16, color: C.teal }}>2/5</div>
        <div style={{ display: "flex", gap: 3 }}>
          {[1,2,3,4,5].map((i) => <span key={i} style={{ fontSize: 14 }}>{i <= 2 ? "⭐" : "☆"}</span>)}
        </div>
      </div>
    </div>
  );

  /* ── Dərslər ── */
  const LessonsScreen = (
    <div style={{
      flex: 1, minHeight: 0, overflowY: "auto", WebkitOverflowScrolling: "touch",
      padding: compact ? "6px 16px 0" : "6px 28px 0",
      display: "flex", flexDirection: "column", gap: 10,
    }}>
      <div style={{ textAlign: "center", fontFamily: F.fredoka, fontSize: compact ? 18 : 20, color: C.dark }}>Növbəti Dərslər 📋</div>
      {LESSONS.map((l, i) => (
        <div key={l.id}
          onMouseEnter={!l.locked ? hoverRight : undefined}
          onMouseLeave={!l.locked ? hoverNone  : undefined}
          style={{
            background: "rgba(255,255,255,.85)", borderRadius: 18, padding: "12px 16px",
            display: "flex", alignItems: "center", gap: 12,
            border: `1.5px solid ${C.border}`, boxShadow: "0 3px 12px rgba(78,205,196,.08)",
            cursor: l.locked ? "default" : "pointer", opacity: l.locked ? 0.5 : 1,
            animation: loaded ? `fadeUp .4s ${i * 0.08}s ease both` : "none",
            transition: "transform .2s",
          }}
        >
          <div style={{ position: "relative" }}>
            <CircleProgress pct={l.pct} color={C.teal} size={44} stroke={5} />
            <div style={{
              position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center",
              fontFamily: F.nunito, fontSize: 10, fontWeight: 900, color: C.teal,
            }}>{l.pct}%</div>
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: F.fredoka, fontSize: 15, color: l.locked ? "#BBB" : C.dark }}>{l.title}</div>
            <div style={{ fontFamily: F.nunito, fontSize: 11, fontWeight: 800, color: "#AAA" }}>{l.sub}</div>
          </div>
          <span style={{ fontSize: 18 }}>{l.locked ? "🔒" : "▶"}</span>
        </div>
      ))}
    </div>
  );

  /* ── Fənlər ── */
  const SubjectsScreen = (
    <div style={{
      flex: 1, minHeight: 0, overflowY: "auto", WebkitOverflowScrolling: "touch",
      padding: compact ? "6px 16px 0" : "6px 28px 0",
      display: "flex", flexDirection: "column", gap: 10,
    }}>
      <div style={{ textAlign: "center", fontFamily: F.fredoka, fontSize: compact ? 18 : 20, color: C.dark }}>Bütün Fənlər 📚</div>
      <div style={{ display: "grid", gridTemplateColumns: compact ? "repeat(3,1fr)" : "repeat(4,1fr)", gap: compact ? 10 : 12 }}>
        {SUBJECTS.map((s, i) => (
          <div key={s.id}
            onMouseEnter={hoverBig} onMouseLeave={hoverNone}
            style={{
              background: s.bg, borderRadius: 20, padding: "14px 10px",
              display: "flex", flexDirection: "column", alignItems: "center", gap: 8,
              border: `2px solid ${s.color}33`, cursor: "pointer",
              boxShadow: `0 4px 16px ${s.color}18`,
              animation: loaded ? `fadeUp .4s ${i * 0.05}s ease both` : "none",
              transition: "transform .2s cubic-bezier(.34,1.56,.64,1)",
            }}
          >
            <div style={{
              width: 50, height: 50, borderRadius: "50%",
              background: `${s.color}22`, border: `2px solid ${s.color}44`,
              display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24,
            }}>{s.icon}</div>
            <div style={{ fontFamily: F.fredoka, fontSize: 13, color: C.dark, textAlign: "center" }}>{s.label}</div>
          </div>
        ))}
      </div>
    </div>
  );

  /* ── Profil ── */
  const ProfileScreen = (
    <div style={{
      flex: 1, minHeight: 0, overflowY: "auto", WebkitOverflowScrolling: "touch",
      padding: compact ? "6px 16px 0" : "6px 28px 0",
      display: "flex", flexDirection: "column", gap: 12,
    }}>
      <div style={{ textAlign: "center", fontFamily: F.fredoka, fontSize: compact ? 18 : 20, color: C.dark }}>Tərəqqi 📊</div>
      <div style={{
        display: "flex", gap: compact ? 12 : 20, alignItems: "flex-start",
        flexDirection: compact ? "column" : "row",
      }}>
        {/* Avatar */}
        <div style={{
          display: "flex", gap: 8,
          flexDirection: compact ? "row" : "column",
          alignItems: "center", justifyContent: "center",
          minWidth: compact ? 0 : 110, width: compact ? "100%" : "auto",
          flexWrap: "wrap",
        }}>
          <div style={{
            width: 86, height: 86, borderRadius: "50%",
            background: "linear-gradient(135deg,#4ECDC4,#44A08D)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 44, boxShadow: "0 6px 24px rgba(78,205,196,.35)", border: "3px solid white",
          }}>👦</div>
          <div style={{ fontFamily: F.fredoka, fontSize: 18, color: C.dark }}>Murad</div>
          <div style={{ fontFamily: F.nunito, fontSize: 11, fontWeight: 900, color: C.soft }}>Səviyyə 1</div>
          <div style={{ display: "flex", gap: 2 }}>
            {[1,2,3,4,5].map((i) => <span key={i} style={{ fontSize: 13 }}>{i <= 3 ? "⭐" : "☆"}</span>)}
          </div>
          <div style={{ fontFamily: F.nunito, fontSize: 11, fontWeight: 800, color: "#AAA" }}>🕐 12s 34dəq</div>
        </div>

        {/* Statistika */}
        <div style={{
          flex: 1, width: compact ? "100%" : "auto",
          display: "grid", gridTemplateColumns: "1fr 1fr", gap: compact ? 10 : 12,
        }}>
          {[
            { label: "Tamamlandı",  val: "7/10", pct: 70, color: C.teal     },
            { label: "Davam edir",  val: "2/10", pct: 20, color: "#FFD93D"  },
            { label: "Buraxıldı",   val: "1/10", pct: 10, color: "#FF6B6B"  },
            { label: "Mükafat Xalı",val: "85",   pct: null, color: "#F97316", icon: "⭐" },
          ].map((s, i) => (
            <div key={i} style={{
              background: "rgba(255,255,255,.85)", borderRadius: 18, padding: "12px 14px",
              display: "flex", alignItems: "center", gap: 10,
              border: `1.5px solid ${C.border}`, boxShadow: "0 3px 12px rgba(78,205,196,.08)",
              animation: loaded ? `fadeUp .4s ${i * 0.08}s ease both` : "none",
            }}>
              {s.pct !== null ? (
                <div style={{ position: "relative" }}>
                  <CircleProgress pct={s.pct} color={s.color} size={50} stroke={6} />
                  <div style={{
                    position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center",
                    fontFamily: F.nunito, fontSize: 10, fontWeight: 900, color: s.color,
                  }}>{s.pct}%</div>
                </div>
              ) : (
                <div style={{
                  width: 50, height: 50, borderRadius: "50%", background: `${s.color}22`,
                  display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22,
                }}>{s.icon}</div>
              )}
              <div>
                <div style={{ fontFamily: F.fredoka, fontSize: 20, color: C.dark }}>{s.val}</div>
                <div style={{ fontFamily: F.nunito, fontSize: 11, fontWeight: 800, color: "#AAA" }}>{s.label}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const BooksScreen = <BookSection compact={compact} reloadKey={booksKey} />;

  const ParentScreen = (
    <ServerSettings compact={compact} onSaved={() => setBooksKey((k) => k + 1)} />
  );

  const SCREENS = {
    home: HomeScreen, books: BooksScreen, lessons: LessonsScreen,
    subjects: SubjectsScreen, profile: ProfileScreen, parent: ParentScreen,
  };

  /* ════════════════════════════════════════
     RENDER
  ════════════════════════════════════════ */
  return (
    <div style={{
      width: "100%", height: "100%",
      display: "flex", alignItems: "center", justifyContent: "center",
      background: native ? "transparent" : "#5DD6D6",
    }}>
      {/* Tablet çərçivəsi — yalnız masaüstü brauzerdə göstərilir */}
      <div style={{
        width: native ? "100%" : "min(960px,96vw)",
        height: native ? "100%" : "min(620px,96vh)",
        borderRadius: native ? 0 : 36,
        background: native ? "transparent" : "#0D0D0D",
        boxShadow: native ? "none" : "0 0 0 2px #1a1a1a, 0 40px 100px rgba(0,0,0,.6)",
        padding: native ? 0 : 10, position: "relative",
      }}>
        {/* Kamera nöqtəsi */}
        {!native && (
          <div style={{
            position: "absolute", top: 14, left: "50%", transform: "translateX(-50%)",
            width: 7, height: 7, borderRadius: "50%", background: "#1a1a1a", zIndex: 10,
          }} />
        )}

        {/* Ekran */}
        <div style={{
          width: "100%", height: "100%", borderRadius: native ? 0 : 28,
          background: "linear-gradient(160deg,#E8FFFE 0%,#F0FFFE 40%,#FFF9F0 100%)",
          overflow: "hidden", position: "relative",
          display: "flex", flexDirection: "column",
        }}>
          <Dots />

          {/* Dekorativ əyri xəttlər */}
          {[
            { style: { bottom: "15%", left: "1%" } },
            { style: { top: "20%", right: "1%", transform: "scaleX(-1)" } },
          ].map((d, i) => (
            <svg key={i} style={{ position: "absolute", opacity: 0.2, pointerEvents: "none", ...d.style }} width="60" height="60" viewBox="0 0 60 60" fill="none">
              <path d="M10 50 Q20 10 30 30 Q40 50 50 10" stroke="#4ECDC4" strokeWidth="3" fill="none" strokeLinecap="round" />
            </svg>
          ))}

          {/* ── TOP BAR ── */}
          <div style={{
            display: "flex", alignItems: "center", justifyContent: "space-between",
            flexShrink: 0, position: "relative", zIndex: 5,
            padding: compact ? "10px 16px 8px" : "14px 24px 10px",
            paddingTop: native ? "calc(env(safe-area-inset-top, 0px) + 10px)" : undefined,
            opacity: loaded ? 1 : 0, animation: loaded ? "fadeUp .4s ease forwards" : "none",
          }}>
            {/* Logo */}
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <div style={{ animation: "bob 3s ease-in-out infinite" }}><ZiyaSVG size={compact ? 36 : 48} /></div>
              <div>
                <div style={{ fontFamily: F.fredoka, fontSize: compact ? 18 : 22, color: C.dark, lineHeight: 1 }}>ZiyaTab</div>
                <div style={{ fontFamily: F.nunito, fontSize: 9, fontWeight: 900, color: C.soft, letterSpacing: 1 }}>UŞAQ PLATFORMASI</div>
              </div>
            </div>

            {/* Ekran keçid chipləri — kiçik ekranda alt naviqasiya kifayətdir */}
            <div style={{ display: compact ? "none" : "flex", gap: 6 }}>
              {[
                { id: "home",     label: "Ana Səhifə" },
                { id: "books",    label: "Kitablar"   },
                { id: "lessons",  label: "Dərslər"    },
                { id: "subjects", label: "Fənlər"     },
                { id: "profile",  label: "Profil"     },
              ].map((s) => (
                <div key={s.id} onClick={() => setScreen(s.id)} style={{
                  padding: "6px 14px", borderRadius: 50, cursor: "pointer",
                  background: screen === s.id ? C.teal : "rgba(255,255,255,.7)",
                  color: screen === s.id ? "white" : C.soft,
                  fontFamily: F.nunito, fontSize: 11, fontWeight: 900,
                  border: `1.5px solid ${screen === s.id ? C.teal : C.border}`,
                  boxShadow: screen === s.id ? "0 4px 14px rgba(78,205,196,.35)" : "none",
                  transition: "all .2s",
                }}>{s.label}</div>
              ))}
            </div>

            {/* Saat + Zəng */}
            <div style={{ display: "flex", alignItems: "center", gap: compact ? 6 : 10 }}>
              <div style={{ fontFamily: F.fredoka, fontSize: compact ? 16 : 20, color: C.teal }}>{timeStr}</div>
              <div
                onMouseEnter={hoverScale} onMouseLeave={hoverNone}
                style={{
                  width: compact ? 32 : 38, height: compact ? 32 : 38, borderRadius: "50%",
                  background: "rgba(255,255,255,.8)", border: `1.5px solid ${C.border}`,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 18, cursor: "pointer", transition: "transform .2s",
                }}
              >🔔</div>
            </div>
          </div>

          {/* Ayırıcı */}
          <div style={{
            height: 1.5, flexShrink: 0,
            background: "linear-gradient(90deg,transparent,#C8EEEB,transparent)",
            margin: compact ? "0 16px 6px" : "0 24px 6px",
          }} />

          {/* ── MƏZMUN ── */}
          <div style={{ flex: 1, minHeight: 0, display: "flex", flexDirection: "column", overflow: "hidden" }}>
            {SCREENS[screen] || HomeScreen}
          </div>

          {/* ── ALT NAVİQASİYA ── */}
          <div style={{
            display: "flex", justifyContent: "center", flexShrink: 0,
            padding: compact ? "6px 8px 8px" : "8px 0 14px",
            paddingBottom: native ? "calc(env(safe-area-inset-bottom, 0px) + 10px)" : undefined,
            position: "relative", zIndex: 5,
            opacity: loaded ? 1 : 0, animation: loaded ? "fadeUp .4s .35s ease forwards" : "none",
          }}>
            <div style={{
              display: "flex", alignItems: "center", gap: compact ? 0 : 4,
              background: "rgba(255,255,255,.88)", backdropFilter: "blur(16px)",
              borderRadius: 50, padding: compact ? "6px 6px" : "8px 14px",
              border: `1.5px solid ${C.border}`, boxShadow: "0 6px 24px rgba(78,205,196,.18)",
              maxWidth: "100%", overflowX: "auto",
            }}>
              {NAV_ITEMS.map((item) => (
                <div key={item.id} onClick={() => goTo(item.id)}
                  onMouseEnter={(e) => screen !== item.id && (e.currentTarget.style.background = "rgba(78,205,196,.1)")}
                  onMouseLeave={(e) => screen !== item.id && (e.currentTarget.style.background = "transparent")}
                  style={{
                    display: "flex", flexDirection: "column", alignItems: "center", gap: 2,
                    padding: compact ? "6px 9px" : "7px 14px", borderRadius: 50, flexShrink: 0,
                    background: screen === item.id ? C.teal : "transparent",
                    boxShadow: screen === item.id ? "0 4px 14px rgba(78,205,196,.4)" : "none",
                    cursor: "pointer", transition: "all .2s",
                  }}
                >
                  <span style={{ fontSize: compact ? 16 : 18 }}>{item.icon}</span>
                  <span style={{
                    fontFamily: F.nunito, fontSize: compact ? 8 : 9, fontWeight: 900,
                    color: screen === item.id ? "white" : C.soft, whiteSpace: "nowrap",
                  }}>{item.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* ── PIN OVERLAY ── */}
          {showPin && (
            <div style={{
              position: "absolute", inset: 0, zIndex: 100,
              background: "rgba(232,255,254,.97)", backdropFilter: "blur(20px)",
              display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
              gap: compact ? 14 : 20, padding: 16, overflowY: "auto",
              animation: "popIn .3s cubic-bezier(.34,1.56,.64,1)",
            }}>
              <div style={{ animation: "bob 3s infinite" }}><ZiyaSVG size={compact ? 54 : 72} /></div>
              <div style={{ fontFamily: F.fredoka, fontSize: compact ? 20 : 24, color: C.dark }}>Valideyn PİN-i</div>

              <div style={{ display: "flex", gap: 14, animation: wrong ? "shake .5s ease" : "none" }}>
                {[0,1,2,3].map((i) => (
                  <div key={i} style={{
                    width: 18, height: 18, borderRadius: "50%",
                    background: wrong ? "#FF6B6B" : pin.length > i ? C.teal : "transparent",
                    border: `3px solid ${wrong ? "#FF6B6B" : pin.length > i ? C.teal : C.border}`,
                    boxShadow: pin.length > i && !wrong ? "0 0 12px rgba(78,205,196,.6)" : "none",
                    transition: "all .2s",
                  }} />
                ))}
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 10 }}>
                {[1,2,3,4,5,6,7,8,9,null,0,"⌫"].map((d, i) => (
                  <div key={i} onClick={() => d !== null && handlePin(String(d))}
                    onMouseEnter={(e) => d !== null && (e.currentTarget.style.transform = "scale(1.1)")}
                    onMouseLeave={(e) => (e.currentTarget.style.transform = "")}
                    style={{
                      width: compact ? 58 : 68, height: compact ? 58 : 68, borderRadius: 20,
                      background: d === null ? "transparent" : "rgba(255,255,255,.9)",
                      border: d === null ? "none" : `1.5px solid ${C.border}`,
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontFamily: F.fredoka, fontSize: d === "⌫" ? 22 : (compact ? 24 : 28), color: C.dark,
                      cursor: d !== null ? "pointer" : "default",
                      boxShadow: d !== null ? "0 3px 12px rgba(78,205,196,.12)" : "none",
                      transition: "transform .15s",
                    }}
                  >{d}</div>
                ))}
              </div>

              <div
                onClick={() => { setShowPin(false); setPin(""); setWrong(false); }}
                onMouseEnter={(e) => (e.currentTarget.style.color = "#FF6B6B")}
                onMouseLeave={(e) => (e.currentTarget.style.color = "#AAA")}
                style={{ fontFamily: F.nunito, fontSize: 14, fontWeight: 900, color: "#AAA", padding: "8px 24px", borderRadius: 50, cursor: "pointer", transition: "color .2s" }}
              >✕ Ləğv et</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}