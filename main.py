from pathlib import Path
from typing import Optional

from fastapi import FastAPI, HTTPException, Query
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field


class BaseEntity:
    """Pilar inheritance: semua data utama dapat memiliki id."""

    def __init__(self, entity_id: int):
        self._id = entity_id

    @property
    def id(self) -> int:
        return self._id


class Book(BaseEntity):
    """Pilar encapsulation: data disimpan privat dan diakses melalui method."""

    def __init__(
        self,
        book_id: int,
        title: str,
        author: str,
        year: int,
        category: str,
    ):
        super().__init__(book_id)
        self.__title = title
        self.__author = author
        self.__year = year
        self.__category = category

    def update(self, title: str, author: str, year: int, category: str) -> None:
        self.__title = title
        self.__author = author
        self.__year = year
        self.__category = category

    def to_dict(self) -> dict:
        return {
            "id": self.id,
            "title": self.__title,
            "author": self.__author,
            "year": self.__year,
            "category": self.__category,
        }


class Library:
    """Menyimpan buku di dalam list dan menyediakan operasi dasar."""

    def __init__(self):
        self.__books: list[Book] = [
            Book(1, "Laskar Pelangi", "Andrea Hirata", 2005, "Novel"),
            Book(2, "Bumi", "Tere Liye", 2014, "Fantasi"),
            Book(3, "Logika Pemrograman", "R. N. Sutanto", 2022, "Teknologi"),
        ]
        self.__next_id = 4

    def get_all(self) -> list[dict]:
        return [book.to_dict() for book in self.__books]

    def get_by_id(self, book_id: int) -> Optional[dict]:
        for book in self.__books:
            if book.id == book_id:
                return book.to_dict()
        return None

    def search(self, keyword: str) -> list[dict]:
        keyword = keyword.lower().strip()
        if keyword == "":
            result = self.get_all()
        else:
            result = []
            for book in self.__books:
                data = book.to_dict()
                title = data["title"].lower()
                author = data["author"].lower()
                category = data["category"].lower()
                if keyword in title or keyword in author or keyword in category:
                    result.append(data)
        return result

    def add(self, title: str, author: str, year: int, category: str) -> dict:
        book = Book(self.__next_id, title, author, year, category)
        self.__books.append(book)
        self.__next_id += 1
        return book.to_dict()

    def update(
        self, book_id: int, title: str, author: str, year: int, category: str
    ) -> Optional[dict]:
        for book in self.__books:
            if book.id == book_id:
                book.update(title, author, year, category)
                return book.to_dict()
        return None

    def delete(self, book_id: int) -> bool:
        for index, book in enumerate(self.__books):
            if book.id == book_id:
                del self.__books[index]
                return True
        return False


class BookInput(BaseModel):
    title: str = Field(min_length=1, max_length=150)
    author: str = Field(min_length=1, max_length=100)
    year: int = Field(ge=1000, le=2100)
    category: str = Field(min_length=1, max_length=50)


library = Library()
app = FastAPI(title="Aplikasi Manajemen Perpustakaan")
static_dir = Path(__file__).parent / "static"
app.mount("/static", StaticFiles(directory=static_dir), name="static")


@app.exception_handler(HTTPException)
async def http_exception_handler(request, exc):
    from fastapi.responses import JSONResponse

    return JSONResponse(status_code=exc.status_code, content={"message": exc.detail})


@app.get("/")
def dashboard():
    return FileResponse(static_dir / "index.html")


@app.get("/books")
def book_list_page():
    return FileResponse(static_dir / "books.html")


@app.get("/books/new")
def create_book_page():
    return FileResponse(static_dir / "book-form.html")


@app.get("/books/{book_id}/edit")
def edit_book_page(book_id: int):
    if library.get_by_id(book_id) is None:
        raise HTTPException(status_code=404, detail="Buku tidak ditemukan")
    return FileResponse(static_dir / "book-form.html")


@app.get("/books/{book_id}")
def book_detail_page(book_id: int):
    if library.get_by_id(book_id) is None:
        raise HTTPException(status_code=404, detail="Buku tidak ditemukan")
    return FileResponse(static_dir / "book-detail.html")


@app.get("/api/dashboard")
def get_dashboard():
    try:
        books = library.get_all()
        return {"total_books": len(books), "books": books[:5]}
    except Exception as error:
        raise HTTPException(status_code=500, detail=f"Gagal memuat dashboard: {error}")


@app.get("/api/books")
def get_books(q: str = Query(default="", max_length=100)):
    try:
        if q.strip() == "":
            return {"message": "Daftar buku", "data": library.get_all()}
        return {"message": "Hasil pencarian", "data": library.search(q)}
    except Exception as error:
        raise HTTPException(status_code=500, detail=f"Gagal mencari buku: {error}")


@app.get("/api/books/{book_id}")
def get_book(book_id: int):
    try:
        book = library.get_by_id(book_id)
        if book is None:
            raise HTTPException(status_code=404, detail="Buku tidak ditemukan")
        return {"message": "Detail buku", "data": book}
    except HTTPException:
        raise
    except Exception as error:
        raise HTTPException(status_code=500, detail=f"Gagal mengambil detail buku: {error}")


@app.post("/api/books", status_code=201)
def create_book(book_input: BookInput):
    try:
        book = library.add(
            book_input.title.strip(),
            book_input.author.strip(),
            book_input.year,
            book_input.category.strip(),
        )
        return {"message": "Buku berhasil ditambahkan", "data": book}
    except Exception as error:
        raise HTTPException(status_code=500, detail=f"Gagal menambahkan buku: {error}")


@app.put("/api/books/{book_id}")
def update_book(book_id: int, book_input: BookInput):
    try:
        book = library.update(
            book_id,
            book_input.title.strip(),
            book_input.author.strip(),
            book_input.year,
            book_input.category.strip(),
        )
        if book is None:
            raise HTTPException(status_code=404, detail="Buku tidak ditemukan")
        return {"message": "Buku berhasil diubah", "data": book}
    except HTTPException:
        raise
    except Exception as error:
        raise HTTPException(status_code=500, detail=f"Gagal mengubah buku: {error}")


@app.delete("/api/books/{book_id}")
def delete_book(book_id: int):
    try:
        deleted = library.delete(book_id)
        if not deleted:
            raise HTTPException(status_code=404, detail="Buku tidak ditemukan")
        return {"message": "Buku berhasil dihapus"}
    except HTTPException:
        raise
    except Exception as error:
        raise HTTPException(status_code=500, detail=f"Gagal menghapus buku: {error}")
