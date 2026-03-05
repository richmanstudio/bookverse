from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.routers import auth, users, books, reviews, quotes, comments, lists, feed, stats, notifications

app = FastAPI(title="BookVerse API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(users.router)
app.include_router(books.router)
app.include_router(reviews.router)
app.include_router(quotes.router)
app.include_router(comments.router)
app.include_router(lists.router)
app.include_router(feed.router)
app.include_router(stats.router)
app.include_router(notifications.router)


@app.get("/health")
async def health():
    return {"status": "ok"}
