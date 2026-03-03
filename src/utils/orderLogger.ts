/**
 * Структурированное логирование событий заказов (без внешних сервисов).
 * Упрощает отладку и анализ при высокой нагрузке.
 */

export type OrderLogType =
  | 'order_created'
  | 'order_send_start'
  | 'order_send_success'
  | 'order_send_error'
  | 'order_accepted'
  | 'order_queue_process';

export interface OrderLogPayload {
  type: OrderLogType;
  orderId?: string;
  uniqueOrderId?: string;
  timestamp: string;
  message?: string;
  error?: string;
  frontPadOrderId?: string;
}

function formatPayload(payload: OrderLogPayload): string {
  return `[OrderLog] ${payload.timestamp} ${payload.type} ${JSON.stringify({
    orderId: payload.orderId,
    uniqueOrderId: payload.uniqueOrderId,
    message: payload.message,
    error: payload.error,
    frontPadOrderId: payload.frontPadOrderId,
  })}`;
}

export const orderLogger = {
  created(orderId: string, uniqueOrderId: string): void {
    const payload: OrderLogPayload = {
      type: 'order_created',
      orderId,
      uniqueOrderId,
      timestamp: new Date().toISOString(),
    };
    console.log(formatPayload(payload));
  },

  sendStart(orderId: string, uniqueOrderId: string): void {
    const payload: OrderLogPayload = {
      type: 'order_send_start',
      orderId,
      uniqueOrderId,
      timestamp: new Date().toISOString(),
    };
    console.log(formatPayload(payload));
  },

  sendSuccess(orderId: string, uniqueOrderId: string, frontPadOrderId?: string): void {
    const payload: OrderLogPayload = {
      type: 'order_send_success',
      orderId,
      uniqueOrderId,
      timestamp: new Date().toISOString(),
      frontPadOrderId: frontPadOrderId ?? undefined,
    };
    console.log(formatPayload(payload));
  },

  sendError(orderId: string, uniqueOrderId: string, error: string): void {
    const payload: OrderLogPayload = {
      type: 'order_send_error',
      orderId,
      uniqueOrderId,
      timestamp: new Date().toISOString(),
      error,
    };
    console.warn(formatPayload(payload));
  },

  accepted(orderId: string, uniqueOrderId: string): void {
    const payload: OrderLogPayload = {
      type: 'order_accepted',
      orderId,
      uniqueOrderId,
      timestamp: new Date().toISOString(),
    };
    console.log(formatPayload(payload));
  },

  queueProcess(message: string, orderId?: string): void {
    const payload: OrderLogPayload = {
      type: 'order_queue_process',
      orderId,
      timestamp: new Date().toISOString(),
      message,
    };
    console.log(formatPayload(payload));
  },
};
