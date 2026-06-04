import { create } from "zustand";

interface Category {
  id: any;
  name: string;
  [key: string]: any;
}

interface CategoryStore {
  categories: Category[];
  setCategories: (categories: Category[]) => void;
  clearCategories: () => void;
}

export const useCategoryStore = create<CategoryStore>((set) => ({
  categories: [],
  setCategories: (data: Category[]) => set({ categories: data }),
  clearCategories: () => set({ categories: [] }),
}));
