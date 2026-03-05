"""
Seed script — runs once if DB is empty.
"""
import asyncio
import sys
from datetime import date, datetime, timedelta, timezone
from app.database import AsyncSessionLocal, engine
from app.models import *
from app.utils import hash_password
from sqlalchemy import select, text
import random


BOOKS_DATA = [
    {"title": "Мастер и Маргарита", "author": "Михаил Булгаков", "year": 1967, "pages": 480, "genre": "Фантастика", "description": "Роман о дьяволе, посетившем Москву 30-х годов."},
    {"title": "1984", "author": "Джордж Оруэлл", "year": 1949, "pages": 328, "genre": "Антиутопия", "description": "Мрачное видение тоталитарного общества будущего."},
    {"title": "Преступление и наказание", "author": "Фёдор Достоевский", "year": 1866, "pages": 608, "genre": "Классика", "description": "История Раскольникова и его преступления."},
    {"title": "Маленький принц", "author": "Антуан де Сент-Экзюпери", "year": 1943, "pages": 96, "genre": "Сказка", "description": "Философская сказка о маленьком принце."},
    {"title": "Гарри Поттер и философский камень", "author": "Дж.К. Роулинг", "year": 1997, "pages": 309, "genre": "Фэнтези", "description": "Первая книга о мальчике-волшебнике."},
    {"title": "Война и мир", "author": "Лев Толстой", "year": 1869, "pages": 1225, "genre": "Классика", "description": "Эпопея о России эпохи наполеоновских войн."},
    {"title": "Три товарища", "author": "Эрих Мария Ремарк", "year": 1936, "pages": 464, "genre": "Проза", "description": "История дружбы и любви в послевоенной Германии."},
    {"title": "Сапиенс", "author": "Юваль Ной Харари", "year": 2011, "pages": 443, "genre": "Нон-фикшн", "description": "Краткая история человечества."},
    {"title": "Думай медленно... решай быстро", "author": "Даниэль Канеман", "year": 2011, "pages": 499, "genre": "Психология", "description": "О двух системах мышления человека."},
    {"title": "Цветы для Элджернона", "author": "Дэниел Киз", "year": 1966, "pages": 216, "genre": "Фантастика", "description": "История умственно отсталого Чарли, ставшего гением."},
    {"title": "Вино из одуванчиков", "author": "Рэй Брэдбери", "year": 1957, "pages": 260, "genre": "Проза", "description": "Лето двенадцатилетнего Дугласа Сполдинга."},
    {"title": "Над пропастью во ржи", "author": "Джером Сэлинджер", "year": 1951, "pages": 214, "genre": "Классика", "description": "История Холдена Колфилда."},
    {"title": "Атлант расправил плечи", "author": "Айн Рэнд", "year": 1957, "pages": 1168, "genre": "Философия", "description": "Философский роман об объективизме."},
    {"title": "Шантарам", "author": "Грегори Дэвид Робертс", "year": 2003, "pages": 944, "genre": "Приключения", "description": "История австралийского беглеца в Индии."},
    {"title": "Портрет Дориана Грея", "author": "Оскар Уайльд", "year": 1890, "pages": 253, "genre": "Классика", "description": "История о вечной молодости и морали."},
    {"title": "Алхимик", "author": "Пауло Коэльо", "year": 1988, "pages": 208, "genre": "Философия", "description": "Притча о поиске своего предназначения."},
    {"title": "Великий Гэтсби", "author": "Фрэнсис Скотт Фицджеральд", "year": 1925, "pages": 180, "genre": "Классика", "description": "История богача Гэтсби и его несбыточной мечты."},
    {"title": "451 градус по Фаренгейту", "author": "Рэй Брэдбери", "year": 1953, "pages": 256, "genre": "Антиутопия", "description": "Мир, где книги под запретом."},
    {"title": "Евгений Онегин", "author": "Александр Пушкин", "year": 1833, "pages": 224, "genre": "Классика", "description": "Роман в стихах — энциклопедия русской жизни."},
    {"title": "Дюна", "author": "Фрэнк Герберт", "year": 1965, "pages": 688, "genre": "Фантастика", "description": "Эпическая сага о пустынной планете Арракис."},
]

