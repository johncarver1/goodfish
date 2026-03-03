import { Order, FrontPadOrder } from '../types';

/** Таймаут запроса к CRM (мс). При недоступности CRM не блокируем пользователя. */
const SEND_ORDER_TIMEOUT_MS = 15000;

export type SendOrderResult =
  | { status: 'accepted'; frontPadOrderId: string | null }
  | { status: 'failed'; error: string };

/**
 * Сервис для интеграции с FrontPad
 *
 * FrontPad API документация: https://frontpad.ru/api/
 *
 * Для MVP:
 * - Если есть API ключи - используем реальный API
 * - Если нет - используем mock режим
 * - Таймаут и обработка отсутствия сети — заказ не теряется.
 */
class FrontPadService {
  private apiKey: string | null;
  private apiUrl: string;
  private isMockMode: boolean;

  constructor() {
    this.apiKey = process.env.EXPO_PUBLIC_FRONTPAD_API_KEY || null;
    this.apiUrl = process.env.EXPO_PUBLIC_FRONTPAD_API_URL || 'https://api.frontpad.ru';
    this.isMockMode = !this.apiKey;
  }

  /**
   * Отправка заказа в FrontPad.
   * Явный ответ: accepted | failed. Таймаут и отсутствие сети возвращают failed.
   *
   * @param order - Заказ из нашего приложения (должен содержать uniqueOrderId)
   * @returns accepted с ID заказа в CRM или failed с текстом ошибки
   */
  async sendOrder(order: Order): Promise<SendOrderResult> {
    if (this.isMockMode) {
      console.log('[FrontPad Mock] Заказ отправлен:', order.id, order.uniqueOrderId);
      return { status: 'accepted', frontPadOrderId: `mock-${Date.now()}` };
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), SEND_ORDER_TIMEOUT_MS);

    try {
      const frontPadOrder = this.convertToFrontPadFormat(order);

      const response = await fetch(`${this.apiUrl}/api/orders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify(frontPadOrder),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const body = await response.text();
        return {
          status: 'failed',
          error: `CRM ответил с ошибкой: ${response.status}${body ? ` — ${body.slice(0, 100)}` : ''}`,
        };
      }

      const data = await response.json();
      const frontPadOrderId = data.order_id ?? data.orderId ?? null;
      return { status: 'accepted', frontPadOrderId };
    } catch (error: unknown) {
      clearTimeout(timeoutId);

      const message = error instanceof Error ? error.message : String(error);
      const isNetwork =
        error instanceof TypeError ||
        message.includes('Network request failed') ||
        message.includes('Failed to fetch') ||
        message.includes('abort');
      const isTimeout = message.includes('abort') || (error as { name?: string })?.name === 'AbortError';

      const userMessage = isTimeout
        ? 'CRM не ответил вовремя. Заказ сохранён и будет отправлен автоматически.'
        : isNetwork
          ? 'Нет связи с сервером. Заказ сохранён и будет отправлен автоматически.'
          : `Ошибка отправки: ${message}`;

      return { status: 'failed', error: userMessage };
    }
  }

  /**
   * Конвертация нашего формата заказа в формат FrontPad (в т.ч. unique_order_id для дедупликации).
   */
  private convertToFrontPadFormat(order: Order): FrontPadOrder {
    return {
      unique_order_id: order.uniqueOrderId,
      location_id: order.locationId,
      items: order.items.map(item => ({
        id: item.menuItem.id,
        quantity: item.quantity,
        price: item.menuItem.price,
        comment: item.notes,
      })),
      customer: {
        name: order.customerName,
        phone: order.customerPhone,
        address: order.deliveryAddress,
      },
      comment: order.notes,
      delivery_time: order.deliveryTime,
    };
  }

  /**
   * Проверка статуса заказа в FrontPad
   */
  async getOrderStatus(frontPadOrderId: string): Promise<string> {
    if (this.isMockMode) {
      return 'confirmed';
    }

    try {
      const response = await fetch(`${this.apiUrl}/api/orders/${frontPadOrderId}`, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
        },
      });

      if (!response.ok) {
        throw new Error(`FrontPad API error: ${response.status}`);
      }

      const data = await response.json();
      return data.status;
    } catch (error) {
      console.error('Ошибка получения статуса заказа:', error);
      throw error;
    }
  }

  /**
   * Проверка доступности API
   */
  isAvailable(): boolean {
    return !this.isMockMode;
  }
}

export const frontPadService = new FrontPadService();
