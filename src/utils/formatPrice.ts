/**
 * Форматирование цены: пробелы между разрядами, например "1 290 ₽".
 */
export function formatPrice(price: number): string {
  return `${price.toLocaleString('ru-RU')} ₽`;
}