USERS_DATA = [
    {"first_name": "Анна", "last_name": "Книгина", "username": "anna_reads", "email": "anna@bookverse.app"},
    {"first_name": "Иван", "last_name": "Листов", "username": "ivan_pages", "email": "ivan@bookverse.app"},
    {"first_name": "Мария", "last_name": "Словцова", "username": "maria_lit", "email": "maria@bookverse.app"},
    {"first_name": "Алексей", "last_name": "Томов", "username": "alex_books", "email": "alex@bookverse.app"},
    {"first_name": "Дарья", "last_name": "Строкова", "username": "daria_words", "email": "daria@bookverse.app"},
]

BADGES_DATA = [
    {"name": "Первая книга", "description": "Прочитал первую книгу", "icon": "📖", "criteria_type": "finished_count", "criteria_value": 1},
    {"name": "Книгоман", "description": "Прочитал 10 книг", "icon": "📚", "criteria_type": "finished_count", "criteria_value": 10},
    {"name": "Библиофил", "description": "Прочитал 50 книг", "icon": "🏛️", "criteria_type": "finished_count", "criteria_value": 50},
    {"name": "Критик", "description": "Написал 5 рецензий", "icon": "✍️", "criteria_type": "reviews_count", "criteria_value": 5},
    {"name": "Цитатник", "description": "Добавил 10 цитат", "icon": "💬", "criteria_type": "quotes_count", "criteria_value": 10},
    {"name": "Марафонец", "description": "5 книг за 30 дней", "icon": "🏃", "criteria_type": "finished_last_30_days", "criteria_value": 5},
    {"name": "Коллекционер", "description": "Создал 3 списка", "icon": "📋", "criteria_type": "lists_count", "criteria_value": 3},
]

REVIEWS_DATA = [
    ("Мастер и Маргарита", "anna_reads", 5, "Шедевр русской литературы! Булгаков создал настоящую магию. История Воланда и его свиты переплетается с историей любви Мастера и Маргариты — это просто невероятно."),
    ("1984", "ivan_pages", 5, "Пугающая и актуальная книга. Оруэлл предвидел многое. Читается на одном дыхании, несмотря на мрачность."),
    ("Цветы для Элджернона", "maria_lit", 5, "Одна из самых пронзительных книг, что я читала. Дневник Чарли разрывает душу. Слёзы к концу неизбежны."),
    ("Сапиенс", "alex_books", 4, "Отличная научпоп книга. Харари умеет объяснять сложные вещи просто. Некоторые выводы спорные, но читать интересно."),
    ("Алхимик", "daria_words", 4, "Красивая притча о том, что нужно следовать своей мечте. Простой язык, глубокий смысл. Перечитываю раз в год."),
    ("Три товарища", "anna_reads", 5, "Ремарк — это боль и красота одновременно. 'Три товарища' — моя любимая книга о дружбе и потере."),
    ("Великий Гэтсби", "ivan_pages", 4, "Красивый, но грустный роман. Фицджеральд передаёт атмосферу 20-х идеально. Гэтсби — трагическая фигура."),
    ("Дюна", "alex_books", 5, "Лучшая научная фантастика всех времён. Герберт создал целый мир со своей экологией, религией и политикой."),
    ("Маленький принц", "daria_words", 5, "Эту книгу нужно читать и в детстве, и во взрослом возрасте. Каждый раз открываешь что-то новое."),
    ("Преступление и наказание", "maria_lit", 5, "Достоевский — гений психологического анализа. Следишь за Раскольниковым с ужасом и сочувствием одновременно."),
]

QUOTES_DATA = [
    ("Мастер и Маргарита", "anna_reads", "Трусость — главный из пороков.", 17),
    ("1984", "ivan_pages", "Война — это мир. Свобода — это рабство. Незнание — сила.", 4),
    ("Маленький принц", "daria_words", "Зорко одно лишь сердце. Самого главного глазами не увидишь.", 87),
    ("Алхимик", "daria_words", "Когда ты чего-нибудь хочешь, вся Вселенная будет способствовать тому, чтобы желание твоё сбылось.", 22),
    ("Три товарища", "anna_reads", "Любить — значит видеть человека таким, каким его задумал Бог.", 156),
    ("Сапиенс", "alex_books", "Деньги — самая универсальная и наиболее эффективная система взаимного доверия.", 201),
    ("Цветы для Элджернона", "maria_lit", "Интеллект без воображения — страшная вещь.", 89),
    ("Дюна", "alex_books", "Я не боюсь. Страх убивает разум.", 8),
    ("Преступление и наказание", "maria_lit", "Боль и страдание всегда обязательны для широкого сознания и глубокого сердца.", 210),
    ("Великий Гэтсби", "ivan_pages", "Так мы и плывём вперёд, против течения, и нас всё время сносит обратно — в прошлое.", 180),
    ("451 градус по Фаренгейту", "anna_reads", "Книги — это зеркала: в них можно увидеть только то, что у тебя уже есть внутри.", 34),
    ("Вино из одуванчиков", "ivan_pages", "Лето — это самостоятельное существительное, а не прилагательное.", 12),
]


