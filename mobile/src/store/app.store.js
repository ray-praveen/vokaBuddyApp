import { create } from "zustand";

export const useAppStore = create((set) => ({
  isLoading: false,
  error: null,
  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error })
}));

