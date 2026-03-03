import { create } from 'zustand';
import { CartItem, MenuItem } from '../types';

const FREE_DELIVERY_THRESHOLD = 800;

interface CartState {
  items: CartItem[];
  selectedLocationId: string | null;
  peopleCount: number;
  /** Время последнего добавления в корзину (для анимации) */
  lastAddedAt: number | null;

  // Actions
  setLocation: (locationId: string) => void;
  addItem: (menuItem: MenuItem, quantity?: number) => void;
  removeItem: (menuItemId: string) => void;
  updateQuantity: (menuItemId: string, quantity: number) => void;
  updateItemNotes: (menuItemId: string, notes: string) => void;
  setPeopleCount: (count: number) => void;
  incrementPeople: () => void;
  decrementPeople: () => void;
  clearCart: () => void;
  
  // Computed
  getTotalAmount: () => number;
  getItemCount: () => number;
  getItemQuantity: (menuItemId: string) => number;
  getFreeDeliveryLeft: () => number;
}

export { FREE_DELIVERY_THRESHOLD };

export const useCartStore = create<CartState>((set, get) => ({
  items: [],
  selectedLocationId: null,
  peopleCount: 1,
  lastAddedAt: null,

  setLocation: (locationId: string) => {
    // При смене точки очищаем корзину
    set({ selectedLocationId: locationId, items: [], peopleCount: 1 });
  },

  addItem: (menuItem: MenuItem, quantity = 1) => {
    const { items } = get();
    const existingItem = items.find(item => item.menuItem.id === menuItem.id);

    if (existingItem) {
      set({
        items: items.map(item =>
          item.menuItem.id === menuItem.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        ),
        lastAddedAt: Date.now(),
      });
    } else {
      set({
        items: [...items, { menuItem, quantity }],
        lastAddedAt: Date.now(),
      });
    }
  },

  removeItem: (menuItemId: string) => {
    set({
      items: get().items.filter(item => item.menuItem.id !== menuItemId),
    });
  },

  updateQuantity: (menuItemId: string, quantity: number) => {
    if (quantity <= 0) {
      get().removeItem(menuItemId);
      return;
    }

    set({
      items: get().items.map(item =>
        item.menuItem.id === menuItemId
          ? { ...item, quantity }
          : item
      ),
    });
  },

  updateItemNotes: (menuItemId: string, notes: string) => {
    set({
      items: get().items.map(item =>
        item.menuItem.id === menuItemId
          ? { ...item, notes }
          : item
      ),
    });
  },

  setPeopleCount: (count: number) => {
    const safe = Math.max(1, Math.min(20, Math.floor(count || 1)));
    set({ peopleCount: safe });
  },

  incrementPeople: () => {
    const next = get().peopleCount + 1;
    get().setPeopleCount(next);
  },

  decrementPeople: () => {
    const next = get().peopleCount - 1;
    get().setPeopleCount(next);
  },

  clearCart: () => {
    set({ items: [], peopleCount: 1 });
  },

  getTotalAmount: () => {
    return get().items.reduce(
      (total, item) => total + item.menuItem.price * item.quantity,
      0
    );
  },

  getItemCount: () => {
    return get().items.reduce((count, item) => count + item.quantity, 0);
  },

  getItemQuantity: (menuItemId: string) => {
    const item = get().items.find(item => item.menuItem.id === menuItemId);
    return item ? item.quantity : 0;
  },

  getFreeDeliveryLeft: () => {
    const total = get().getTotalAmount();
    if (total >= FREE_DELIVERY_THRESHOLD) return 0;
    return FREE_DELIVERY_THRESHOLD - total;
  },
}));
