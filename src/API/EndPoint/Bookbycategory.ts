import axiosInstance from "../Interceptor/axiosInstance";
import { logError } from "../../../firebaseSetup";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface CategoryBookResult {
  id: string;
  title: string;
  author: string;
  image: string;
  rating: number;
  reviewCount: number;
  price: number | string;
  primaryLanguage?: string;
}

const FALLBACK_IMAGE =
  "https://rhodeislandspe.com/wp-content/uploads/2023/08/vertical-placeholder-image.jpg";

// ─── Helpers (same logic as Search.ts) ───────────────────────────────────────

const getPrimaryEdition = (book: any): any | null => {
  if (!Array.isArray(book?.editions) || book.editions.length === 0) return null;
  return (
    book.editions.find(
      (e: any) => typeof e === "object" && e?.isPrimary === true
    ) ||
    (typeof book.editions[0] === "object" ? book.editions[0] : null)
  );
};

const extractImage = (book: any): string => {
  const edition = getPrimaryEdition(book);
  if (edition?.mainImage?.secure_url) return edition.mainImage.secure_url;
  if (book?.mainImage?.secure_url) return book.mainImage.secure_url;
  if (book?.seo?.metaImage?.secure_url) return book.seo.metaImage.secure_url;
  return FALLBACK_IMAGE;
};

const extractPrice = (book: any): number | string => {
  const edition = getPrimaryEdition(book);
  if (edition?.currentPrice != null) return edition.currentPrice;
  if (edition?.price != null) return edition.price;
  if (book?.currentPrice != null) return book.currentPrice;
  return "N/A";
};

// ─── API ──────────────────────────────────────────────────────────────────────

export const getBooksByCategory = async (
  categoryId: string
): Promise<CategoryBookResult[]> => {
  try {
    const response = await axiosInstance.get(
      `/api/v1/book/by-category/${categoryId}`
    );

    const data = response.data;

    const list: any[] =
      Array.isArray(data?.data)
        ? data.data
        : Array.isArray(data)
        ? data
        : [];

    return list.map((book: any, index: number) => ({
      id: book._id || `book-${index}`,
      title: book.title || "Untitled Book",
      author: Array.isArray(book.authors)
        ? book.authors
            .map((a: any) => a.name)
            .filter(Boolean)
            .join(", ")
        : "Unknown Author",
      image: extractImage(book),
      rating: book.averageRating ?? 4.0,
      reviewCount: book.reviewCount ?? 0,
        price: extractPrice(book),
      primaryLanguage: book.primaryLanguage || undefined,
    }));
  } catch (error: any) {
    const errDetails = {
      message: error?.response?.data?.message || error?.message || "Unknown error",
      code: error?.response?.data?.status || "NO_STATUS",
      url: error?.config?.url,
      method: error?.config?.method,
      data: error?.response?.data || null,
    };
    logError(errDetails, "Fatal");
    console.error("[getBooksByCategory] Error:", errDetails);
    return [];
  }
};