import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { MenuItem } from '../types';

interface FavoritesState {
  items: MenuItem[];
  add: (menuItem: MenuItem) => void;
  remove: (menuItemId: string) => void;
  toggle: (menuItem: MenuItem) => void;
  isFavorite: (menuItemId: string) => boolean;
  getCount: () => number;
}

const storage = {
  getItem: async (name: string): Promise<string | null> => {
    try {
      return await AsyncStorage.getItem(name);
    } catch {
      return null;
    }
  },
  setItem: async (name: string, value: unknown): Promise<void> => {
    try {
      const str = typeof value === 'string' ? value : JSON.stringify(value);
      await AsyncStorage.setItem(name, str);
    } catch {}
  },
  removeItem: async (name: string): Promise<void> => {
    try {
      await AsyncStorage.removeItem(name);
    } catch {}
  },
};

export const useFavoritesStore = create<FavoritesState>()(
  persist(
    (set, get) => ({
      items: [],

      add: (menuItem) => {
        set((state) => {
          if (state.items.some((i) => i.id === menuItem.id)) return state;
          return { items: [...state.items, menuItem] };
        });
      },

      remove: (menuItemId) => {
        set((state) => ({
          items: state.items.filter((i) => i.id !== menuItemId),
        }));
      },

      toggle: (menuItem) => {
        const { items } = get();
        if (items.some((i) => i.id === menuItem.id)) {
          set({ items: items.filter((i) => i.id !== menuItem.id) });
        } else {
          set({ items: [...items, menuItem] });
        }
      },

      isFavorite: (menuItemId) => get().items.some((i) => i.id === menuItemId),

      getCount: () => get().items.length,
    }),
    { name: 'sushibar-favorites', storage, merge: (_persisted, current) => ({ ...current, items: Array.isArray((_persisted as { items?: MenuItem[] })?.items) ? (_persisted as { items: MenuItem[] }).items : [] }) }
  )
);
