"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import type { Item } from "@/lib/types";

const TONE = { news: "var(--accent)", movie: "var(--hi)", social: "var(--mint)" } as const;
const LABEL = { news: "News", movie: "Pick for you", social: "Social" } as const;
const GRAD = {
  news: "linear-gradient(135deg,#6C3BFF,#2A1A8A)", movie: "linear-gradient(135deg,#FF6A3D,#C2185B)", social: "linear-gradient(135deg,#12B981,#0E6B63)",
} as const;

interface Props { item: Item; fav: boolean; onFav: () => void; onMove?: (d: -1 | 1) => void; variant?: "tile" | "hero" | "row"; tall?: boolean }

export default function Card({ item, fav, onFav, onMove, variant = "tile", tall }: Props) {
  const [broken, setBroken] = useState(false);
  const media = item.image && !broken
    ? <img src={item.image} alt="" loading="lazy" referrerPolicy="no-referrer" onError={() => setBroken(true)}
           className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
    : <div className="absolute inset-0 grid place-items-center font-display text-8xl font-extrabold text-white/25" style={{ background: GRAD[item.kind] }} aria-hidden>{item.category[0]?.toUpperCase()}</div>;
  const chip = (
    <span className="rounded-full px-2.5 py-1 text-xs font-semibold text-black" style={{ background: TONE[item.kind] }}>{LABEL[item.kind]} · {item.category}</span>
  );
  const heart = (
    <button onClick={onFav} aria-pressed={fav} aria-label={fav ? "Remove from favorites" : "Add to favorites"}
      className={`grid h-9 w-9 place-items-center rounded-full text-lg backdrop-blur ${fav ? "bg-white text-red-500" : "bg-black/40 text-white hover:bg-black/60"}`}>{fav ? "♥" : "♡"}</button>
  );

  if (variant === "row")
    return (
      <article aria-label={item.title} className="flex items-center gap-3 rounded-xl border border-line bg-card p-2 pr-3">
        <div className="group relative h-20 w-28 shrink-0 overflow-hidden rounded-lg">{media}</div>
        <div className="min-w-0 flex-1"><p className="text-xs text-muted">{LABEL[item.kind]} · {item.category}</p><h3 className="line-clamp-2 font-display font-semibold">{item.title}</h3></div>
        <button onClick={onFav} aria-pressed={fav} aria-label={fav ? "Remove from favorites" : "Add to favorites"} className={`rounded-md border border-line px-2 py-1 text-sm ${fav ? "bg-hi text-black" : ""}`}>{fav ? "Saved" : "Save"}</button>
        {onMove && (["↑", "↓"] as const).map((a, i) => (
          <button key={a} onClick={() => onMove(i ? 1 : -1)} aria-label={`Move ${item.title} ${i ? "down" : "up"}`} className="rounded-md border border-line px-2 py-1 text-sm">{a}</button>
        ))}
      </article>
    );

  const hero = variant === "hero";
  return (
    <motion.article whileHover={{ y: -4 }} aria-label={item.title}
      className={`group relative mb-4 break-inside-avoid overflow-hidden rounded-3xl shadow-lg shadow-black/10 ${hero ? "mb-6 min-h-[22rem] sm:aspect-[21/9]" : tall ? "aspect-[4/5]" : "aspect-[4/3]"}`}>
      {media}
      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-transparent" />
      <div className="absolute inset-x-0 top-0 flex items-start justify-between p-4">{chip}{heart}</div>
      <div className="absolute inset-x-0 bottom-0 flex flex-col gap-2 p-5 text-white">
        {hero && <p className="text-sm font-medium text-white/80">Lead story</p>}
        <h3 className={`line-clamp-3 font-display font-bold leading-tight ${hero ? "max-w-3xl text-3xl sm:text-5xl" : "text-xl"}`}>{item.title}</h3>
        <p className={`line-clamp-2 text-sm text-white/75 ${hero ? "max-w-2xl sm:text-base" : ""}`}>{item.desc}</p>
        <a href={item.url} target="_blank" rel="noreferrer" className="mt-1 w-fit rounded-full bg-white px-4 py-2 text-sm font-semibold text-black transition hover:scale-105">{item.cta}</a>
      </div>
    </motion.article>
  );
}