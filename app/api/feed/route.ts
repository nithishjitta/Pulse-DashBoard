import { NextRequest, NextResponse } from "next/server";
import type { Item } from "@/lib/types";

const J = async (url: string) => {
  const r = await fetch(url, { next: { revalidate: 300 } });
  if (!r.ok) throw new Error(String(r.status));
  return r.json();
};
const strip = (h = "") => h.replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&#39;|&quot;/g, "'").replace(/\s+/g, " ").trim();
const HN: Record<string, string> = { technology: "software", sports: "sports", finance: "economy", entertainment: "film", science: "science" };
const GENRE = ["action", "comedy", "drama", "thriller", "sci-fi"];

async function news(cat: string, q: string, page: number): Promise<Item[]> {
  const key = process.env.NEWS_API_KEY;
  if (key) {
    const url = q
      ? `https://newsapi.org/v2/everything?q=${encodeURIComponent(q)}&pageSize=3&page=${page}&apiKey=${key}`
      : `https://newsapi.org/v2/top-headlines?category=${cat === "finance" ? "business" : cat}&pageSize=3&page=${page}&apiKey=${key}`;
    const j = await J(url);
    return (j.articles ?? []).map((a: any, i: number): Item => ({
      id: `news-${cat}-${page}-${i}-${(a.url ?? "").slice(-14)}`, kind: "news", category: cat, title: a.title ?? "Untitled",
      desc: a.description ?? "", url: a.url, image: a.urlToImage ?? "", cta: "Read More", score: 50 + ((i * 17) % 50),
    }));
  }
  if (cat === "science") {
    const j = await J(`https://api.spaceflightnewsapi.net/v4/articles/?limit=3&offset=${(page - 1) * 3}&search=${encodeURIComponent(q)}`);
    return (j.results ?? []).map((a: any): Item => ({
      id: `news-sf-${a.id}`, kind: "news", category: cat, title: a.title, desc: a.summary ?? "", url: a.url,
      image: a.image_url ?? "", cta: "Read More", score: a.id % 100,
    }));
  }
  const j = await J(`https://hn.algolia.com/api/v1/search?query=${encodeURIComponent(q || HN[cat] || cat)}&tags=story&hitsPerPage=3&page=${page - 1}`);
  return (j.hits ?? []).filter((h: any) => h.title).map((h: any): Item => ({
    id: `news-hn-${h.objectID}`, kind: "news", category: cat, title: h.title,
    desc: `${h.points ?? 0} points · ${h.num_comments ?? 0} comments on Hacker News`,
    url: h.url ?? `https://news.ycombinator.com/item?id=${h.objectID}`, image: "", cta: "Read More", score: (h.points ?? 0) % 100,
  }));
}

async function movies(q: string, page: number): Promise<Item[]> {
  const key = process.env.TMDB_API_KEY;
  if (key) {
    const url = q
      ? `https://api.themoviedb.org/3/search/movie?query=${encodeURIComponent(q)}&page=${page}&api_key=${key}`
      : `https://api.themoviedb.org/3/trending/movie/week?page=${page}&api_key=${key}`;
    const j = await J(url);
    return (j.results ?? []).slice(0, 6).map((m: any): Item => ({
      id: `movie-${m.id}`, kind: "movie", category: "entertainment", title: m.title, desc: m.overview ?? "",
      url: `https://www.themoviedb.org/movie/${m.id}`, cta: "Play Now", score: Math.round(m.popularity ?? 50) % 100,
      image: m.poster_path ? `https://image.tmdb.org/t/p/w500${m.poster_path}` : "",
    }));
  }
  const j = await J(`https://itunes.apple.com/search?term=${encodeURIComponent(q || `${GENRE[(page - 1) % GENRE.length]} movie`)}&media=movie&limit=6`);
  return (j.results ?? []).map((m: any): Item => ({
    id: `movie-${m.trackId}`, kind: "movie", category: "entertainment", title: m.trackName,
    desc: m.longDescription ?? m.shortDescription ?? "", url: m.previewUrl ?? m.trackViewUrl, cta: "Play Now",
    image: (m.artworkUrl100 ?? "").replace("100x100", "600x600"), score: (m.trackId ?? 0) % 100,
  }));
}

async function social(cats: string[], q: string, page: number): Promise<Item[]> {
  const tags = q ? [q.replace(/[^\p{L}\p{N}]/gu, "")].filter(Boolean) : cats;
  const lists = await Promise.all(tags.map(async (tag) => {
    const posts = await J(`https://mastodon.social/api/v1/timelines/tag/${encodeURIComponent(tag)}?limit=20`);
    return posts.slice((page - 1) * 2, page * 2).map((p: any): Item => ({
      id: `social-${p.id}`, kind: "social", category: q ? "search" : tag, title: p.account?.display_name || p.account?.acct,
      desc: strip(p.content).slice(0, 200), url: p.url, image: p.media_attachments?.[0]?.preview_url ?? "",
      cta: "View Post", score: (p.favourites_count ?? 0) % 100,
    })).filter((i: Item) => i.desc);
  }));
  return lists.flat();
}

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const page = Math.max(1, Number(sp.get("page")) || 1);
  const q = (sp.get("q") ?? "").trim();
  const picked = (sp.get("cats") ?? "").split(",").filter(Boolean);
  const cats = picked.length ? picked : ["technology", "science"];
  const newsTasks = q ? [news("technology", q, page), news("science", q, page)] : cats.map((c) => news(c, q, page));
  const settled = await Promise.allSettled([...newsTasks, movies(q, page), social(cats, q, page)]);
  const lists = settled.map((r) => (r.status === "fulfilled" ? r.value : []));
  const n = newsTasks.length;
  const sources = [
    { name: process.env.NEWS_API_KEY ? "NewsAPI" : "Hacker News · Spaceflight", ok: lists.slice(0, n).some((l) => l.length) },
    { name: process.env.TMDB_API_KEY ? "TMDB" : "iTunes", ok: lists[n].length > 0 },
    { name: "Mastodon", ok: lists[n + 1].length > 0 },
  ];
  const items: Item[] = [];
  for (let i = 0; lists.some((l) => i < l.length); i++) lists.forEach((l) => l[i] && items.push(l[i]));
  if (!items.length && page === 1 && !q) return NextResponse.json({ error: "All live APIs failed" }, { status: 502 });
  return NextResponse.json({ items, hasMore: items.length > 0 && page < 8, sources });
}