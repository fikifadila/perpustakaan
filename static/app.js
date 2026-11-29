const tableBody = document.getElementById("bookTable");
const emptyMessage = document.getElementById("emptyMessage");
const bookForm = document.getElementById("bookForm");
const detailModal = document.getElementById("detailModal");

async function api(url, options = {}) {
  const response = await fetch(url, options);
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || "Terjadi kesalahan");
  }
  return data;
}

function showBooks(books) {
  tableBody.innerHTML = "";
  if (books.length === 0) {
    emptyMessage.textContent = "Tidak ada buku.";
    return;
  }
  emptyMessage.textContent = "";

  for (const book of books) {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${escapeHtml(book.title)}</td>
      <td>${escapeHtml(book.author)}</td>
      <td>${book.year}</td>
      <td>${escapeHtml(book.category)}</td>
      <td>
        <button class="action-button" type="button" data-action="detail" data-id="${book.id}">Detail</button>
        <button class="action-button" type="button" data-action="edit" data-id="${book.id}">Ubah</button>
        <button class="delete-button" type="button" data-action="delete" data-id="${book.id}">Hapus</button>
      </td>`;
    tableBody.appendChild(row);
  }
}

function escapeHtml(value) {
  const element = document.createElement("div");
  element.textContent = value;
  return element.innerHTML;
}

async function loadBooks(query = "") {
  try {
    const url = query ? `/api/books?q=${encodeURIComponent(query)}` : "/api/books";
    const result = await api(url);
    showBooks(result.data);
  } catch (error) {
    alert(error.message);
  }
}

async function loadDashboard() {
  try {
    const result = await api("/api/dashboard");
    document.getElementById("totalBooks").textContent = result.total_books;
  } catch (error) {
    alert(error.message);
  }
}

async function showDetail(bookId) {
  try {
    const result = await api(`/api/books/${bookId}`);
    const book = result.data;
    document.getElementById("detailContent").innerHTML = `
      <p><strong>ID:</strong> ${book.id}</p>
      <p><strong>Judul:</strong> ${escapeHtml(book.title)}</p>
      <p><strong>Pengarang:</strong> ${escapeHtml(book.author)}</p>
      <p><strong>Tahun:</strong> ${book.year}</p>
      <p><strong>Kategori:</strong> ${escapeHtml(book.category)}</p>`;
    detailModal.hidden = false;
  } catch (error) {
    alert(error.message);
  }
}

async function prepareEdit(bookId) {
  try {
    const result = await api(`/api/books/${bookId}`);
    const book = result.data;
    document.getElementById("bookId").value = book.id;
    document.getElementById("title").value = book.title;
    document.getElementById("author").value = book.author;
    document.getElementById("year").value = book.year;
    document.getElementById("category").value = book.category;
    document.getElementById("formTitle").textContent = "Ubah Buku";
    document.getElementById("submitButton").textContent = "Simpan";
    document.getElementById("cancelButton").hidden = false;
  } catch (error) {
    alert(error.message);
  }
}

async function deleteBook(bookId) {
  if (!confirm("Hapus buku ini?")) return;
  try {
    await api(`/api/books/${bookId}`, { method: "DELETE" });
    resetForm();
    await refresh();
  } catch (error) {
    alert(error.message);
  }
}

function resetForm() {
  bookForm.reset();
  document.getElementById("bookId").value = "";
  document.getElementById("formTitle").textContent = "Tambah Buku";
  document.getElementById("submitButton").textContent = "Tambah";
  document.getElementById("cancelButton").hidden = true;
}

async function refresh() {
  await loadDashboard();
  await loadBooks(document.getElementById("searchInput").value);
}

bookForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const id = document.getElementById("bookId").value;
  const payload = {
    title: document.getElementById("title").value,
    author: document.getElementById("author").value,
    year: Number(document.getElementById("year").value),
    category: document.getElementById("category").value,
  };

  try {
    if (id) {
      await api(`/api/books/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
    } else {
      await api("/api/books", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
    }
    resetForm();
    await refresh();
  } catch (error) {
    alert(error.message);
  }
});

document.getElementById("searchForm").addEventListener("submit", (event) => {
  event.preventDefault();
  loadBooks(document.getElementById("searchInput").value);
});

document.getElementById("resetButton").addEventListener("click", () => {
  document.getElementById("searchInput").value = "";
  loadBooks();
});

document.getElementById("cancelButton").addEventListener("click", resetForm);
document.getElementById("closeModal").addEventListener("click", () => {
  detailModal.hidden = true;
});

tableBody.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;

  const bookId = Number(button.dataset.id);
  if (button.dataset.action === "detail") showDetail(bookId);
  if (button.dataset.action === "edit") prepareEdit(bookId);
  if (button.dataset.action === "delete") deleteBook(bookId);
});

refresh();
