import { BASE_URL } from "../BASE_URL/BASE_URL";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface SearchBookResult {
  id: string;
  title: string;
  author: string;
  image: string;
  rating: number;
  reviewCount: number;
  price: number | string;
}

// ─── API ──────────────────────────────────────────────────────────────────────

export const searchBooksApi = async (
  query: string
): Promise<SearchBookResult[]> => {
  if (!query.trim()) return [];

  try {
    const response = await fetch(
      `${BASE_URL}/api/v1/book/search?q=${encodeURIComponent(query)}`
    );

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(
        errorData.message || `HTTP error! status: ${response.status}`
      );
    }

    const data = await response.json();

    if (data.success && Array.isArray(data.data)) {
      return data.data.map((book: any, index: number) => ({
        id: book._id || `book-${index}`,
        title: book.title || "Untitled Book",
        author: Array.isArray(book.authors)
          ? book.authors
              .map((a: any) => a.name)
              .filter(Boolean)
              .join(", ")
          : "Unknown Author",
        image:
          book.mainImage?.secure_url ||
          "https://rhodeislandspe.com/wp-content/uploads/2023/08/vertical-placeholder-image.jpg",
        rating: book.averageRating ?? 4.0,
        reviewCount: book.reviewCount ?? 0,
        price: book.currentPrice ?? "N/A",
      }));
    }

    console.warn("API response does not contain valid data:", data);
    return [];
  } catch (error) {
    console.error("Error in searchBooksApi:", error);
    throw error;
  }
};