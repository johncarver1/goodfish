import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Location, MenuCategory, MenuItem, Order, OrderStatus, SavedAddress, User } from '../types';
import { apiService } from '../services/api';
import { backendApi } from '../services/backendApi';
import { frontPadService, SendOrderResult } from '../services/frontpad';
import { generateUUID } from '../utils/uuid';
import { orderLogger } from '../utils/orderLogger';

/** Статусы заказов, ожидающих отправки в CRM (очередь). */
const SYNC_PENDING_STATUSES: OrderStatus[] = [OrderStatus.PENDING, OrderStatus.SYNC_ERROR];

interface AppState {
  locations: Location[];
  selectedLocation: Location | null;
  menu: {
    categories: MenuCategory[];
    items: MenuItem[];
  };
  orders: Order[];
  user: User | null;
  savedAddresses: SavedAddress[];
  isLoading: boolean;
  error: string | null;
  /** Идёт отправка одного заказа в CRM (очередь по одному). */
  isSendingOrder: boolean;

  loadLocations: () => Promise<void>;
  selectLocation: (locationId: string) => Promise<void>;
  /** Создать заказ локально (pending). Не отправляет в CRM. */
  createOrder: (orderData: Omit<Order, 'id' | 'uniqueOrderId' | 'status' | 'createdAt' | 'syncError'>) => Promise<Order>;
  /** Отправить заказ в CRM. Возвращает 'accepted' | 'failed', обновляет статус заказа. */
  trySendOrderToCrm: (order: Order) => Promise<'accepted' | 'failed'>;
  /** Обработать следующий заказ в очереди (один за раз). Вызывать после createOrder или при фокусе приложения. */
  processNextOrder: () => Promise<void>;
  updateOrderStatus: (orderId: string, status: OrderStatus, syncError?: string) => void;
  getOrdersToSync: () => Order[];
  setUser: (user: User) => void;
  /** Восстановить сессию по токену (загрузка user, заказов, адресов с бэкенда). */
  restoreSession: () => Promise<void>;
  /** Загрузить заказы и адреса с бэкенда (после логина/регистрации). */
  loadUserData: () => Promise<void>;
  updateUser: (patch: Partial<Pick<User, 'name' | 'phone'>>) => void;
  logout: () => void;
  clearError: () => void;
  addSavedAddress: (address: Omit<SavedAddress, 'id'>) => void;
  removeSavedAddress: (id: string) => void;
}

