/**
 * purchaseStorage.ts
 * Utility to store and check purchased books locally.
 * Place at: src/utility/purchaseStorage.ts
 *
 * When backend is ready → also sync with API on app start
 */

import AsyncStorage from "@react-native-async-storage/async-storage";

const PURCHASE_KEY = "purchased_books";

interface PurchasedBook {
  bookId: string;
  editionId: string;
  purchasedAt: string;
  title: string;
  signedPdfUrl:  string | null;
  signedEpubUrl: string | null;
}

// ── Save a purchased book ─────────────────────────────────────────
export const savePurchase = async (data: PurchasedBook): Promise<void> => {
  try {
    const existing = await getPurchases();
    // Avoid duplicates
    const filtered = existing.filter(
      (b) => !(b.bookId === data.bookId && b.editionId === data.editionId)
    );
    const updated = [...filtered, data];
    await AsyncStorage.setItem(PURCHASE_KEY, JSON.stringify(updated));
    console.log("✅ Purchase saved locally:", data.bookId);
  } catch (e) {
    console.error("savePurchase error:", e);
  }
};

// ── Get all purchased books ───────────────────────────────────────
export const getPurchases = async (): Promise<PurchasedBook[]> => {
  try {
    const raw = await AsyncStorage.getItem(PURCHASE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

// ── Check if a specific book+edition is purchased ─────────────────
export const isPurchased = async (
  bookId: string,
  editionId: string
): Promise<PurchasedBook | null> => {
  try {
    const purchases = await getPurchases();
    return (
      purchases.find(
        (b) => b.bookId === bookId && b.editionId === editionId
      ) ?? null
    );
  } catch {
    return null;
  }
};

// ── Get signed URLs for a purchased book ──────────────────────────
export const getPurchasedUrls = async (
  bookId: string,
  editionId: string
): Promise<{ signedPdfUrl: string | null; signedEpubUrl: string | null }> => {
  const purchase = await isPurchased(bookId, editionId);
  return {
    signedPdfUrl:  purchase?.signedPdfUrl  ?? null,
    signedEpubUrl: purchase?.signedEpubUrl ?? null,
  };
};
