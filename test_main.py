from fastapi.testclient import TestClient

from main import app


client = TestClient(app)


def test_dashboard():
    response = client.get("/api/dashboard")
    assert response.status_code == 200
    assert response.json()["total_books"] >= 3


def test_frontend_pages_are_separate():
    pages = [
        "/",
        "/books",
        "/books/new",
        "/books/1/edit",
        "/books/1",
    ]
    for path in pages:
        response = client.get(path)
        assert response.status_code == 200
        assert "text/html" in response.headers["content-type"]


def test_missing_book_pages_return_not_found():
    assert client.get("/books/99999").status_code == 404
    assert client.get("/books/99999/edit").status_code == 404


def test_get_all_books():
    response = client.get("/api/books")
    assert response.status_code == 200
    assert len(response.json()["data"]) >= 3


def test_create_update_delete_book():
    created = client.post(
        "/api/books",
        json={
            "title": "Buku Uji",
            "author": "Penguji",
            "year": 2026,
            "category": "Testing",
        },
    )
    assert created.status_code == 201
    book_id = created.json()["data"]["id"]

    updated = client.put(
        f"/api/books/{book_id}",
        json={
            "title": "Buku Uji Baru",
            "author": "Penguji",
            "year": 2026,
            "category": "Testing",
        },
    )
    assert updated.status_code == 200
    assert updated.json()["data"]["title"] == "Buku Uji Baru"

    detail = client.get(f"/api/books/{book_id}")
    assert detail.status_code == 200

    deleted = client.delete(f"/api/books/{book_id}")
    assert deleted.status_code == 200


def test_search():
    response = client.get("/api/books?q=teknologi")
    assert response.status_code == 200
    assert len(response.json()["data"]) >= 1


def test_not_found():
    response = client.get("/api/books/99999")
    assert response.status_code == 404
    assert response.json()["message"] == "Buku tidak ditemukan"


def test_validation_empty_title():
    response = client.post(
        "/api/books",
        json={"title": "", "author": "Pengarang", "year": 2026, "category": "Umum"},
    )
    assert response.status_code == 422
