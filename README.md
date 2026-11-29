# Aplikasi Manajemen Perpustakaan

Aplikasi sederhana berbasis Python dan FastAPI untuk mengelola buku menggunakan List dan Dictionary. Frontend menggunakan HTML, CSS, dan JavaScript. Dashboard, daftar buku, formulir, dan detail buku tersedia di halaman terpisah.

## Fitur

- Dashboard total buku
- Daftar dan pencarian buku
- Tambah buku
- Ubah buku
- Hapus buku
- Detail buku

## Halaman aplikasi

- Dashboard: `/`
- Daftar dan pencarian buku: `/books`
- Tambah buku: `/books/new`
- Ubah buku: `/books/{id}/edit`
- Detail buku: `/books/{id}`

Penghapusan buku tersedia sebagai aksi pada daftar buku.

## Struktur proyek

```text
main.py
static/
  index.html
  books.html
  book-form.html
  book-detail.html
  style.css
  app.js
requirements.txt
Dockerfile
test_main.py
README.md
```

## Menjalankan secara lokal

### Python

```bash
python -m pip install -r requirements.txt
python -m uvicorn main:app --reload
```

Buka `http://localhost:8000`.

### Docker

```bash
docker build -t perpustakaan .
docker run --rm -p 8000:8000 perpustakaan
```

Buka `http://localhost:8000`.

## Pengujian

```bash
python -m pip install pytest httpx
python -m pytest -q
```

## Endpoint API

| Method | Endpoint | Fungsi |
|---|---|---|
| GET | `/api/dashboard` | Ringkasan dashboard |
| GET | `/api/books` | Semua buku |
| GET | `/api/books?q=kata` | Cari buku |
| GET | `/api/books/{id}` | Detail buku |
| POST | `/api/books` | Tambah buku |
| PUT | `/api/books/{id}` | Ubah buku |
| DELETE | `/api/books/{id}` | Hapus buku |

Contoh JSON untuk POST dan PUT:

```json
{
  "title": "Contoh Buku",
  "author": "Nama Pengarang",
  "year": 2024,
  "category": "Teknologi"
}
```

Dokumentasi API otomatis tersedia di `http://localhost:8000/docs`.

## Repository dan Docker Hub/GitHub

1. Buat repository publik di GitHub.
2. Jalankan `git init`, `git add`, dan `git commit`.
3. Tambahkan remote:
   ```bash
   git remote add origin https://github.com/USERNAME/perpustakaan.git
   git branch -M main
   git push -u origin main
   ```

## Checklist rubrik

- [x] Variabel dan tipe data
- [x] Operator aritmatika, logika, dan perbandingan
- [x] If-else
- [x] For atau while
- [x] Function dan method
- [x] List dan Dictionary
- [x] Encapsulation pada atribut privat `Book`
- [x] Inheritance: `Book` mewarisi `BaseEntity`
- [x] REST API GET, POST, PUT, dan DELETE
- [x] Validasi Pydantic dan pesan error
- [x] HTTP status 404, 422, dan 500
- [x] Frontend HTML, CSS, dan JavaScript
- [x] Dockerfile dan Docker build/run
- [x] README dan dokumentasi API
