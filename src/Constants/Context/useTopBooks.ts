// Constants/Context/useAllBooks.ts
import { create } from 'zustand';

// Define the Book interface based on your API response
export interface Book {
  _id: string;
  title: string;
  authors: string[];
  currentPrice: number;
  mainImage: {
    public_id: string;
    secure_url: string;
  };
  shortDescription: string;
  status: string;
  // Add other fields as needed
  originalPrice?: number;
  rating?: number;
  reviews?: number;
  soldCount?: number;
  totalStock?: number;
}

interface BooksState {
  topBooks: Book[];
  isLoading: boolean;
  error: string | null;
  setTopBooks: (books: Book[]) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  clearBooks: () => void;
}

export const useTopBooksStore = create<BooksState>((set) => ({
  topBooks: [],
  isLoading: false,
  error: null,
  
  setTopBooks: (books) => set({ topBooks: books, error: null }),
  
  setLoading: (loading) => set({ isLoading: loading }),
  
  setError: (error) => set({ error, isLoading: false }),
  
  clearBooks: () => set({ topBooks: [], error: null, isLoading: false }),
}));