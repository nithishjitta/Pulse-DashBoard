import type { Item, Kind } from "./types";

export const CATS = ["technology", "sports", "finance", "science", "entertainment"];
const TOPICS: Record<string, string[]> = {
  technology: ["AI chips race heats up", "Open-source tools hit a record", "Quantum computing milestone", "Edge apps get faster"],
  sports: ["Underdogs stun the finals", "Marathon record falls", "Young star signs a deal", "Cricket league expands"],
  finance: ["Markets rally on rate hopes", "Startup funding rebounds", "Crypto rules take shape", "Savings apps surge"],
  science: ["New exoplanet spotted", "Fusion test succeeds", "Ocean floor map completed", "Gene therapy advances"],
  entertainment: ["Sci-fi sequel tops charts", "Indie film wins big", "Festival lineup announced", "Soundtrack goes viral"],
};
const KINDS: Kind[] = ["news", "movie", "social"];
const CTA: Record<Kind, string> = { news: "Read More", movie: "Play Now", social: "View Post" };

/** Deterministic pool, ordered so sources interleave in the unified feed. */
export const POOL: Item[] = [0, 1, 2, 3].flatMap((i) =>
  CATS.flatMap((c) =>
    KINDS.map((k, ki): Item => {
      const t = TOPICS[c][i];
      const id = `${k}-${c}-${i}`;
      return {
        id, kind: k, category: c, score: (i * 37 + c.length * 13 + ki * 11) % 100,
        title: k === "movie" ? `Watch: ${t}` : k === "social" ? `#${c} ${t}` : t,
        desc: `${t} — a quick look at what is moving in ${c} right now.`,
        image: `https://picsum.photos/seed/${id}/480/300`,
        url: "https://example.com/" + id, cta: CTA[k],
      };
    })
  )
);
