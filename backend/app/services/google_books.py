import httpx
from typing import Any


async def search_google_books(query: str, max_results: int = 10) -> list[dict]:
    url = "https://www.googleapis.com/books/v1/volumes"
    params = {"q": query, "maxResults": max_results, "langRestrict": "ru"}

    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            resp = await client.get(url, params=params)
            resp.raise_for_status()
            data = resp.json()
    except Exception:
        # Also try without language restrict for better results
        try:
            params_no_lang = {"q": query, "maxResults": max_results}
            async with httpx.AsyncClient(timeout=10.0) as client:
                resp = await client.get(url, params=params_no_lang)
                resp.raise_for_status()
                data = resp.json()
        except Exception:
            return []

    items = data.get("items", [])
    results = []
    for item in items:
        info = item.get("volumeInfo", {})
        image_links = info.get("imageLinks", {})
        cover = image_links.get("thumbnail") or image_links.get("smallThumbnail")
        if cover:
            cover = cover.replace("http://", "https://")

        isbn = None
        for identifier in info.get("industryIdentifiers", []):
            if identifier.get("type") == "ISBN_13":
                isbn = identifier.get("identifier")
                break

        year = None
        pub_date = info.get("publishedDate", "")
        if pub_date and len(pub_date) >= 4:
            try:
                year = int(pub_date[:4])
            except ValueError:
                pass

        authors = info.get("authors", [])
        author = authors[0] if authors else "Unknown"

        categories = info.get("categories", [])
        genre = categories[0] if categories else None

        results.append({
            "google_book_id": item.get("id"),
            "title": info.get("title", "Unknown Title"),
            "author": author,
            "cover_url": cover,
            "isbn": isbn,
            "year": year,
            "pages": info.get("pageCount"),
            "genre": genre,
            "description": info.get("description"),
        })

    return results
