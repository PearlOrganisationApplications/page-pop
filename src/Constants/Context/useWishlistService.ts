/**
 * useWishlistService
 * ─────────────────────────────────────────────────────────────
 * Single place for ALL wishlist logic:
 *   - loadWishlist()     fetch + transform + populate store
 *   - toggleWishlist()   add or remove, optimistic, with rollback
 *
 * No screen needs to know about API shapes, editionId fetching,
 * or wishlistId lookups. They just call toggle(bookId).
 */

import { useCallback } from "react";
import { useWishlistStore } from "./useWishlistStore";
import {
  get__AllWishlistBooks,
  AddTo__Wishlist,
  Remove__WishlistBooks,
  get__BookEditions,
} from "../../API/EndPoint/Wishlist";
import { logError } from "../../../firebaseSetup";

export const useWishlistService = () => {
  const {
    setEntries,
    addEntry,
    removeByBookId,
    updateEntry,
    isWishlisted,
    getEntry,
  } = useWishlistStore();

  // ── Load & sync store from API ──────────────────────────────
  const loadWishlist = useCallback(async () => {
    try {
      const res = await get__AllWishlistBooks();
      if (!res?.data || !Array.isArray(res.data)) {
        setEntries([]);
        return;
      }
      const entries = res.data
        .filter((item: any) => item?.edition && item?.book)
        .map((item: any) => ({
          wishlistId: item._id,
          bookId:     item.book._id,
          editionId:  item.edition._id,
          title:      item.book.title || "Untitled",
          authors:    item.book.authors?.map((a: any) => a.name).join(", ") || "",
          imageUrl:   item.edition.mainImage?.secure_url || item.book.mainImage?.secure_url || "",
          price:      item.edition.currentPrice ?? item.edition.price ?? 0,
        }));
      setEntries(entries);
    } catch (err: any) {
      logError({ message: err?.response?.data?.message || err?.message }, "Fatal");
    }
  }, [setEntries]);

  // ── Toggle (add or remove) ───────────────────────────────────
  const toggleWishlist = useCallback(
    async (
      bookId: string,
      meta?: { title?: string; imageUrl?: string; price?: number }
    ) => {
      const already = isWishlisted(bookId);

      if (already) {
        // ── REMOVE ────────────────────────────────────────────
        const entry = getEntry(bookId);
        const wishlistId = entry?.wishlistId;

        // Optimistic remove
        removeByBookId(bookId);

        try {
          await Remove__WishlistBooks(wishlistId ?? bookId);
        } catch (e: any) {
          // Rollback — re-add with original data
          if (entry) addEntry(entry);
          logError({ message: e?.response?.data?.message }, "Fatal");
          throw e; // let caller show snackbar
        }

      } else {
        // ── ADD ───────────────────────────────────────────────
        // Optimistic add (no wishlistId yet)
        addEntry({ bookId, wishlistId: "", ...meta });

        try {
          // Get primary edition
          const editionsRes  = await get__BookEditions(bookId);
          const editions: any[] = editionsRes?.editions ?? [];

          if (editions.length === 0) {
            removeByBookId(bookId);
            throw new Error("No editions found for this book");
          }

          const targetEdition =
            editions.find((e: any) => e.isPrimary) ?? editions[0];

          const result = await AddTo__Wishlist(targetEdition._id);

          // Patch real wishlistId + editionId into store
          updateEntry(bookId, {
            wishlistId: result?.data?._id,
            editionId:  targetEdition._id,
          });

        } catch (e: any) {
          removeByBookId(bookId);
          logError({ message: e?.response?.data?.message }, "Fatal");
          throw e; // let caller show snackbar
        }
      }
    },
    [isWishlisted, getEntry, addEntry, removeByBookId, updateEntry]
  );

  return { loadWishlist, toggleWishlist };
};