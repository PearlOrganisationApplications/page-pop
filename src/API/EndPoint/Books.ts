import axiosInstance from "../Interceptor/axiosInstance";
import { logError } from "../../../firebaseSetup";

export interface PaginatedBooksResponse {
  success: boolean;
  data: any[];
  paginate: {
    totalDocs: number;
    page: number;
    limit: number;
    totalPages: number;
    hasPrevPage: boolean;
    hasNextPage: boolean;
    prevPage: number | null;
    nextPage: number | null;
  };
}

export const get__AllBooks = async () => {
    const response = await axiosInstance.get(`/api/v1/book`);
    return response.data;
};
export const get__TopBooks = async () => {
    const response = await axiosInstance.get(`/api/v1/book/top-books`);
    return response.data;
};
export const get__BookDetails = async (bookId: any) => {
    const response = await axiosInstance.get(`/api/v1/book/${bookId}`);
    return response.data;
};

// ─── API ──────────────────────────────────────────────────────────────────────
 
/**
 * GET /api/v1/book?page=1&limit=12
 * Server-side paginated books list.
 */
export const fetchBooksPage = async (
  page: number = 1,
  limit: number = 12
): Promise<PaginatedBooksResponse | null> => {
  try {
    const response = await axiosInstance.get(
      `/api/v1/book?page=${page}&limit=${limit}`
    );
    return response.data;
  } catch (error: any) {
    const errDetails = {
      message: error?.response?.data?.message || error?.message || "Unknown error",
      code: error?.response?.data?.status || "NO_STATUS",
      url: error?.config?.url,
      method: error?.config?.method,
      data: error?.response?.data || null,
    };
    logError(errDetails, "Fatal");
    console.error("[fetchBooksPage] Error:", errDetails);
    return null;
  }
};

// Add this new function
export const get__BookEditions = async (bookId: string) => {
  const response = await axiosInstance.get(`/api/v1/book/allEdition/${bookId}`);
  return response.data;
  // Returns: { message, total, editions: [...] }
};