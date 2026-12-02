"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { Reorder, AnimatePresence, motion } from "framer-motion";
import Card from "@/components/Card";
import { CATS } from "@/lib/mock";
import type { Kind } from "@/lib/types";
import { fetchFeed, feed, favs, prefs, useAppDispatch, useAppSelector } from "@/store";

type View = "feed" | "trending" | "favorites";
const NAV: { id: View; label: string; icon: string }[] = [
  { id: "feed", label: "My feed", icon: "◉" }, { id: "trending", label: "Trending", icon: "▲" }, { id: "favorites", label: "Favorites", icon: "♥" },
];
const ghost = "rounded-full px-4 py-2 text-sm font-medium transition hover:bg-bg";

function useDebounced<T>(v: T, ms = 400) {
  const [d, setD] = useState(v);
  useEffect(() => { const t = setTimeout(() => setD(v), ms); return () => clearTimeout(t); }, [v, ms]);
  return d;
}

export default function Dashboard() {
  const dispatch = useAppDispatch();
  const { cats, dark } = useAppSelector((s) => s.prefs);
  const { items, page, hasMore, status, error, sources } = useAppSelector((s) => s.feed);
  const favMap = useAppSelector((s) => s.favs);
  const [view, setView] = useState<View>("feed");
  const [q, setQ] = useState("");
  const [kind, setKind] = useState<Kind | "all">("all");
  const [panel, setPanel] = useState(false);
  const [arrange, setArrange] = useState(false);
  const dq = useDebounced(q);
  const search = useRef<HTMLInputElement>(null);
  const inflight = useRef<{ abort: () => void } | null>(null);
  const catKey = cats.join(",");

  const load = (p: number) => { inflight.current?.abort(); inflight.current = dispatch(fetchFeed({ page: p, q: dq, cats })); };
  useEffect(() => { load(1); return () => inflight.current?.abort(); /* eslint-disable-next-line */ }, [dq, catKey]);
  useEffect(() => {
    const h = (e: KeyboardEvent) => { if (e.key === "/" && document.activeElement?.tagName !== "INPUT") { e.preventDefault(); search.current?.focus(); } };
    window.addEventListener("keydown", h); return () => window.removeEventListener("keydown", h);
  }, []);
  const sentinel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = sentinel.current; if (!el || view === "favorites") return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting && hasMore && status === "idle") load(page + 1); });
    io.observe(el); return () => io.disconnect();
    /* eslint-disable-next-line */
  }, [hasMore, status, page, view]);

  const shown = useMemo(() => {
    const base = view === "favorites" ? Object.values(favMap) : view === "trending" ? [...items].sort((a, b) => b.score - a.score).slice(0, 15) : items;
    return kind === "all" ? base : base.filter((i) => i.kind === kind);
  }, [items, favMap, view, kind]);
  const canArrange = arrange && view === "feed" && kind === "all";
  const heroItem = !canArrange ? shown.find((i) => i.image) : undefined;
  const rest = shown.filter((i) => i !== heroItem);
  const toggleFav = (it: typeof items[number]) => dispatch(favs.actions.toggleFav(it));

  return (
    <div className="mx-auto flex min-h-screen max-w-[88rem] flex-col md:flex-row">
      <aside className="px-5 py-4 md:sticky md:top-0 md:h-screen md:w-60 md:shrink-0 md:p-6">
        <div className="flex items-center gap-3">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-accent to-hi shadow-lg shadow-black/20">
            <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="white" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path className="ecg" pathLength={60} d="M2 12h5l2-6 4 12 2-6h7" />
            </svg>
          </span>
          <h1 className="bg-gradient-to-r from-fg to-accent bg-clip-text font-display text-3xl font-extrabold leading-none tracking-tight text-transparent">Pulse</h1>
        </div>
        <nav aria-label="Sections" className="fixed inset-x-3 bottom-3 z-30 flex justify-around rounded-full border border-line bg-card p-1.5 shadow-xl md:static md:mt-10 md:flex-col md:gap-1 md:rounded-none md:border-0 md:bg-transparent md:p-0 md:shadow-none">
          {NAV.map((n) => (
            <button key={n.id} onClick={() => setView(n.id)} aria-current={view === n.id ? "page" : undefined}
              className={`flex flex-1 items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm md:flex-none md:justify-start ${view === n.id ? "bg-fg font-semibold text-bg" : "hover:bg-card"}`}>
              <span aria-hidden>{n.icon}</span>{n.label}{n.id === "favorites" && <span className="text-xs opacity-70">{Object.keys(favMap).length}</span>}
            </button>
          ))}
        </nav>
        <div className="mt-10 hidden md:block" aria-label="Data sources">
          <p className="mb-2 text-xs font-semibold text-muted">Live sources</p>
          {sources.map((s) => <p key={s.name} className="flex items-center gap-2 py-1 text-sm"><span className={`h-2 w-2 rounded-full ${s.ok ? "bg-mint" : "bg-red-500"}`} />{s.name}</p>)}
        </div>
      </aside>

      <main className="min-w-0 flex-1 px-4 pb-28 md:pb-10 md:pr-8">
        <header className="sticky top-3 z-20 mb-5 mt-3">
          <div className="flex flex-wrap items-center gap-1 rounded-[2rem] border border-line bg-[color-mix(in_srgb,var(--card)_80%,transparent)] p-2 shadow-lg shadow-black/5 backdrop-blur-xl">
            <input ref={search} type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search news, picks and posts  ( / )" aria-label="Search content"
              className="min-w-0 flex-[1_1_14rem] rounded-full bg-transparent px-4 py-2.5 placeholder:text-muted" />
            <span className="mx-1 hidden h-6 w-px bg-line sm:block" aria-hidden />
            <button className={ghost} onClick={() => setPanel(!panel)} aria-expanded={panel}>Interests</button>
            <button className={ghost} onClick={() => dispatch(prefs.actions.toggleDark())} aria-pressed={dark}>{dark ? "Light" : "Dark"}</button>
            <div className="flex items-center gap-2 rounded-full bg-bg py-1 pl-1 pr-1 sm:pr-4" title="Guest account">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-hi to-accent text-sm font-bold text-white shadow ring-2 ring-card">G</span>
              <span className="hidden text-sm font-medium sm:block">Guest</span>
            </div>
          </div>
        </header>

        <AnimatePresence>
          {panel && (
            <motion.section initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="mb-5 overflow-hidden rounded-3xl border border-line bg-card" aria-label="Interests">
              <div className="flex flex-wrap gap-2 p-4">
                {CATS.map((c) => (
                  <button key={c} aria-pressed={cats.includes(c)} onClick={() => dispatch(prefs.actions.toggleCat(c))}
                    className={`rounded-full border border-line px-4 py-1.5 text-sm ${cats.includes(c) ? "bg-accent font-semibold text-white dark:text-black" : ""}`}>{c}</button>
                ))}
              </div>
            </motion.section>
          )}
        </AnimatePresence>

        <div className="mb-5 flex flex-wrap items-center gap-2 text-sm">
          <div role="group" aria-label="Filter by source" className="flex flex-wrap gap-2">
            {(["all", "news", "movie", "social"] as const).map((k) => (
              <button key={k} aria-pressed={kind === k} onClick={() => setKind(k)} className={`rounded-full border border-line px-4 py-1.5 ${kind === k ? "bg-fg text-bg" : "bg-card"}`}>{k === "movie" ? "picks" : k}</button>
            ))}
          </div>
          {view === "feed" && <button onClick={() => setArrange(!arrange)} aria-pressed={arrange} className="ml-auto rounded-full border border-line bg-card px-4 py-1.5">{arrange ? "Done arranging" : "Arrange cards"}</button>}
        </div>

        {error && <div role="alert" className="mb-4 rounded-2xl border border-red-400 p-4 text-sm">{error} <button className="underline" onClick={() => load(1)}>Retry</button></div>}
        {status === "loading" && items.length === 0 && (
          <div className="columns-1 gap-4 sm:columns-2 xl:columns-3" role="status" aria-label="Loading">
            {[0, 1, 2, 3, 4, 5].map((i) => <div key={i} className={`mb-4 animate-pulse break-inside-avoid rounded-3xl bg-card ${i % 2 ? "aspect-[4/3]" : "aspect-[4/5]"}`} />)}
          </div>
        )}

        {canArrange ? (
          <Reorder.Group axis="y" values={items} onReorder={(o) => dispatch(feed.actions.setOrder(o))} className="flex flex-col gap-3" data-testid="feed">
            {items.map((it, idx) => (
              <Reorder.Item key={it.id} value={it} className="cursor-grab active:cursor-grabbing">
                <Card variant="row" item={it} fav={!!favMap[it.id]} onFav={() => toggleFav(it)} onMove={(d) => dispatch(feed.actions.move({ from: idx, to: idx + d }))} />
              </Reorder.Item>
            ))}
          </Reorder.Group>
        ) : (
          <div data-testid="feed">
            {heroItem && <Card variant="hero" item={heroItem} fav={!!favMap[heroItem.id]} onFav={() => toggleFav(heroItem)} />}
            <div className="columns-1 gap-4 sm:columns-2 xl:columns-3">
              {rest.map((it, i) => <Card key={it.id} tall={i % 3 === 0} item={it} fav={!!favMap[it.id]} onFav={() => toggleFav(it)} />)}
            </div>
          </div>
        )}

        {status === "loading" && items.length > 0 && <p role="status" className="py-6 text-center text-muted">Loading more…</p>}
        {status === "idle" && shown.length === 0 && <p className="py-10 text-center text-muted">{view === "favorites" ? "Nothing saved yet. Tap ♡ on any card to keep it here." : "No matches. Try another search or add interests."}</p>}
        <div ref={sentinel} className="h-8" />
      </main>
    </div>
  );
}