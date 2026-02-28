# 🧱 Инструкция по запуску сайта Minecraft-сервера

Это пошаговое руководство по развёртыванию сайта с нуля — как для локальной разработки, так и для продакшена.

---

## Содержание

1. [Требования](#1-требования)
2. [Структура проекта](#2-структура-проекта)
3. [Быстрый старт через Docker (рекомендуется)](#3-быстрый-старт-через-docker-рекомендуется)
4. [Настройка переменных окружения](#4-настройка-переменных-окружения)
5. [Настройка ВКонтакте-бота](#5-настройка-вконтакте-бота)
6. [Настройка Telegram-бота](#6-настройка-telegram-бота)
7. [Первый запуск и демо-данные](#7-первый-запуск-и-демо-данные)
8. [Установка Minecraft-плагина](#8-установка-minecraft-плагина)
9. [Настройка платежей YooKassa](#9-настройка-платежей-yookassa)
10. [Локальная разработка (без Docker)](#10-локальная-разработка-без-docker)
11. [Создание администратора](#11-создание-администратора)
12. [Возможные проблемы](#12-возможные-проблемы)

---

## 1. Требования

| Компонент | Версия |
|-----------|--------|
| Docker | 24+ |
| Docker Compose | v2 (встроен в Docker Desktop) |
| Node.js | 18+ (только для локальной разработки) |
| pnpm | 8+ (только для локальной разработки) |
| Java | 17+ (для сборки Minecraft-плагина) |
| Maven | 3.8+ (для сборки Minecraft-плагина) |

> **Проверка Docker:**
> ```bash
> docker --version          # Docker version 24.x.x
> docker compose version    # Docker Compose version v2.x.x
> ```

---

## 2. Структура проекта

```
Site/
├── apps/
│   ├── web/          # Next.js-фронтенд (порт 3000)
│   ├── api/          # NestJS-бэкенд (порт 3001)
│   └── mc-bridge/    # Плагин для Paper/Spigot (Java)
├── infra/
│   ├── docker-compose.yml
│   └── nginx/
│       └── nginx.conf   # Nginx-прокси (порт 80/443)
├── docs/
├── .env.example      # Шаблон переменных окружения
├── SETUP.md          # Этот файл
└── README.md
```

---

## 3. Быстрый старт через Docker (рекомендуется)

### Шаг 1 — Клонирование репозитория

```bash
git clone https://github.com/AlexanderVolk25/Site.git
cd Site
```

### Шаг 2 — Создание файла окружения

```bash
cp .env.example .env
```

Откройте `.env` и заполните **обязательные** переменные (см. раздел 4).

### Шаг 3 — Запуск всех сервисов

```bash
cd infra
docker compose up -d
```

Docker скачает образы и запустит:
- PostgreSQL 16
- Redis 7
- API (NestJS)
- Web (Next.js)
- Nginx (прокси)

Проверьте, что всё запустилось:

```bash
docker compose ps
```

Все сервисы должны иметь статус **running**.

### Шаг 4 — Применение миграций базы данных

```bash
docker compose exec api npx prisma migrate deploy
```

### Шаг 5 — Загрузка демо-данных (опционально)

```bash
docker compose exec api npx prisma db seed
```

Это создаст тестовые новости, товары магазина и промокод **WELCOME10** (скидка 10%).

### Шаг 6 — Открытие сайта

| Адрес | Что открывается |
|-------|----------------|
| http://localhost | Сайт через Nginx |
| http://localhost:3000 | Фронтенд напрямую |
| http://localhost:3001/api/docs | Swagger-документация API |

---

## 4. Настройка переменных окружения

Откройте файл `.env` и заполните следующие поля:

### Обязательные

```env
# База данных PostgreSQL
POSTGRES_PASSWORD=ваш_сложный_пароль
DATABASE_URL=postgresql://postgres:ваш_сложный_пароль@postgres:5432/minecraft_site

# JWT (ОБЯЗАТЕЛЬНО смените на случайную строку!)
JWT_SECRET=сюда_вставьте_случайную_строку_минимум_32_символа
NEXTAUTH_SECRET=сюда_вставьте_другую_случайную_строку

# Адрес API и сайта (ваш домен или localhost)
API_URL=https://ваш-домен.ru
WEB_URL=https://ваш-домен.ru

# Секрет для Minecraft-плагина (придумайте любой)
MC_BRIDGE_SECRET=секрет_плагина

# IP вашего Minecraft-сервера (отображается на сайте)
NEXT_PUBLIC_SERVER_IP=play.ваш-домен.ru
NEXT_PUBLIC_API_URL=https://ваш-домен.ru
```

### Для email-уведомлений (опционально)

```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=ваш@gmail.com
SMTP_PASS=пароль_приложения_gmail
SMTP_FROM=noreply@ваш-домен.ru
```

> **Подсказка для Gmail:** в настройках Google-аккаунта включите двухфакторную аутентификацию и создайте «Пароль приложения» (App Password).

### Ссылки на соцсети

```env
NEXT_PUBLIC_VK_URL=https://vk.com/ваша_группа
NEXT_PUBLIC_TELEGRAM_URL=https://t.me/ваш_канал
```

---

## 5. Настройка ВКонтакте-бота

Бот ВКонтакте используется для уведомлений о тикетах поддержки. Администратор может **ответить на тикет прямо из ВК** — ответ автоматически сохранится в системе.

### Шаг 1 — Создание сообщества ВКонтакте

1. Перейдите на https://vk.com/groups и создайте новую группу (или используйте существующую).
2. Зайдите в **Управление → Настройки → Работа с API**.

### Шаг 2 — Получение токена сообщества

1. В разделе **Ключи доступа** нажмите **Создать ключ**.
2. Включите разрешение **Сообщения**.
3. Скопируйте полученный токен и вставьте в `.env`:

```env
VK_BOT_TOKEN=vk1.a.xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

### Шаг 3 — Узнать VK_ADMIN_PEER_ID

`VK_ADMIN_PEER_ID` — это ID пользователя или беседы, **куда будут приходить уведомления**.

**Вариант А — личные сообщения от группы к администратору:**
1. Зайдите на свою страницу VK.
2. Ваш ID виден в адресной строке (например, `vk.com/id123456` → ID = `123456`).
3. Вставьте:
   ```env
   VK_ADMIN_PEER_ID=123456
   ```
   > ⚠️ Пользователь должен разрешить получение сообщений от сообщества (кнопка «Разрешить» в диалоге с группой).

**Вариант Б — беседа (групповой чат):**
1. Откройте нужную беседу ВКонтакте.
2. В адресной строке будет `vk.com/im?sel=cXXX` где XXX — номер беседы.
3. Вставьте `2000000000 + XXX`:
   ```env
   VK_ADMIN_PEER_ID=2000000001  # если беседа №1
   ```

### Шаг 4 — Получить VK_GROUP_ID

1. Откройте страницу управления группой.
2. ID группы виден в адресной строке: `vk.com/gXXXXXX` → `VK_GROUP_ID=XXXXXX`.

Или через API: https://api.vk.com/method/groups.getById?group_id=ИМЯ_ГРУППЫ&v=5.199

### Шаг 5 — Настройка Callback API (получение ответов из ВК)

Это нужно, чтобы ответы администратора в ВКонтакте автоматически появлялись в тикете.

1. В настройках группы перейдите в **Работа с API → Callback API**.
2. Версия API: **5.199**
3. В поле **Адрес сервера** введите:
   ```
   https://ваш-домен.ru/api/support/vk-callback
   ```
4. В поле **Секретный ключ** введите любую строку и скопируйте её в `.env`:
   ```env
   VK_CALLBACK_SECRET=ваш_секретный_ключ
   ```
5. Нажмите **Подтвердить** — VK пришлёт запрос на сервер и проверит ответ.

   > ⚠️ Для подтверждения нужно, чтобы сервер уже работал! Сначала запустите Docker, потом подтверждайте.

6. После подтверждения скопируйте **строку подтверждения** из настроек VK в `.env`:
   ```env
   VK_CONFIRMATION_STRING=abc123xyz
   ```

7. Включите тип событий **Входящие сообщения** (message_new).

8. Перезапустите API:
   ```bash
   docker compose restart api
   ```

### Как работают ответы из ВК

1. Пользователь создаёт тикет на сайте.
2. Бот отправляет сообщение в ВКонтакте с деталями тикета.
3. Администратор **отвечает на это сообщение** (функция «Ответить» в ВКонтакте).
4. Ответ автоматически сохраняется в тикете на сайте.

---

## 6. Настройка Telegram-бота

Telegram используется для уведомлений о новых тикетах (только входящие, без ответов).

### Шаг 1 — Создание бота

1. Напишите боту [@BotFather](https://t.me/BotFather) в Telegram.
2. Отправьте команду `/newbot` и следуйте инструкциям.
3. Скопируйте токен в `.env`:
   ```env
   TELEGRAM_BOT_TOKEN=1234567890:AAxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
   ```

### Шаг 2 — Получить Chat ID

**Вариант А — личные сообщения:**
1. Напишите вашему боту любое сообщение.
2. Откройте в браузере:
   ```
   https://api.telegram.org/bot<ВАШ_ТОКЕН>/getUpdates
   ```
3. Найдите поле `"chat":{"id":XXXXXXXXX}` — это ваш Chat ID:
   ```env
   TELEGRAM_CHAT_ID=XXXXXXXXX
   ```

**Вариант Б — группа или канал:**
1. Добавьте бота в группу/канал и дайте права администратора.
2. Используйте тот же метод `getUpdates` — ID группы будет отрицательным числом.

---

## 7. Первый запуск и демо-данные

После запуска Docker и миграций загрузите демо-данные:

```bash
cd infra
docker compose exec api npx prisma db seed
```

Будут созданы:
- Категории новостей: «Обновления», «События»
- 2 тестовые новости
- Категории магазина: «Привилегии», «Стартовые наборы»
- 3 товара: VIP (299₽), Premium (599₽), Стартовый набор (99₽)
- Промокод `WELCOME10` — скидка 10%

---

## 8. Установка Minecraft-плагина

### Шаг 1 — Сборка плагина

```bash
cd apps/mc-bridge
mvn clean package -DskipTests
```

Готовый файл будет в `target/mc-bridge-1.0.0.jar`.

### Шаг 2 — Установка на сервер

1. Скопируйте `mc-bridge-1.0.0.jar` в папку `plugins/` вашего Paper/Spigot-сервера.
2. Запустите или перезагрузите сервер (`/reload` или рестарт).

### Шаг 3 — Настройка плагина

Откройте `plugins/MCBridge/config.yml`:

```yaml
api:
  url: "https://ваш-домен.ru/api"
  secret: "значение_MC_BRIDGE_SECRET_из_env"
bridge:
  port: 8080      # порт встроенного HTTP-сервера плагина
  host: "0.0.0.0"
```

> ⚠️ Значение `secret` должно совпадать с `MC_BRIDGE_SECRET` в `.env`.

### Шаг 4 — Настройка MC_SERVER_HOST в .env

```env
MC_SERVER_HOST=IP_вашего_minecraft_сервера
MC_SERVER_PORT=8080  # порт HTTP-сервера плагина (не 25565!)
```

### Тест привязки аккаунта

1. Войдите на сайт и перейдите в **Личный кабинет**.
2. Нажмите **Получить код**.
3. Зайдите на Minecraft-сервер и введите:
   ```
   /link XXXXXXXX
   ```
4. Аккаунт будет привязан — ник отобразится в кабинете.

---

## 9. Настройка платежей YooKassa

1. Зарегистрируйтесь на [yookassa.ru](https://yookassa.ru) как ИП или самозанятый.
2. Создайте магазин и получите **Shop ID** и **Secret Key**.
3. Заполните `.env`:
   ```env
   YOOKASSA_SHOP_ID=123456
   YOOKASSA_SECRET_KEY=test_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
   ```
4. В личном кабинете YooKassa настройте **Webhook** (HTTP-уведомления):
   - URL: `https://ваш-домен.ru/api/payments/webhook`
   - Событие: `payment.succeeded`

---

## 10. Локальная разработка (без Docker)

Требуется Node.js 18+, pnpm 8+, запущенный PostgreSQL и Redis.

```bash
# Установка зависимостей
pnpm install

# Создать базу данных и применить схему
cd apps/api
npx prisma migrate dev --name init
npx prisma db seed

# Запуск всех сервисов одновременно (из корня)
cd ../..
pnpm dev
```

Или по отдельности:

```bash
# Терминал 1 — API
cd apps/api && pnpm dev

# Терминал 2 — Фронтенд
cd apps/web && pnpm dev
```

---

## 11. Создание администратора

1. Зарегистрируйтесь на сайте через `/auth/register`.
2. Выполните SQL-запрос:

```bash
# Через Docker
docker compose exec postgres psql -U postgres -d minecraft_site \
  -c "UPDATE users SET role = 'ADMIN' WHERE email = 'ваш@email.com';"

# Или через локальный psql
psql $DATABASE_URL \
  -c "UPDATE users SET role = 'ADMIN' WHERE email = 'ваш@email.com';"
```

3. Перезайдите на сайт — появится раздел `/admin`.

---

## 12. Возможные проблемы

### Сайт не открывается после `docker compose up -d`

```bash
# Посмотреть логи всех сервисов
docker compose logs

# Логи конкретного сервиса
docker compose logs api
docker compose logs web
docker compose logs nginx
```

### Ошибка подключения к базе данных

Убедитесь, что `DATABASE_URL` в `.env` совпадает с `POSTGRES_PASSWORD`:
```env
POSTGRES_PASSWORD=mypassword
DATABASE_URL=postgresql://postgres:mypassword@postgres:5432/minecraft_site
```

> В Docker-окружении хост базы данных — `postgres` (имя сервиса), **не** `localhost`.

### Пересборка после изменений кода

```bash
docker compose up -d --build
```

### Сброс базы данных

```bash
docker compose down -v      # удаляет контейнеры И тома с данными
docker compose up -d
docker compose exec api npx prisma migrate deploy
docker compose exec api npx prisma db seed
```

### Ошибка «Prisma Client not generated»

```bash
docker compose exec api npx prisma generate
docker compose restart api
```

### VK Callback не подтверждается

- Убедитесь, что `docker compose up -d` выполнен и API работает.
- Проверьте, что Nginx проксирует запросы на API: `https://домен.ru/api/...` → API-сервис.
- Убедитесь в правильности `VK_CONFIRMATION_STRING` и `VK_GROUP_ID` в `.env`.
- Проверьте логи: `docker compose logs api | grep vk`.

---

## Полезные команды

```bash
# Статус сервисов
docker compose ps

# Перезапустить один сервис
docker compose restart api

# Посмотреть логи в реальном времени
docker compose logs -f api

# Выполнить команду внутри контейнера
docker compose exec api sh

# Остановить всё (данные сохраняются)
docker compose down

# Остановить всё и удалить данные
docker compose down -v
```
