/**
 * Сервис отправки и проверки SMS-кода.
 * Сейчас — mock: код генерируется и хранится в памяти.
 * Для продакшена заменить на вызов бэкенда / SMS-шлюза.
 */

const CODE_LENGTH = 4;
const CODE_TTL_MS = 5 * 60 * 1000; // 5 минут

/** Один ключ для сохранения/проверки: 11 цифр, начинается с 7 (РФ) */
function normalizePhone(phone: string): string {
  let digits = phone.replace(/\D/g, '');
  if (digits.length === 10 && digits[0] === '9') {
    digits = '7' + digits;
  } else if (digits.length === 11 && (digits[0] === '8' || digits[0] === '7')) {
    digits = '7' + digits.slice(1);
  }
  return digits;
}

const pendingCodes = new Map<string, { code: string; expiresAt: number }>();

function generateCode(): string {
  let code = '';
  for (let i = 0; i < CODE_LENGTH; i++) {
    code += Math.floor(Math.random() * 10).toString();
  }
  return code;
}

/**
 * Запросить отправку кода на номер.
 * В mock-режиме код сохраняется в памяти; в __DEV__ возвращаем его для отображения в UI.
 */
export async function requestCode(phone: string): Promise<{ success: boolean; devCode?: string }> {
  const normalized = normalizePhone(phone);
  if (normalized.length < 10) {
    return { success: false };
  }
  const code = generateCode();
  pendingCodes.set(normalized, {
    code,
    expiresAt: Date.now() + CODE_TTL_MS,
  });
  // В реальности здесь вызов API бэкенда для отправки SMS
  return { success: true, devCode: __DEV__ ? code : undefined };
}

/**
 * Проверить введённый код.
 */
export function verifyCode(phone: string, code: string): boolean {
  const normalized = normalizePhone(phone);
  const stored = pendingCodes.get(normalized);
  if (!stored) return false;
  if (Date.now() > stored.expiresAt) {
    pendingCodes.delete(normalized);
    return false;
  }
  const codeDigits = code.replace(/\D/g, '');
  if (codeDigits.length !== CODE_LENGTH) return false;
  const ok = codeDigits === stored.code;
  if (ok) pendingCodes.delete(normalized);
  return ok;
}

export const CODE_LENGTH_EXPORT = CODE_LENGTH;
