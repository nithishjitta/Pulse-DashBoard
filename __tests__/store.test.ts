import { describe, it, expect, vi, beforeEach } from "vitest";
import { makeStore, prefs, favs, feed, fetchFeed } from "@/store";
import { POOL } from "@/lib/mock";

describe("store", () => {
  let s: ReturnType<typeof makeStore>;
  beforeEach(() => { s = makeStore(); });

  it("toggles categories on and off", () => {
    s.dispatch(prefs.actions.toggleCat("sports"));
    expect(s.getState().prefs.cats).toContain("sports");
    s.dispatch(prefs.actions.toggleCat("sports"));
    expect(s.getState().prefs.cats).not.toContain("sports");
  });
  it("toggles favorites", () => {
    s.dispatch(favs.actions.toggleFav(POOL[0]));
    expect(s.getState().favs[POOL[0].id]).toBeTruthy();
    s.dispatch(favs.actions.toggleFav(POOL[0]));
    expect(s.getState().favs).toEqual({});
  });
  it("reorders and ignores out-of-range moves", () => {
    s.dispatch(feed.actions.setOrder(POOL.slice(0, 3)));
    s.dispatch(feed.actions.move({ from: 0, to: 2 }));
    expect(s.getState().feed.items[2].id).toBe(POOL[0].id);
    s.dispatch(feed.actions.move({ from: 0, to: -1 }));
    expect(s.getState().feed.items).toHaveLength(3);
  });
  it("loads, dedupes and handles errors", async () => {
    const ok = { ok: true, json: async () => ({ items: POOL.slice(0, 2), hasMore: false }) };
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(ok));
    await s.dispatch(fetchFeed({ page: 1, q: "", cats: [] }));
    await s.dispatch(fetchFeed({ page: 2, q: "", cats: [] }));
    expect(s.getState().feed.items).toHaveLength(2);
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false }));
    await s.dispatch(fetchFeed({ page: 1, q: "", cats: [] }));
    expect(s.getState().feed.status).toBe("error");
  });
});
