import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { persist, createJSONStorage } from 'zustand/middleware';

interface FilterState {
  // Connector filters (finding Creators)
  distance: number;
  selectedPlatforms: string[];
  followerMin: number;
  followerMax: number;
  selectedInterests: string[];
  recentlyActiveOnly: boolean;
  verifiedOnly: boolean;

  // Creator filters (finding Connectors)
  ageMin: number;
  ageMax: number;

  // Actions
  setFilters: (filters: Partial<FilterState>) => void;
  resetFilters: () => void;
}

export const useFilterStore = create<FilterState>()(
  persist(
    (set) => ({
      // Defaults
      distance: 50,
      selectedPlatforms: [],
      followerMin: 0,
      followerMax: 10000000,
      selectedInterests: [],
      recentlyActiveOnly: false,
      verifiedOnly: false,
      ageMin: 18,
      ageMax: 65,

      setFilters: (filters) => set((state) => ({ ...state, ...filters })),
      resetFilters: () =>
        set({
          distance: 50,
          selectedPlatforms: [],
          followerMin: 0,
          followerMax: 10000000,
          selectedInterests: [],
          recentlyActiveOnly: false,
          verifiedOnly: false,
          ageMin: 18,
          ageMax: 65,
        }),
    }),
    {
      name: 'magnetik-filters',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
