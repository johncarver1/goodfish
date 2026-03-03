# Архитектура приложения

## Обзор

Приложение построено на принципах чистой архитектуры с четким разделением ответственности между слоями.

## Структура проекта

```
src/
├── components/          # UI компоненты (презентационный слой)
│   ├── LocationCard.tsx
│   ├── MenuItemCard.tsx
│   └── CartSummary.tsx
│
├── screens/             # Экраны приложения
│   ├── LocationSelectionScreen.tsx
│   ├── MenuScreen.tsx
│   └── CheckoutScreen.tsx
│
├── services/            # Бизнес-логика и внешние интеграции
│   ├── api.ts          # Основной API сервис
│   └── frontpad.ts     # Интеграция с FrontPad
│
├── store/              # Управление состоянием (Zustand)
│   ├── useCartStore.ts # Состояние корзины
│   └── useAppStore.ts  # Глобальное состояние приложения
│
├── types/              # TypeScript типы и интерфейсы
│   └── index.ts
│
├── utils/              # Вспомогательные функции
│   └── validation.ts
│
└── navigation/         # Конфигурация навигации
    └── AppNavigator.tsx
```

## Слои архитектуры

### 1. Presentation Layer (Компоненты и Экраны)

**Ответственность:**
- Отображение UI
- Обработка пользовательских действий
- Вызов действий из store

**Принципы:**
- Компоненты не содержат бизнес-логику
- Все данные приходят через props или store
- Компоненты переиспользуемые и независимые

### 2. Business Logic Layer (Сервисы)

**Ответственность:**
- Взаимодействие с API
- Трансформация данных
- Обработка ошибок

**Сервисы:**
- `apiService` - основной API клиент с mock fallback
- `frontPadService` - интеграция с FrontPad (с mock режимом)

### 3. State Management Layer (Store)

**Ответственность:**
- Управление глобальным состоянием
- Координация между компонентами
- Кэширование данных

**Stores:**
- `useCartStore` - состояние корзины (items, location, actions)
- `useAppStore` - глобальное состояние (locations, menu, orders)

### 4. Data Layer (Types)

**Ответственность:**
- Определение структуры данных
- Типобезопасность
- Контракты между слоями

## Потоки данных

### Создание заказа

```
User Action (CheckoutScreen)
    ↓
useAppStore.createOrder()
    ↓
apiService.createOrder() → Backend API
    ↓
frontPadService.sendOrder() → FrontPad API
    ↓
Update useAppStore.orders
    ↓
Clear useCartStore.items
    ↓
Navigate to Menu
```

### Загрузка меню

```
User Action (LocationSelectionScreen)
    ↓
useAppStore.selectLocation()
    ↓
apiService.getMenu() → Backend API (или mock)
    ↓
Update useAppStore.menu
    ↓
Render MenuScreen
```

## Интеграция с FrontPad

### Режимы работы

1. **Production режим** (с API ключом):
   - Заказы отправляются в реальный FrontPad API
   - Ошибки логируются, но не блокируют создание заказа

2. **Mock режим** (без API ключа):
   - Заказы сохраняются только локально
   - FrontPad не используется
   - Идеально для разработки и демо

### Конвертация данных

`frontPadService.convertToFrontPadFormat()` преобразует наш формат заказа в формат FrontPad API.

## Масштабируемость

### Добавление новых фич

1. **Новый экран:**
   - Создать компонент в `screens/`
   - Добавить в навигацию
   - При необходимости добавить типы

2. **Новая интеграция:**
   - Создать сервис в `services/`
   - Использовать в store или компонентах

3. **Новое состояние:**
   - Создать новый store или расширить существующий
   - Использовать Zustand для управления

### Расширение API

API сервис спроектирован для легкого расширения:
- Добавление новых методов не требует изменения существующих
- Mock данные позволяют разрабатывать без бэкенда
- Централизованная обработка ошибок

## Принципы проектирования

1. **Separation of Concerns** - каждый слой имеет свою ответственность
2. **Single Responsibility** - каждый модуль делает одну вещь
3. **Dependency Injection** - сервисы инжектируются, а не создаются внутри компонентов
4. **Type Safety** - TypeScript типы на всех уровнях
5. **Fail-Safe** - graceful degradation при ошибках (mock fallback)

## Тестирование

Архитектура позволяет легко тестировать:
- Компоненты - изолированно с mock данными
- Сервисы - unit тесты с mock HTTP
- Store - тестирование действий и состояния

## Будущие улучшения

1. **Кэширование** - добавить кэш для меню и точек
2. **Офлайн режим** - сохранение заказов локально
3. **Оптимистичные обновления** - улучшение UX
4. **Error boundaries** - обработка критических ошибок
5. **Analytics** - отслеживание действий пользователя