/** Обёртка над AsyncStorage: значение всегда сохраняем как строку (AsyncStorage принимает только string). */
const orderStorage = {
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
    } catch {
      // ignore
    }
  },
  removeItem: async (name: string): Promise<void> => {
    try {
      await AsyncStorage.removeItem(name);
    } catch {
      // ignore
    }
  },
};

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
  locations: [],
  selectedLocation: null,
  menu: {
    categories: [],
    items: [],
  },
  orders: [],
  user: null,
  savedAddresses: [],
  isLoading: false,
  error: null,
  isSendingOrder: false,

  loadLocations: async () => {
    set({ isLoading: true, error: null });
    try {
      const locations = await apiService.getLocations();
      set({ locations, isLoading: false });
    } catch (error) {
      set({
        error: 'Не удалось загрузить список точек',
        isLoading: false,
      });
    }
  },

  selectLocation: async (locationId: string) => {
    set({ isLoading: true, error: null });
    try {
      const location = get().locations.find(l => l.id === locationId);
      if (!location) {
        throw new Error('Точка не найдена');
      }

      const menu = await apiService.getMenu(locationId);
      
      set({
        selectedLocation: location,
        menu,
        isLoading: false,
      });
    } catch (error) {
      set({
        error: 'Не удалось загрузить меню',
        isLoading: false,
      });
    }
  },

  createOrder: async (orderData) => {
    set({ isLoading: true, error: null });
    try {
      const uniqueOrderId = generateUUID();
      const order: Order = {
        ...orderData,
        id: `order-${Date.now()}`,
        uniqueOrderId,
        status: OrderStatus.PENDING,
        createdAt: new Date().toISOString(),
      };

      set(state => ({
        orders: [...state.orders, order],
        isLoading: false,
      }));

      orderLogger.created(order.id, order.uniqueOrderId);
      if (get().user) {
        backendApi.createOrder(order).catch(() => {});
      }
      return order;
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Не удалось создать заказ';
      set({ error: message, isLoading: false });
      throw error;
    }
  },

  trySendOrderToCrm: async (order) => {
    if (!SYNC_PENDING_STATUSES.includes(order.status)) {
      return order.status === OrderStatus.ACCEPTED ? 'accepted' : 'failed';
    }

    orderLogger.sendStart(order.id, order.uniqueOrderId);

    set(state => ({
      orders: state.orders.map(o =>
        o.id === order.id ? { ...o, status: OrderStatus.SENT } : o
      ),
    }));

    const result: SendOrderResult = await frontPadService.sendOrder(order);

    if (result.status === 'accepted') {
      orderLogger.sendSuccess(order.id, order.uniqueOrderId, result.frontPadOrderId ?? undefined);
      orderLogger.accepted(order.id, order.uniqueOrderId);
      set(state => ({
        orders: state.orders.map(o =>
          o.id === order.id
            ? { ...o, status: OrderStatus.ACCEPTED, syncError: undefined }
            : o
        ),
      }));
      return 'accepted';
    }

    orderLogger.sendError(order.id, order.uniqueOrderId, result.error);
    set(state => ({
      orders: state.orders.map(o =>
        o.id === order.id
          ? { ...o, status: OrderStatus.SYNC_ERROR, syncError: result.error }
          : o
      ),
    }));
    return 'failed';
  },

  processNextOrder: async () => {
    if (get().isSendingOrder) return;
    const toSync = get().getOrdersToSync();
    if (toSync.length === 0) return;

    set({ isSendingOrder: true });
    try {
      const order = toSync[0];
      orderLogger.queueProcess('Обработка очереди', order.id);
      await get().trySendOrderToCrm(order);
    } finally {
      set({ isSendingOrder: false });
    }
  },

  updateOrderStatus: (orderId, status, syncError) => {
    set(state => ({
      orders: state.orders.map(o =>
        o.id === orderId
          ? { ...o, status, ...(syncError !== undefined && { syncError }) }
          : o
      ),
    }));
  },

  getOrdersToSync: () => {
    const orders = get().orders.filter(o => SYNC_PENDING_STATUSES.includes(o.status));
    return [...orders].sort(
      (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    );
  },


  setUser: (user) => {
    set({ user });
  },

  restoreSession: async () => {
    const token = await backendApi.getToken();
    if (!token) return;
    try {
      const user = await backendApi.getMe();
      const [orders, savedAddresses] = await Promise.all([
        backendApi.getOrders(),
        backendApi.getAddresses(),
      ]);
      set({ user, orders: orders || [], savedAddresses: savedAddresses || [] });
    } catch {
      await backendApi.clearToken();
      set({ user: null });
    }
  },

  loadUserData: async () => {
    try {
      const [orders, savedAddresses] = await Promise.all([
        backendApi.getOrders(),
        backendApi.getAddresses(),
      ]);
      set({ orders: orders || [], savedAddresses: savedAddresses || [] });
    } catch {
      // ignore
    }
  },

  updateUser: async (patch) => {
    const current = get().user;
    if (!current) return;
    const token = await backendApi.getToken();
    if (token) {
      try {
        const updated = await backendApi.updateMe(patch);
        set({ user: updated });
        return;
      } catch {
        // fallback to local
      }
    }
    set({ user: { ...current, ...patch } });
  },

  logout: () => {
    backendApi.clearToken();
    set({ user: null });
  },

  clearError: () => {
    set({ error: null });
  },

  addSavedAddress: async (address) => {
    const user = get().user;
    if (user) {
      try {
        const saved = await backendApi.addAddress(address);
        set(state => ({ savedAddresses: [...state.savedAddresses, saved] }));
        return;
      } catch {
        // fallback to local
      }
    }
    const id = `addr-${Date.now()}`;
    set(state => ({ savedAddresses: [...state.savedAddresses, { ...address, id }] }));
  },

  removeSavedAddress: async (id) => {
    const user = get().user;
    if (user) {
      try {
        await backendApi.removeAddress(id);
      } catch {
        // still remove locally
      }
    }
    set(state => ({ savedAddresses: state.savedAddresses.filter(a => a.id !== id) }));
  },
}),
    {
      name: 'sushibar-orders',
      partialize: (state) => ({ orders: state.orders }),
      storage: orderStorage,
      migrate: (persisted: unknown) => {
        const s = persisted as { orders?: Order[] };
        if (s?.orders?.length) {
          s.orders = s.orders.map(o => ({
            ...o,
            uniqueOrderId: (o as Order).uniqueOrderId ?? o.id,
          }));
        }
        return s as { orders: Order[] };
      },
    }
  )
);
