from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, text
from app.models.book import Book


async def get_recommendations(db: AsyncSession, user_id: str) -> list[Book]:
    # Collaborative filter: find books rated >= 4 by users with similar taste
    sql = text("""
        WITH my_liked AS (
            SELECT book_id FROM user_books
            WHERE user_id = :user_id AND rating >= 4
        ),
        similar_users AS (
            SELECT ub.user_id, COUNT(*) as overlap
            FROM user_books ub
            WHERE ub.book_id IN (SELECT book_id FROM my_liked)
              AND ub.user_id != :user_id
              AND ub.rating >= 4
            GROUP BY ub.user_id
            HAVING COUNT(*) >= 1
        ),
        candidate_books AS (
            SELECT ub.book_id, SUM(su.overlap) as score
            FROM user_books ub
            JOIN similar_users su ON ub.user_id = su.user_id
            WHERE ub.rating >= 4
              AND ub.book_id NOT IN (
                  SELECT book_id FROM user_books WHERE user_id = :user_id
              )
            GROUP BY ub.book_id
            ORDER BY score DESC
            LIMIT 10
        )
        SELECT b.* FROM books b
        JOIN candidate_books cb ON b.id = cb.book_id
        ORDER BY cb.score DESC
    """)

    result = await db.execute(sql, {"user_id": user_id})
    rows = result.fetchall()

    if not rows:
        # Fallback: return top-rated books
        result = await db.execute(
            select(Book).where(Book.ratings_count > 0).order_by(Book.avg_rating.desc()).limit(10)
        )
        return list(result.scalars().all())

    book_ids = [row[0] for row in rows]
    result = await db.execute(select(Book).where(Book.id.in_(book_ids)))
    return list(result.scalars().all())
