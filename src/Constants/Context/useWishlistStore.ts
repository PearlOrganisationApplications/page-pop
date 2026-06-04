import { create } from "zustand";

export interface WishlistEntry {
  wishlistId: string;   // wishlist _id — used for DELETE /wishlist/:id
  bookId: string;       // book _id — used for navigation + heart state
  editionId?: string;   // edition _id — used for POST /wishlist
  title?: string;
  authors?: string;
  imageUrl?: string;
  price?: number;
}

interface WishlistStore {
  wishlistEntries: WishlistEntry[];
  isLoaded: boolean;    // true after first successful fetch

  // Actions
  setEntries:       (entries: WishlistEntry[]) => void;
  addEntry:         (entry: WishlistEntry) => void;
  removeByBookId:   (bookId: string) => void;
  updateEntry:      (bookId: string, patch: Partial<WishlistEntry>) => void;
  clearEntries:     () => void;

  // Derived helpers (callable outside React)
  isWishlisted:     (bookId: string) => boolean;
  getEntry:         (bookId: string) => WishlistEntry | undefined;
}

export const useWishlistStore = create<WishlistStore>((set, get) => ({
  wishlistEntries: [],
  isLoaded: false,

  setEntries: (entries) => set({ wishlistEntries: entries, isLoaded: true }),

  addEntry: (entry) =>
    set((state) => {
      const exists = state.wishlistEntries.find(
        (e) => e.bookId === entry.bookId
      );
      if (exists) {
        // Upsert — patch existing (e.g. wishlistId arriving after optimistic add)
        return {
          wishlistEntries: state.wishlistEntries.map((e) =>
            e.bookId === entry.bookId ? { ...e, ...entry } : e
          ),
        };
      }
      return { wishlistEntries: [...state.wishlistEntries, entry] };
    }),

  removeByBookId: (bookId) =>
    set((state) => ({
      wishlistEntries: state.wishlistEntries.filter(
        (e) => e.bookId !== bookId
      ),
    })),

  updateEntry: (bookId, patch) =>
    set((state) => ({
      wishlistEntries: state.wishlistEntries.map((e) =>
        e.bookId === bookId ? { ...e, ...patch } : e
      ),
    })),

  clearEntries: () => set({ wishlistEntries: [], isLoaded: false }),

  isWishlisted: (bookId) =>
    get().wishlistEntries.some((e) => e.bookId === bookId),

  getEntry: (bookId) =>
    get().wishlistEntries.find((e) => e.bookId === bookId),
}));