export type Kind = "news" | "movie" | "social";
export interface Item {
  id: string; kind: Kind; category: string; title: string; desc: string;
  image: string; url: string; cta: string; score: number;
}
