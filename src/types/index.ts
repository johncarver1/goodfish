// Основные типы данных для MVP

export interface Location {
  id: string;
  name: string;
  address: string;
  phone: string;
  workingHours: string;
  isActive: boolean;
}

export interface MenuCategory {
  id: string;
  name: string;
  order: number;
}

/** Стикер на карточке товара (как у Самоката) */
export type ProductSticker = 'hit' | 'deal' | 'new';

export interface MenuItem {
  id: string;
  name: string;
  description?: string;
  price: number;
  /** Старая цена (до скидки); при наличии показывается зачёркнутой, текущая price — акцентом */
  oldPrice?: number;
  categoryId: string;
  imageUrl?: string;
  isAvailable: boolean;
  weight?: string; // "200г", "300г" и т.д.
  /** Стикер: 🔥 Хит, 💰 Выгодно, 🆕 Новинка */
  sticker?: ProductSticker;
}

export interface CartItem {
  menuItem: MenuItem;
  quantity: number;
  notes?: string; // Комментарии к блюду
}

export interface User {
  id: string;
  name: string;
  phone: string;
  createdAt: string;
}

/** Сохранённый адрес доставки (личный кабинет) */
export interface SavedAddress {
  id: string;
  street: string;
  house: string;
  entrance?: string;
  floor?: string;
  apartment?: string;
  /** Краткое название, например "Дом", "Офис" */
  label?: string;
}

export type PaymentMethod = 'card_on_delivery' | 'sbp' | 'cash_on_delivery';
export type FulfillmentType = 'delivery' | 'pickup';

export interface Order {
  id: string;
  /** UUID заказа — защита от дубликатов при повторной отправке */
  uniqueOrderId: string;
  locationId: string;
  items: CartItem[];
  customerName: string;
  customerPhone: string;
  deliveryAddress: string;
  deliveryTime?: string; // Желаемое время доставки
  totalAmount: number;
  status: OrderStatus;
  createdAt: string;
  notes?: string; // Общие комментарии к заказу
  /** Сообщение об ошибке синхронизации с CRM (при status === SYNC_ERROR) */
  syncError?: string;

  // MVP business fields (готово для выноса на backend позже)
  paymentMethod?: PaymentMethod;
  fulfillmentType?: FulfillmentType;
  pickupLocationId?: string; // если самовывоз
  peopleCount?: number;
  /** Промокод, введённый при оформлении */
  promoCode?: string;
}

export enum OrderStatus {
  /** Заказ создан локально, ожидает отправки в CRM */
  PENDING = 'pending',
  /** Отправлен в CRM, ожидание ответа */
  SENT = 'sent',
  /** CRM принял заказ */
  ACCEPTED = 'accepted',
  /** Ошибка отправки (сеть, timeout, отказ CRM) */
  SYNC_ERROR = 'error',
  // Статусы жизненного цикла (от CRM / отображение)
  CONFIRMED = 'confirmed',
  PREPARING = 'preparing',
  READY = 'ready',
  DELIVERING = 'delivering',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}

export interface FrontPadOrder {
  /** Уникальный ID заказа — проверка на дубликаты при повторной отправке */
  unique_order_id?: string;
  location_id: string;
  items: Array<{
    id: string;
    quantity: number;
    price: number;
    comment?: string;
  }>;
  customer: {
    name: string;
    phone: string;
    address: string;
  };
  comment?: string;
  delivery_time?: string;
}
