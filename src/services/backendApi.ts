/**
 * API нашего бэкенда (Express + PostgreSQL).
 * Авторизация по токену, хранение в AsyncStorage.
 * СМС-коды: пока mock через smsAuth; при готовности бэкенда — вызов /auth/send-code и /auth/verify.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { User, Order, SavedAddress } from '../types';
import { requestCode, verifyCode } from './smsAuth';

const TOKEN_KEY = 'sushibar-token';
const BASE_URL = process.env.EXPO_PUBLIC_BACKEND_URL || 'http://localhost:3000';

async function getToken(): Promise<string | null> {
  try {
    return await AsyncStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

async function setToken(token: string): Promise<void> {
  try {
    await AsyncStorage.setItem(TOKEN_KEY, token);
  } catch {}
}

async function clearToken(): Promise<void> {
  try {
    await AsyncStorage.removeItem(TOKEN_KEY);
  } catch {}
}

async function request<T>(
  method: string,
  path: string,
  body?: unknown,
  useAuth = true
): Promise<T> {
  const token = useAuth ? await getToken() : null;
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (res.status === 204) return undefined as T;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
  return data as T;
}

function mockAuthResponse(phone: string, name: string): { token: string; user: User } {
  const user: User = {
    id: `user-${Date.now()}`,
    name,
    phone,
    createdAt: new Date().toISOString(),
  };
  return { token: `mock-${Date.now()}`, user };
}

export const backendApi = {
  getToken,
  setToken,
  clearToken,

  /** Отправить СМС-код на номер (mock или POST /auth/send-code) */
  async sendCode(phone: string): Promise<{ success: boolean; devCode?: string }> {
    try {
      return await request('POST', '/auth/send-code', { phone }, false);
    } catch {
      return requestCode(phone);
    }
  },

  /** Войти по коду из СМС: проверка кода, затем логин. При недоступности бэкенда — локальный пользователь. */
  async verifyAndLogin(phone: string, code: string): Promise<{ token: string; user: User }> {
    if (!verifyCode(phone, code)) {
      throw new Error('Неверный или истёкший код');
    }
    try {
      return await request('POST', '/auth/verify', { phone, code }, false);
    } catch {
      try {
        return await this.login(phone);
      } catch {
        return mockAuthResponse(phone, 'Гость');
      }
    }
  },

  /** Регистрация с проверкой кода. При недоступности бэкенда — локальный пользователь. */
  async verifyAndRegister(phone: string, code: string, name?: string): Promise<{ token: string; user: User }> {
    if (!verifyCode(phone, code)) {
      throw new Error('Неверный или истёкший код');
    }
    try {
      return await request('POST', '/auth/register', { phone, name, code }, false);
    } catch {
      try {
        return await this.register(phone, name);
      } catch {
        return mockAuthResponse(phone, name || 'Гость');
      }
    }
  },

  async login(phone: string): Promise<{ token: string; user: User }> {
    return request('POST', '/auth/login', { phone }, false);
  },

  async register(phone: string, name?: string): Promise<{ token: string; user: User }> {
    return request('POST', '/auth/register', { phone, name }, false);
  },

  async getMe(): Promise<User> {
    return request('GET', '/users/me');
  },

  async updateMe(patch: { name?: string; phone?: string }): Promise<User> {
    return request('PATCH', '/users/me', patch);
  },

  async getOrders(): Promise<Order[]> {
    const list = await request<Order[]>('GET', '/orders/me');
    return (list || []).map((o: Record<string, unknown>) => ({
      ...o,
      uniqueOrderId: (o.uniqueOrderId as string) || (o.id as string),
    })) as Order[];
  },

  async createOrder(order: Order): Promise<Order> {
    const payload = {
      id: order.id,
      uniqueOrderId: order.uniqueOrderId,
      locationId: order.locationId,
      items: order.items,
      customerName: order.customerName,
      customerPhone: order.customerPhone,
      deliveryAddress: order.deliveryAddress,
      deliveryTime: order.deliveryTime,
      totalAmount: order.totalAmount,
      status: order.status,
      syncError: order.syncError,
      notes: order.notes,
      paymentMethod: order.paymentMethod,
      fulfillmentType: order.fulfillmentType,
      pickupLocationId: order.pickupLocationId,
      peopleCount: order.peopleCount,
    };
    return request<Order>('POST', '/orders', payload);
  },

  async getAddresses(): Promise<SavedAddress[]> {
    const list = await request<SavedAddress[]>('GET', '/addresses/me');
    return list || [];
  },

  async addAddress(address: Omit<SavedAddress, 'id'>): Promise<SavedAddress> {
    return request<SavedAddress>('POST', '/addresses/me', address);
  },

  async removeAddress(id: string): Promise<void> {
    return request('DELETE', `/addresses/me/${id}`);
  },
};
