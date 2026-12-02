import { configureStore, createAction, createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import { useDispatch, useSelector, TypedUseSelectorHook } from "react-redux";
import type { Item } from "@/lib/types";

export interface Prefs { cats: string[]; dark: boolean }
export const hydrate = createAction<{ prefs?: Partial<Prefs>; favs?: Record<string, Item> }>("hydrate");

export const fetchFeed = createAsyncThunk(
  "feed/fetch",
  async (a: { page: number; q: string; cats: string[] }, { signal }) => {
    const r = await fetch(`/api/feed?page=${a.page}&q=${encodeURIComponent(a.q)}&cats=${a.cats.join(",")}`, { signal });
    if (!r.ok) throw new Error("Could not load the feed. Check your connection and retry.");
    const j = (await r.json()) as { items: Item[]; hasMore: boolean; sources?: { name: string; ok: boolean }[] };
    return { ...j, page: a.page };
  }
);

export const prefs = createSlice({
  name: "prefs",
  initialState: { cats: ["technology", "science"], dark: false } as Prefs,
  reducers: {
    toggleCat(s, a: PayloadAction<string>) {
      s.cats = s.cats.includes(a.payload) ? s.cats.filter((c) => c !== a.payload) : [...s.cats, a.payload];
    },
    toggleDark(s) { s.dark = !s.dark; },
  },
  extraReducers: (b) => { b.addCase(hydrate, (s, a) => ({ ...s, ...a.payload.prefs })); },
});

export const favs = createSlice({
  name: "favs",
  initialState: {} as Record<string, Item>,
  reducers: {
    toggleFav(s, a: PayloadAction<Item>) {
      if (s[a.payload.id]) delete s[a.payload.id]; else s[a.payload.id] = a.payload;
    },
  },
  extraReducers: (b) => { b.addCase(hydrate, (s, a) => a.payload.favs ?? s); },
});

export const feed = createSlice({
  name: "feed",
  initialState: { items: [] as Item[], page: 0, hasMore: true, status: "idle" as "idle" | "loading" | "error", error: "", sources: [] as { name: string; ok: boolean }[] },
  reducers: {
    move(s, a: PayloadAction<{ from: number; to: number }>) {
      const { from, to } = a.payload;
      if (to < 0 || to >= s.items.length) return;
      const [x] = s.items.splice(from, 1); s.items.splice(to, 0, x);
    },
    setOrder(s, a: PayloadAction<Item[]>) { s.items = a.payload; },
  },
  extraReducers: (b) => {
    b.addCase(fetchFeed.pending, (s, a) => {
      s.status = "loading"; s.error = "";
      if (a.meta.arg.page === 1) { s.items = []; s.page = 0; s.hasMore = true; }
    });
    b.addCase(fetchFeed.fulfilled, (s, a) => {
      const seen = new Set(s.items.map((i) => i.id));
      s.items.push(...a.payload.items.filter((i) => !seen.has(i.id)));
      s.sources = a.payload.sources ?? s.sources; s.page = a.payload.page; s.hasMore = a.payload.hasMore; s.status = "idle";
    });
    b.addCase(fetchFeed.rejected, (s, a) => {
      if (a.meta.aborted) return; // superseded by a newer search
      s.status = "error"; s.error = a.error.message ?? "Something went wrong";
    });
  },
});

export const makeStore = () =>
  configureStore({ reducer: { prefs: prefs.reducer, favs: favs.reducer, feed: feed.reducer } });
export const store = makeStore();
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;