async def seed():
    async with AsyncSessionLocal() as db:
        # Check if already seeded
        result = await db.execute(select(User).limit(1))
        if result.scalar_one_or_none():
            print("Database already seeded, skipping.")
            return

        print("Seeding database...")

        # Create badges
        badge_objs = {}
        for bd in BADGES_DATA:
            badge = Badge(**bd)
            db.add(badge)
            await db.flush()
            badge_objs[bd["name"]] = badge

        # Create books
        book_objs = {}
        for i, bd in enumerate(BOOKS_DATA):
            title_encoded = bd["title"].replace(" ", "+")
            cover_url = f"https://placehold.co/128x192/e8d5b7/333333?text={title_encoded[:15]}"
            book = Book(
                title=bd["title"],
                author=bd["author"],
                year=bd["year"],
                pages=bd["pages"],
                genre=bd["genre"],
                description=bd["description"],
                cover_url=cover_url,
                avg_rating=round(3.5 + random.random() * 1.5, 1),
                ratings_count=random.randint(5, 50),
            )
            db.add(book)
            await db.flush()
            book_objs[bd["title"]] = book

        # Create users
        user_objs = {}
        password_hash = hash_password("Test123!@")
        for ud in USERS_DATA:
            user = User(
                first_name=ud["first_name"],
                last_name=ud["last_name"],
                username=ud["username"],
                email=ud["email"],
                password_hash=password_hash,
                bio=f"Люблю читать книги. Особенно классику и современную литературу.",
                level=2,
            )
            db.add(user)
            await db.flush()
            user_objs[ud["username"]] = user

        # Create follows (mesh)
        follow_pairs = [
            ("anna_reads", "ivan_pages"),
            ("anna_reads", "maria_lit"),
            ("ivan_pages", "anna_reads"),
            ("ivan_pages", "alex_books"),
            ("maria_lit", "anna_reads"),
            ("maria_lit", "daria_words"),
            ("alex_books", "ivan_pages"),
            ("alex_books", "daria_words"),
            ("daria_words", "anna_reads"),
            ("daria_words", "maria_lit"),
        ]
        for follower_name, following_name in follow_pairs:
            follow = Follow(
                follower_id=user_objs[follower_name].id,
                following_id=user_objs[following_name].id,
            )
            db.add(follow)

        await db.flush()

        # Add books to shelves
        shelf_assignments = [
            ("anna_reads", "Мастер и Маргарита", "finished", 5),
            ("anna_reads", "Три товарища", "finished", 5),
            ("anna_reads", "451 градус по Фаренгейту", "finished", 4),
            ("anna_reads", "Маленький принц", "finished", 5),
            ("anna_reads", "1984", "reading", None),
            ("anna_reads", "Дюна", "want", None),
            ("ivan_pages", "1984", "finished", 5),
            ("ivan_pages", "Великий Гэтсби", "finished", 4),
            ("ivan_pages", "Вино из одуванчиков", "finished", 4),
            ("ivan_pages", "Сапиенс", "reading", None),
            ("ivan_pages", "Преступление и наказание", "want", None),
            ("maria_lit", "Цветы для Элджернона", "finished", 5),
            ("maria_lit", "Преступление и наказание", "finished", 5),
            ("maria_lit", "Война и мир", "finished", 4),
            ("maria_lit", "Маленький принц", "finished", 5),
            ("maria_lit", "Алхимик", "reading", None),
            ("alex_books", "Сапиенс", "finished", 4),
            ("alex_books", "Думай медленно... решай быстро", "finished", 4),
            ("alex_books", "Дюна", "finished", 5),
            ("alex_books", "Атлант расправил плечи", "finished", 3),
            ("alex_books", "Шантарам", "reading", None),
            ("daria_words", "Алхимик", "finished", 4),
            ("daria_words", "Маленький принц", "finished", 5),
            ("daria_words", "Портрет Дориана Грея", "finished", 4),
            ("daria_words", "Гарри Поттер и философский камень", "finished", 5),
            ("daria_words", "Три товарища", "want", None),
        ]

        today = date.today()
        for username, book_title, shelf_name, rating in shelf_assignments:
            user = user_objs[username]
            book = book_objs[book_title]
            days_ago = random.randint(1, 365)
            finished_date = (today - timedelta(days=days_ago)) if shelf_name == "finished" else None
            ub = UserBook(
                user_id=user.id,
                book_id=book.id,
                shelf=ShelfType(shelf_name),
                rating=rating,
                started_at=(today - timedelta(days=days_ago + random.randint(5, 30))) if shelf_name in ("finished", "reading") else None,
                finished_at=finished_date,
            )
            db.add(ub)
            if shelf_name == "finished":
                event = FeedEvent(
                    user_id=user.id,
                    event_type=FeedEventType.finished_book,
                    target_type="book",
                    target_id=book.id,
                    metadata_={"book_title": book.title, "cover_url": book.cover_url, "book_id": book.id, "rating": rating},
                )
                db.add(event)

        await db.flush()

        # Update book ratings
        for book_title, book in book_objs.items():
            ratings = [r for u, bt, s, r in shelf_assignments if bt == book_title and r is not None]
            if ratings:
                book.avg_rating = round(sum(ratings) / len(ratings), 2)
                book.ratings_count = len(ratings)

        await db.flush()

        # Create reviews
        for book_title, username, rating, content in REVIEWS_DATA:
            user = user_objs[username]
            book = book_objs[book_title]
            review = Review(
                user_id=user.id,
                book_id=book.id,
                content=content,
                rating=rating,
                likes_count=random.randint(0, 15),
            )
            db.add(review)
            await db.flush()
            event = FeedEvent(
                user_id=user.id,
                event_type=FeedEventType.wrote_review,
                target_type="review",
                target_id=review.id,
                metadata_={"book_title": book.title, "cover_url": book.cover_url, "book_id": book.id, "rating": rating},
            )
            db.add(event)

        await db.flush()

        # Create quotes
        for book_title, username, content, page_number in QUOTES_DATA:
            user = user_objs[username]
            book = book_objs[book_title]
            quote = Quote(
                user_id=user.id,
                book_id=book.id,
                content=content,
                page_number=page_number,
                likes_count=random.randint(0, 10),
            )
            db.add(quote)
            await db.flush()
            event = FeedEvent(
                user_id=user.id,
                event_type=FeedEventType.added_quote,
                target_type="quote",
                target_id=quote.id,
                metadata_={"book_title": book.title, "cover_url": book.cover_url, "book_id": book.id, "quote_preview": content[:80]},
            )
            db.add(event)

        await db.flush()

        # Create lists
        lists_data = [
            ("anna_reads", "Любимые романы", "Книги, которые тронули до глубины души", ["Мастер и Маргарита", "Три товарища", "Цветы для Элджернона"]),
            ("ivan_pages", "Антиутопии", "Страшные, но важные книги", ["1984", "451 градус по Фаренгейту", "Дюна"]),
            ("alex_books", "Нон-фикшн мастриды", "Лучшие книги для самообразования", ["Сапиенс", "Думай медленно... решай быстро"]),
            ("daria_words", "Философские притчи", "Книги, меняющие мировоззрение", ["Алхимик", "Маленький принц", "Портрет Дориана Грея"]),
        ]

        for username, title, description, book_titles in lists_data:
            user = user_objs[username]
            lst = BookList(
                user_id=user.id,
                title=title,
                description=description,
                is_public=True,
                followers_count=random.randint(0, 20),
            )
            db.add(lst)
            await db.flush()

            for i, book_title in enumerate(book_titles):
                if book_title in book_objs:
                    lb = ListBook(list_id=lst.id, book_id=book_objs[book_title].id, position=i)
                    db.add(lb)

            event = FeedEvent(
                user_id=user.id,
                event_type=FeedEventType.created_list,
                target_type="list",
                target_id=lst.id,
                metadata_={"list_title": title},
            )
            db.add(event)

        await db.flush()

        # Award initial badges
        for username, user in user_objs.items():
            # Give "Первая книга" to users who finished books
            finished = sum(1 for u, bt, s, r in shelf_assignments if u == username and s == "finished")
            if finished >= 1:
                badge = badge_objs["Первая книга"]
                ub = UserBadge(user_id=user.id, badge_id=badge.id)
                db.add(ub)
            if finished >= 10:
                badge = badge_objs["Книгоман"]
                ub = UserBadge(user_id=user.id, badge_id=badge.id)
                db.add(ub)

        await db.commit()
        print("Database seeded successfully!")


if __name__ == "__main__":
    asyncio.run(seed())
