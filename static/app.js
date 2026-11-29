const tableBody = document.getElementById("bookTable");
const emptyState = document.getElementById("emptyState");
const bookForm = document.getElementById("bookForm");
const detailModal = document.getElementById("detailModal");
const editorPanel = document.getElementById("formPanel");
const toast = document.getElementById("toast");
let toastTimer;

async function api(url, options = {}) {
  const response = await fetch(url, options);
  const data = await response.json();
  if (!response.ok) {
    const detail = data.detail;
    const message = data.message
      || (Array.isArray(detail) ? detail.map((item) => item.msg).join(", ") : detail)
      || "Terjadi kesalahan. Silakan coba lagi.";
    throw new Error(message);
  }
  return data;
}

function showToast(message, isError = false) {
  window.clearTimeout(toastTimer);
  toast.textContent = message;
  toast.classList.toggle("error", isError);
  toast.classList.add("visible");
  toastTimer = window.setTimeout(() => toast.classList.remove("visible"), 3000);
}

function escapeHtml(value) {
  const element = document.createElement("div");
  element.textContent = value;
  return element.innerHTML;
}

function getInitials(title) {
  return title
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join("");
}

function showBooks(books) {
  tableBody.innerHTML = "";
  const table = tableBody.closest("table");
  const isEmpty = books.length === 0;
  table.hidden = isEmpty;
  emptyState.hidden = !isEmpty;
  document.getElementById("visibleCount").textContent = `${books.length} buku`;
  document.getElementById("tableSummary").textContent = isEmpty
    ? "Tidak ada buku untuk ditampilkan"
    : `Menampilkan ${books.length} buku`;

  if (isEmpty) {
    const hasSearch = document.getElementById("searchInput").value.trim() !== "";
    document.getElementById("emptyTitle").textContent = hasSearch
      ? "Buku tidak ditemukan"
      : "Belum ada buku";
    document.getElementById("emptyMessage").textContent = hasSearch
      ? "Coba kata kunci lain atau reset pencarian."
      : "Tambahkan buku pertama ke koleksi perpustakaan.";
    return;
  }

  const coverStyles = ["", "cover-peach", "cover-blue", "cover-gold", "cover-lilac"];
  for (const [index, book] of books.entries()) {
    const row = document.createElement("tr");
    const coverStyle = coverStyles[index % coverStyles.length];
    row.innerHTML = `
      <td>
        <div class="book-title-cell">
          <span class="book-cover ${coverStyle}" aria-hidden="true">${escapeHtml(getInitials(book.title))}</span>
          <span class="book-title-copy">
            <strong title="${escapeHtml(book.title)}">${escapeHtml(book.title)}</strong>
            <span>ID buku #${book.id}</span>
          </span>
        </div>
      </td>
      <td>${escapeHtml(book.author)}</td>
      <td class="year-cell">${book.year}</td>
      <td><span class="category-tag">${escapeHtml(book.category)}</span></td>
      <td class="action-cell">
        <span class="row-actions">
          <button class="row-action" type="button" data-action="detail" data-id="${book.id}" aria-label="Lihat detail ${escapeHtml(book.title)}" title="Lihat detail">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M2.8 12s3.2-5.5 9.2-5.5 9.2 5.5 9.2 5.5-3.2 5.5-9.2 5.5S2.8 12 2.8 12Z"/><circle cx="12" cy="12" r="2.4"/></svg>
          </button>
          <button class="row-action" type="button" data-action="edit" data-id="${book.id}" aria-label="Ubah ${escapeHtml(book.title)}" title="Ubah buku">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m14 5 5 5M4 20l4.2-.8L19 8.4 15.6 5 4.8 15.8 4 20Z"/></svg>
          </button>
          <button class="row-action delete" type="button" data-action="delete" data-id="${book.id}" aria-label="Hapus ${escapeHtml(book.title)}" title="Hapus buku">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4.5 7h15M9 7V4.5h6V7m2.5 0-.8 13h-9.4L6.5 7m3 3v6m5-6v6"/></svg>
          </button>
        </span>
      </td>`;
    tableBody.appendChild(row);
  }
}

