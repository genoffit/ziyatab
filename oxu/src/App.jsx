import { useState, useEffect, useCallback } from "react";
import { T, store } from "./theme";
import { loadBooks } from "./api";
import { Home as HomeIcon, Compass, Bookmark, User } from "./components/Icons";

import Home from "./screens/Home";
import BookDetail from "./screens/BookDetail";
import Reader from "./screens/Reader";
import Explore from "./screens/Explore";
import Library from "./screens/Library";
import Profile from "./screens/Profile";

const PROGRESS_KEY = "oxu.progress";
const SAVED_KEY = "oxu.saved";

const TABS = [
  { id: "home", icon: HomeIcon, label: "Ana səhifə" },
  { id: "explore", icon: Compass, label: "Kəşf et" },
  { id: "library", icon: Bookmark, label: "Kitabxana" },
  { id: "profile", icon: User, label: "Profil" },
];

/* ── Alt naviqasiya ── */
function TabBar({ tab, onChange }) {
  return (
    <nav style={{
      display: "flex", alignItems: "center", justifyContent: "space-around",
      background: T.surface, flexShrink: 0,
      padding: "10px 8px",
      paddingBottom: "calc(env(safe-area-inset-bottom, 0px) + 10px)",
      borderTop: `1px solid ${T.hairline}`,
    }}>
      {TABS.map((t) => {
        const Icon = t.icon;
        const active = tab === t.id;
        return (
          <button
            key={t.id}
            onClick={() => onChange(t.id)}
            aria-label={t.label}
            style={{
              border: "none", background: "none", cursor: "pointer",
              display: "flex", flexDirection: "column", alignItems: "center", gap: 4,
              padding: "6px 14px", color: active ? T.ink : T.faint,
              transition: "color .15s",
            }}
          >
            <Icon filled={active} />
            <span style={{
              fontSize: 9.5, fontWeight: active ? 700 : 500,
              color: active ? T.ink : T.muted,
            }}>{t.label}</span>
          </button>
        );
      })}
    </nav>
  );
}

export default function App() {
  const [tab, setTab] = useState("home");
  const [detailId, setDetailId] = useState(null);
  const [readerId, setReaderId] = useState(null);

  const [reloadKey, setReloadKey] = useState(0);
  const [data, setData] = useState({ books: [], source: "bundled", error: null, key: null });

  const [progress, setProgress] = useState(() => store.get(PROGRESS_KEY, {}));
  const [savedIds, setSavedIds] = useState(() => store.get(SAVED_KEY, []));

  /* Kitabxananı yüklə */
  const requestKey = String(reloadKey);
  useEffect(() => {
    let cancelled = false;
    loadBooks().then((res) => {
      if (!cancelled) setData({ ...res, key: requestKey });
    });
    return () => { cancelled = true; };
  }, [requestKey]);

  const books = data.books;
  const status = { loading: data.key !== requestKey, source: data.source, error: data.error };

  const saveProgress = useCallback((bookId, page) => {
    setProgress((prev) => {
      if (prev[bookId]?.page === page) return prev;
      const next = { ...prev, [bookId]: { page, at: Date.now() } };
      store.set(PROGRESS_KEY, next);
      return next;
    });
  }, []);

  const toggleSave = useCallback((bookId) => {
    setSavedIds((prev) => {
      const next = prev.includes(bookId) ? prev.filter((i) => i !== bookId) : [...prev, bookId];
      store.set(SAVED_KEY, next);
      return next;
    });
  }, []);

  const detailBook = detailId ? books.find((b) => b.id === detailId) : null;
  const readerBook = readerId ? books.find((b) => b.id === readerId) : null;

  const openDetail = (id) => setDetailId(id);
  const openReader = (id) => { setReaderId(id); setDetailId(null); };

  const SCREENS = {
    home: (
      <Home
        books={books}
        progress={progress}
        status={status}
        onOpen={openDetail}
        onRefresh={() => setReloadKey((k) => k + 1)}
        onSeeAll={() => setTab("explore")}
      />
    ),
    explore: (
      <Explore books={books} onOpen={openDetail} />
    ),
    library: (
      <Library books={books} progress={progress} savedIds={savedIds} onOpen={openDetail} />
    ),
    profile: (
      <Profile
        books={books}
        progress={progress}
        savedIds={savedIds}
        onServerChange={() => setReloadKey((k) => k + 1)}
      />
    ),
  };

  return (
    <div style={{
      width: "100%", height: "100%", background: T.bg,
      display: "flex", flexDirection: "column",
      position: "relative", overflow: "hidden",
      paddingTop: "env(safe-area-inset-top, 0px)",
    }}>
      <main style={{ flex: 1, minHeight: 0, overflowY: "auto", WebkitOverflowScrolling: "touch" }}>
        <div style={{ paddingBottom: 24 }}>{SCREENS[tab]}</div>
      </main>

      <TabBar tab={tab} onChange={setTab} />

      {/* Kitab detalı */}
      {detailBook && (
        <div style={{
          position: "absolute", inset: 0, zIndex: 20, background: T.bg,
          paddingTop: "env(safe-area-inset-top, 0px)",
          paddingBottom: "env(safe-area-inset-bottom, 0px)",
          animation: "slideIn .22s cubic-bezier(.2,.9,.3,1)",
        }}>
          <BookDetail
            book={detailBook}
            progress={progress[detailBook.id]}
            saved={savedIds.includes(detailBook.id)}
            onBack={() => setDetailId(null)}
            onToggleSave={toggleSave}
            onRead={openReader}
          />
        </div>
      )}

      {/* Oxucu */}
      {readerBook && (
        <Reader
          book={readerBook}
          startPage={progress[readerBook.id]?.page || 0}
          saved={savedIds.includes(readerBook.id)}
          onClose={() => setReaderId(null)}
          onProgress={saveProgress}
          onToggleSave={toggleSave}
        />
      )}
    </div>
  );
}
