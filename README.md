# 📚 BOOKVERSE

```
██████╗  ██████╗  ██████╗ ██╗  ██╗██╗   ██╗███████╗██████╗ ███████╗███████╗
██╔══██╗██╔═══██╗██╔═══██╗██║ ██╔╝██║   ██║██╔════╝██╔══██╗██╔════╝██╔════╝
██████╔╝██║   ██║██║   ██║█████╔╝ ██║   ██║█████╗  ██████╔╝███████╗█████╗
██╔══██╗██║   ██║██║   ██║██╔═██╗ ╚██╗ ██╔╝██╔══╝  ██╔══██╗╚════██║██╔══╝
██████╔╝╚██████╔╝╚██████╔╝██║  ██╗ ╚████╔╝ ███████╗██║  ██║███████║███████╗
╚═════╝  ╚═════╝  ╚═════╝ ╚═╝  ╚═╝  ╚═══╝  ╚══════╝╚═╝  ╚═╝╚══════╝╚══════╝
```

> **Читай. Делись. Открывай.**
> Социальная сеть для тех, кто любит книги.

---

![Python](https://img.shields.io/badge/Python-3.12-black?style=for-the-badge&logo=python&logoColor=white&labelColor=black)
![FastAPI](https://img.shields.io/badge/FastAPI-0.111-black?style=for-the-badge&logo=fastapi&logoColor=white&labelColor=black)
![React](https://img.shields.io/badge/React-18-black?style=for-the-badge&logo=react&logoColor=white&labelColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.4-black?style=for-the-badge&logo=typescript&logoColor=white&labelColor=black)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-black?style=for-the-badge&logo=postgresql&logoColor=white&labelColor=black)
![Docker](https://img.shields.io/badge/Docker-Compose-black?style=for-the-badge&logo=docker&logoColor=white&labelColor=black)

---

## ▌ЧТО ЭТО

**BookVerse** — это место, где книга является единицей контента.
Не текстовые посты, не фото — **именно книги**.

Каждое действие привязано к конкретной книге: ставишь оценку, пишешь рецензию, выделяешь цитату, добавляешь в список — и всё это видят твои подписчики.

```
┌─────────────────────────────────────────────────────────────────┐
│                                                                 │
│   Goodreads мёртв.  LiveLib перегружен.  Notion — не соцсеть.  │
│                                                                 │
│              BookVerse — простой, красивый, живой.              │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```


## ▌ФУНКЦИОНАЛ

```
╔══════════════════════╗  ╔══════════════════════╗  ╔══════════════════════╗
║  📚  ТРИ ПОЛКИ       ║  ║  ✍️  РЕЦЕНЗИИ        ║  ║  👥  ЛЕНТА          ║
╠══════════════════════╣  ╠══════════════════════╣  ╠══════════════════════╣
║ • Хочу прочитать     ║  ║ • Текстовые обзоры   ║  ║ • Активность друзей  ║
║ • Читаю сейчас       ║  ║ • Рейтинг 1–5 ★      ║  ║ • Без алгоритмов     ║
║ • Прочитано          ║  ║ • Лайки/комментарии  ║  ║ • Только живые люди  ║
║ • Drag & Drop        ║  ║ • Цитаты со стр.     ║  ║ • Cursor pagination  ║
╚══════════════════════╝  ╚══════════════════════╝  ╚══════════════════════╝

╔══════════════════════╗  ╔══════════════════════╗  ╔══════════════════════╗
║  📊  СТАТИСТИКА      ║  ║  🏅  ГЕЙМИФИКАЦИЯ    ║  ║  🔍  ПОИСК          ║
╠══════════════════════╣  ╠══════════════════════╣  ╠══════════════════════╣
║ • Книг за год/месяц  ║  ║ • Бейджи за достиж.  ║  ║ • Google Books API   ║
║ • GitHub-style грид  ║  ║ • Уровни читателя    ║  ║ • 1M+ книг           ║
║ • Топ жанров/авторов ║  ║ • 7 типов наград     ║  ║ • Поиск людей        ║
║ • График по месяцам  ║  ║ • Feed-события       ║  ║ • Кеш в PostgreSQL   ║
╚══════════════════════╝  ╚══════════════════════╝  ╚══════════════════════╝
```

---

## ▌СТЕК

### Backend
| Технология | Версия | Зачем |
|------------|--------|-------|
| **Python** | 3.12 | Язык |
| **FastAPI** | 0.111 | Async REST API |
| **SQLAlchemy** | 2.0 | ORM (async) |
| **PostgreSQL** | 16 | База данных |
| **Alembic** | 1.13 | Миграции |
| **Pydantic v2** | 2.7 | Валидация |
| **python-jose** | 3.3 | JWT токены |
| **passlib/bcrypt** | — | Хеш паролей |
| **httpx** | 0.27 | Google Books API |

### Frontend
| Технология | Версия | Зачем |
|------------|--------|-------|
| **React** | 18.3 | UI фреймворк |
| **TypeScript** | 5.4 | Типизация |
| **Vite** | 5.3 | Сборщик |
| **TailwindCSS** | 3.4 | Стили |
| **Zustand** | 4.5 | State management |
| **React Router** | v6 | Роутинг |
| **Axios** | 1.7 | HTTP клиент + JWT interceptor |
| **@hello-pangea/dnd** | 16.6 | Drag & Drop полки |
| **lucide-react** | 0.395 | Иконки |

---

## ▌АРХИТЕКТУРА

```
bookverse/
├── 🐳 docker-compose.yml
│
├── 🐍 backend/
│   ├── app/
│   │   ├── main.py              ← FastAPI app + CORS
│   │   ├── models/              ← 12 SQLAlchemy моделей
│   │   │   ├── user.py
│   │   │   ├── book.py
│   │   │   ├── user_book.py     ← полки (want/reading/finished)
│   │   │   ├── review.py
│   │   │   ├── quote.py
│   │   │   ├── follow.py
│   │   │   ├── like.py
│   │   │   ├── comment.py
│   │   │   ├── feed_event.py    ← fan-out events
│   │   │   ├── book_list.py
│   │   │   ├── badge.py
│   │   │   └── notification.py
│   │   ├── routers/             ← 9 роутеров
│   │   ├── schemas/             ← Pydantic v2
│   │   ├── services/
│   │   │   ├── google_books.py  ← поиск книг
│   │   │   ├── feed.py          ← создание событий
│   │   │   ├── badges.py        ← автовыдача бейджей
│   │   │   └── recommendations.py ← SQL коллаб. фильтр
│   │   └── seed.py              ← 5 юзеров, 20 книг, всё готово
│   └── alembic/                 ← миграции
│
└── ⚛️  frontend/
    └── src/
        ├── api/                 ← 10 API модулей + Axios interceptor
        ├── stores/              ← authStore + uiStore (Zustand)
        ├── components/
        │   ├── common/          ← Button, Input, Card, Modal, Toast...
        │   ├── layout/          ← Sidebar + MobileTabBar
        │   ├── landing/         ← Hero, Features, HowItWorks, CTA
        │   ├── books/           ← BookCard, ShelfView, BookSearch...
        │   ├── social/          ← FeedItem, ReviewCard, QuoteCard...
        │   └── profile/         ← ProfileHeader, ActivityGrid...
        └── pages/               ← 12 страниц
```

---

## ▌БЫСТРЫЙ СТАРТ

### Требования
- Docker + Docker Compose
- Свободные порты: **5173** (frontend), **8000** (backend), **5432** (postgres)

### Запуск

```bash
# 1. Клонируй репозиторий
git clone https://github.com/your-username/bookverse.git
cd bookverse

# 2. Запусти всё одной командой
docker-compose up --build

# 3. Открывай браузер
# Frontend  →  http://localhost:5173
# API docs  →  http://localhost:8000/docs
```

> База данных заполнится тестовыми данными автоматически при первом запуске.

### Тестовые аккаунты

| Username | Имя | Пароль |
|----------|-----|--------|
| `anna_reads` | Анна Книгина | `Test123!@` |
| `ivan_pages` | Иван Листов | `Test123!@` |
| `maria_lit` | Мария Словцова | `Test123!@` |
| `alex_books` | Алексей Томов | `Test123!@` |
| `daria_words` | Дарья Строкова | `Test123!@` |

---

## ▌API

Документация доступна по адресу `http://localhost:8000/docs` (Swagger UI).

```
POST   /api/auth/register        ← регистрация
POST   /api/auth/login           ← вход
POST   /api/auth/refresh         ← обновление токена
GET    /api/auth/me              ← текущий пользователь

GET    /api/books/search?q=      ← поиск через Google Books
POST   /api/books/shelf          ← добавить книгу на полку
PATCH  /api/books/shelf/:id      ← переместить / поставить оценку
GET    /api/books/shelf          ← моя полка

GET    /api/feed/                ← лента подписок
GET    /api/feed/user/:id        ← активность пользователя

GET    /api/stats/               ← статистика
GET    /api/stats/recommendations ← рекомендации

POST   /api/reviews/             ← написать рецензию
POST   /api/quotes/              ← добавить цитату
POST   /api/users/:id/follow     ← подписаться

GET    /api/notifications/       ← уведомления
GET    /api/notifications/unread-count
```

---

## ▌ДИЗАЙН

BookVerse построен в стиле **нео-брутализм** — вдохновлён [Gumroad](https://gumroad.com).

```css
/* Принципы дизайн-системы */

border:     3px solid #000;          /* толстые чёрные рамки везде */
box-shadow: 6px 6px 0px #000;        /* грубые смещённые тени */
border-radius: 0px;                  /* никаких скруглений */
font-family: 'Space Grotesk', 800;   /* жирные заголовки */

/* Акцентные цвета */
--coral:  #FF6B6B;    /* главный CTA */
--yellow: #FBBF24;    /* предупреждения, акценты */
--violet: #A78BFA;    /* вторичные действия */
--mint:   #34D399;    /* успех, "прочитано" */
--pink:   #F472B6;    /* лендинг, регистрация */

/* Hover-эффект кнопок — "вдавливание" */
button:hover {
  transform: translate(4px, 4px);
  box-shadow: none;
}
```

---

## ▌ФИЧИ В ДЕТАЛЯХ

<details>
<summary><b>🔐 Авторизация</b></summary>

- JWT: `access_token` (30 мин) + `refresh_token` (7 дней)
- Автоматический рефреш через Axios response interceptor
- bcrypt для хеширования паролей
- Визуальный индикатор сложности пароля при регистрации
- Валидация: минимум 8 символов, заглавная, строчная, цифра, спецсимвол

</details>

<details>
<summary><b>📚 Полки и Drag & Drop</b></summary>

- Три полки: `want` / `reading` / `finished`
- Drag & Drop через `@hello-pangea/dnd` (форк react-beautiful-dnd)
- При переносе в `finished` — автозаполнение `finished_at`
- Интерактивная звёздная оценка прямо на карточке
- Пересчёт `avg_rating` книги при каждой новой оценке

</details>

<details>
<summary><b>📰 Лента (Fan-out on write)</b></summary>

- Каждое действие создаёт `FeedEvent` с JSON-метаданными
- Лента строится через JOIN feed_events + follows
- Cursor-based пагинация (по `created_at`)
- Типы событий: `finished_book`, `wrote_review`, `added_quote`, `created_list`, `earned_badge`, `started_reading`

</details>

<details>
<summary><b>🏅 Бейджи</b></summary>

| Бейдж | Условие |
|-------|---------|
| 📖 Первая книга | 1 прочитанная книга |
| 📚 Книгоман | 10 книг |
| 🏛️ Библиофил | 50 книг |
| ✍️ Критик | 5 рецензий |
| 💬 Цитатник | 10 цитат |
| 🏃 Марафонец | 5 книг за 30 дней |
| 📋 Коллекционер | 3 списка |

</details>

<details>
<summary><b>🤝 Рекомендации (SQL коллаборативный фильтр)</b></summary>

```sql
-- Без AI. Чистая математика пересечений.
WITH my_liked AS (
    SELECT book_id FROM user_books
    WHERE user_id = :me AND rating >= 4
),
similar_users AS (
    SELECT user_id, COUNT(*) as overlap
    FROM user_books
    WHERE book_id IN (SELECT book_id FROM my_liked)
      AND rating >= 4 AND user_id != :me
    GROUP BY user_id HAVING COUNT(*) >= 1
)
SELECT book_id, SUM(overlap) as score
FROM user_books JOIN similar_users USING(user_id)
WHERE rating >= 4 AND book_id NOT IN (SELECT book_id FROM my_liked)
GROUP BY book_id ORDER BY score DESC LIMIT 10
```

</details>

---

## ▌РАЗРАБОТКА

```bash
# Только PostgreSQL в Docker
docker-compose up postgres

# Backend локально
cd backend
pip install -r requirements.txt
alembic upgrade head
python -m app.seed
uvicorn app.main:app --reload

# Frontend локально
cd frontend
npm install
npm run dev
```

### Переменные окружения

```env
# backend/.env
DATABASE_URL=postgresql+asyncpg://bookverse:bookverse_secret@localhost:5432/bookverse
SECRET_KEY=your-secret-key-min-32-chars
ACCESS_TOKEN_EXPIRE_MINUTES=30
REFRESH_TOKEN_EXPIRE_DAYS=7
CORS_ORIGINS=http://localhost:5173
```

---

## ▌ROADMAP

- [ ] WebSocket уведомления в реальном времени
- [ ] Книжные клубы с совместным чтением
- [ ] Экспорт статистики в PDF / PNG
- [ ] Мобильное приложение (React Native)
- [ ] Кастомные теги и фильтры полок
- [ ] Pro подписка (199₽/мес) — безлимит + расширенная аналитика
- [ ] OAuth (Google, VK)
- [ ] Импорт из Goodreads / LiveLib

---

## ▌ЛИЦЕНЗИЯ

```
MIT License — делай что хочешь, упоминай автора.
```

---

<div align="center">

**Сделано с ❤️ к книгам**

```
╔════════════════════════════════════╗
║  BOOKVERSE  ·  читай без границ   ║
╚════════════════════════════════════╝
```

</div>
