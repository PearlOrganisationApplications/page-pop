import axios from "axios";
import { BASE_URL } from "../BASE_URL/BASE_URL";

// ─── Types ────────────────────────────────────────────────────────────────────

interface Author {
  name: string;
  _id?: string;
  [key: string]: any;
}

interface MainImage {
  secure_url: string;
  public_id: string;
}

export interface TopBookApiResponseData {
  _id: string;
  title: string;
  authors: Author[];
  shortDescription?: string;
  views?: number;
  averageRating?: number;
  reviewCount?: number;
  mainImage?: MainImage;
  currentPrice?: number;
  primaryLanguage?: string;
  [key: string]: any;
}

interface TopBooksApiResponse {
  success: boolean;
  totalBooks: number;
  selectedCount: number;
  returned: number;
  data: TopBookApiResponseData[];
  [key: string]: any;
}

// ─── API ──────────────────────────────────────────────────────────────────────

export const fetchTopBooks = async (): Promise<TopBookApiResponseData[]> => {
  try {
    const response = await axios.get<TopBooksApiResponse>(
      `${BASE_URL}/api/v1/book/top-books`
    );

    if (response.data.success) {
      return response.data.data;
    }

    console.error("Top Books API returned success: false", response.data);
    return [];
  } catch (error) {
    if (axios.isAxiosError(error)) {
      console.error("Error fetching top books:", error.message);
      if (error.response) {
        console.error("Response data:", error.response.data);
        console.error("Response status:", error.response.status);
      } else if (error.request) {
        console.error("No response received:", error.request);
      }
    } else {
      console.error("Unexpected error fetching top books:", error);
    }
    return [];
  }
};