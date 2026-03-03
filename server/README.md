# SushiBar Backend (Express + PostgreSQL)

Бэкенд хранит пользователей, заказы и сохранённые адреса в PostgreSQL. При повторном входе (в т.ч. после переустановки приложения) данные подтягиваются с сервера.

## Требования

- Node.js 18+
- PostgreSQL 14+

## Установка

```bash
cd server
npm install
```

## Настройка

1. Создайте базу данных:
   ```bash
   createdb sushibar
   ```

2. Скопируйте `.env.example` в `.env` и укажите строку подключения и секрет:
   ```
   DATABASE_URL=postgresql://user:password@localhost:5432/sushibar
   JWT_SECRET=ваш-секретный-ключ
   PORT=3000
   ```

3. Создайте таблицы:
   ```bash
   npm run init-db
   ```

## Запуск

```bash
npm start
# или с автоперезагрузкой:
npm run dev
```

API будет доступен по адресу `http://localhost:3000`.

## Эндпоинты

| Метод | Путь | Описание |
|-------|------|----------|
| GET | /health | Проверка работы сервера |
| POST | /auth/register | Регистрация/вход (phone, name?) → { token, user } |
| POST | /auth/login | Вход по телефону (phone) → { token, user } |
| GET | /users/me | Текущий пользователь (Authorization: Bearer &lt;token&gt;) |
| PATCH | /users/me | Обновить имя/телефон |
| GET | /orders/me | Список заказов пользователя |
| POST | /orders | Создать заказ (тело — заказ в формате приложения) |
| GET | /addresses/me | Список сохранённых адресов |
| POST | /addresses/me | Добавить адрес |
| DELETE | /addresses/me/:id | Удалить адрес |

## Приложение

В корне проекта в `.env` задайте:

```
EXPO_PUBLIC_BACKEND_URL=http://localhost:3000
```

Для устройства в одной сети с компьютером укажите IP компьютера вместо localhost (например `http://192.168.1.10:3000`).
