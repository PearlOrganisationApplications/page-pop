import { create } from "zustand";

interface UserProfile {
  id: any;
  name: string;
  [key: string]: any;
}

interface UserProfileStore {
  userProfile: UserProfile[];
  setUserProfile: (categories: UserProfile[]) => void;
  clearUserProfile: () => void;
}

export const useUserProfileStore = create<UserProfileStore>((set) => ({
  userProfile: [],
  setUserProfile: (data: UserProfile[]) => set({ userProfile: data }),
  clearUserProfile: () => set({ userProfile: [] }),
}));