async function loadBooks(query = "") {
  try {
    const url = query ? `/api/books?q=${encodeURIComponent(query)}` : "/api/books";
    const result = await api(url);
    showBooks(result.data);
  } catch (error) {
    showToast(error.message, true);
  }
}

async function loadDashboard() {
  try {
    const result = await api("/api/books");
    const books = result.data;
    const categories = new Set(books.map((book) => book.category.trim().toLowerCase()));
    const latestYear = books.reduce((latest, book) => Math.max(latest, book.year), 0);

    document.getElementById("totalBooks").textContent = books.length;
    document.getElementById("categoryCount").textContent = categories.size;
    document.getElementById("latestYear").textContent = latestYear || "—";
    document.getElementById("navBookCount").textContent = books.length;
  } catch (error) {
    showToast(error.message, true);
  }
}

async function showDetail(bookId) {
  try {
    const result = await api(`/api/books/${bookId}`);
    const book = result.data;
    document.getElementById("detailContent").innerHTML = `
      <dl class="detail-list">
        <div><dt>ID buku</dt><dd>#${book.id}</dd></div>
        <div><dt>Judul</dt><dd>${escapeHtml(book.title)}</dd></div>
        <div><dt>Pengarang</dt><dd>${escapeHtml(book.author)}</dd></div>
        <div><dt>Tahun terbit</dt><dd>${book.year}</dd></div>
        <div><dt>Kategori</dt><dd>${escapeHtml(book.category)}</dd></div>
      </dl>`;
    detailModal.hidden = false;
    document.getElementById("closeModal").focus();
  } catch (error) {
    showToast(error.message, true);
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
    document.getElementById("formTitle").textContent = "Ubah buku";
    document.getElementById("submitButton").querySelector("span").textContent = "Simpan perubahan";
    editorPanel.classList.add("is-editing");
    document.getElementById("cancelButton").hidden = false;
    editorPanel.scrollIntoView({ behavior: "smooth", block: "nearest" });
    document.getElementById("title").focus({ preventScroll: true });
  } catch (error) {
    showToast(error.message, true);
  }
}

async function deleteBook(bookId) {
  if (!window.confirm("Hapus buku ini dari koleksi?")) return;
  try {
    await api(`/api/books/${bookId}`, { method: "DELETE" });
    resetForm();
    await refresh();
    showToast("Buku berhasil dihapus.");
  } catch (error) {
    showToast(error.message, true);
  }
}

function resetForm() {
  bookForm.reset();
  document.getElementById("bookId").value = "";
  document.getElementById("formTitle").textContent = "Tambah buku";
  document.getElementById("submitButton").querySelector("span").textContent = "Simpan buku";
  document.getElementById("cancelButton").hidden = true;
  editorPanel.classList.remove("is-editing");
}

async function refresh() {
  await Promise.all([loadDashboard(), loadBooks(document.getElementById("searchInput").value)]);
}

bookForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const id = document.getElementById("bookId").value;
  const payload = {
    title: document.getElementById("title").value.trim(),
    author: document.getElementById("author").value.trim(),
    year: Number(document.getElementById("year").value),
    category: document.getElementById("category").value.trim(),
  };

  try {
    if (id) {
      await api(`/api/books/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      showToast("Perubahan buku berhasil disimpan.");
    } else {
      await api("/api/books", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      showToast("Buku berhasil ditambahkan ke koleksi.");
    }
    resetForm();
    await refresh();
  } catch (error) {
    showToast(error.message, true);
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
detailModal.addEventListener("click", (event) => {
  if (event.target.matches("[data-close-modal]")) detailModal.hidden = true;
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") detailModal.hidden = true;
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
