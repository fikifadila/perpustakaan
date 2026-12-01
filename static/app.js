const page = document.body.dataset.page;
const toast = document.getElementById("toast");
const deleteModal = document.getElementById("deleteModal");
let toastTimer;
let pendingDeleteId = null;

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

function openDeleteModal(bookId, title) {
  pendingDeleteId = bookId;
  document.getElementById("deleteModalDescription").textContent =
    `“${title}” akan dihapus dari koleksi dan tidak dapat dipulihkan.`;
  deleteModal.showModal();
  deleteModal.querySelector("button[data-action='cancel-delete']").focus();
}

function confirmDeleteBook() {
  if (pendingDeleteId === null) return;
  const bookId = pendingDeleteId;
  pendingDeleteId = null;
  deleteModal.close();
  document.getElementById("searchInput").focus();
  deleteBook(bookId);
}

function escapeHtml(value) {
  const element = document.createElement("div");
  element.textContent = value;
  return element.innerHTML;
}

function initializeLayout() {
  const pages = {
    dashboard: "Dashboard",
    books: "Daftar Buku",
    form: "Formulir Buku",
    detail: "Detail Buku",
  };
  const currentTitle = pages[page] || "Perpustakaan";
  const sidebar = document.getElementById("sidebar");
  const topbar = document.getElementById("topbar");

  sidebar.innerHTML = `
    <a class="brand" href="/" aria-label="Ruang Baca, buka dashboard">
      <span class="brand-mark" aria-hidden="true">
        <svg viewBox="0 0 32 32" fill="none">
          <path d="M5 8.5c4.2-1.6 7.9-.9 11 1.7v15c-3.1-2.6-6.8-3.3-11-1.7v-15Z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>
          <path d="M27 8.5c-4.2-1.6-7.9-.9-11 1.7v15c3.1-2.6 6.8-3.3 11-1.7v-15Z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>
          <path d="M8.5 12.5c2-.5 3.8-.2 5.5.7M8.5 16c2-.5 3.8-.2 5.5.7M23.5 12.5c-2-.5-3.8-.2-5.5.7M23.5 16c-2-.5-3.8-.2-5.5.7" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
        </svg>
      </span>
      <span class="brand-copy"><strong>ruang<span>baca</span></strong><small>PERPUSTAKAAN DIGITAL</small></span>
    </a>
    <p class="nav-caption">MENU UTAMA</p>
    <nav class="side-nav" aria-label="Navigasi utama">
      <a class="nav-link ${page === "dashboard" ? "active" : ""}" href="/">
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/></svg>
        <span>Dashboard</span>
      </a>
      <a class="nav-link ${page === "books" || page === "detail" ? "active" : ""}" href="/books">
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 4.5h11.5A2.5 2.5 0 0 1 19 7v13H7a2 2 0 0 1-2-2V4.5Z"/><path d="M5 17.5A2.5 2.5 0 0 1 7.5 15H19M8.5 8h7M8.5 11h7"/></svg>
        <span>Daftar buku</span>
        <span class="nav-count" id="navBookCount">0</span>
      </a>
      <a class="nav-link ${page === "form" ? "active" : ""}" href="/books/new">
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>
        <span>Tambah buku</span>
      </a>
    </nav>
    <div class="sidebar-note">
      <span class="note-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none"><path d="M12 3.5 14.6 9l5.9.8-4.3 4.1 1 5.8-5.2-2.8-5.2 2.8 1-5.8-4.3-4.1 5.9-.8L12 3.5Z"/></svg></span>
      <strong>Ruang untuk ide baru.</strong>
      <p>Kelola koleksi bacaanmu dengan lebih rapi.</p>
    </div>
    <div class="sidebar-footer"><span class="status-dot"></span> Sistem perpustakaan <span class="version">v1.0</span></div>`;

  topbar.innerHTML = `
    <div class="breadcrumb"><a href="/">Ruang Baca</a><span class="crumb-divider">/</span><strong>${currentTitle}</strong></div>
    <div class="topbar-status"><span class="status-dot"></span> Siap digunakan</div>`;
}

async function updateNavCount() {
  const count = document.getElementById("navBookCount");
  if (!count) return;
  try {
    const result = await api("/api/dashboard");
    count.textContent = result.total_books;
  } catch (error) {
    showToast(error.message, true);
  }
}

function getInitials(title) {
  return title
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join("");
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
    const count = document.getElementById("navBookCount");
    if (count) count.textContent = books.length;
  } catch (error) {
    showToast(error.message, true);
  }
}

function renderBooks(books) {
  const tableBody = document.getElementById("bookTable");
  const emptyState = document.getElementById("emptyState");
  const table = tableBody.closest("table");
  const isEmpty = books.length === 0;

  tableBody.innerHTML = "";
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
    row.innerHTML = `
      <td><div class="book-title-cell">
        <span class="book-cover ${coverStyles[index % coverStyles.length]}" aria-hidden="true">${escapeHtml(getInitials(book.title))}</span>
        <span class="book-title-copy"><strong title="${escapeHtml(book.title)}">${escapeHtml(book.title)}</strong><span>ID buku #${book.id}</span></span>
      </div></td>
      <td>${escapeHtml(book.author)}</td>
      <td class="year-cell">${book.year}</td>
      <td><span class="category-tag">${escapeHtml(book.category)}</span></td>
      <td class="action-cell"><span class="row-actions">
        <a class="row-action" href="/books/${book.id}" aria-label="Lihat detail ${escapeHtml(book.title)}" title="Lihat detail">
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M2.8 12s3.2-5.5 9.2-5.5 9.2 5.5 9.2 5.5-3.2 5.5-9.2 5.5S2.8 12 2.8 12Z"/><circle cx="12" cy="12" r="2.4"/></svg>
        </a>
        <a class="row-action" href="/books/${book.id}/edit" aria-label="Ubah ${escapeHtml(book.title)}" title="Ubah buku">
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m14 5 5 5M4 20l4.2-.8L19 8.4 15.6 5 4.8 15.8 4 20Z"/></svg>
        </a>
        <button class="row-action delete" type="button" data-action="delete" data-id="${book.id}" aria-label="Hapus ${escapeHtml(book.title)}" title="Hapus buku">
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4.5 7h15M9 7V4.5h6V7m2.5 0-.8 13h-9.4L6.5 7m3 3v6m5-6v6"/></svg>
        </button>
      </span></td>`;
    tableBody.appendChild(row);
  }
}

async function loadBooks(query = "") {
  try {
    const url = query ? `/api/books?q=${encodeURIComponent(query)}` : "/api/books";
    const result = await api(url);
    renderBooks(result.data);
  } catch (error) {
    showToast(error.message, true);
  }
}

async function deleteBook(bookId) {
  try {
    await api(`/api/books/${bookId}`, { method: "DELETE" });
    await Promise.all([
      loadBooks(document.getElementById("searchInput").value),
      updateNavCount(),
    ]);
    showToast("Buku berhasil dihapus.");
  } catch (error) {
    showToast(error.message, true);
  }
}

function initializeBooksPage() {
  const searchForm = document.getElementById("searchForm");
  const searchInput = document.getElementById("searchInput");

  searchForm.addEventListener("submit", (event) => {
    event.preventDefault();
    loadBooks(searchInput.value);
  });
  document.getElementById("resetButton").addEventListener("click", () => {
    searchInput.value = "";
    loadBooks();
  });
  document.getElementById("bookTable").addEventListener("click", (event) => {
    const button = event.target.closest("button[data-action='delete']");
    if (button) {
      const title = button.closest("tr").querySelector(".book-title-copy strong").textContent;
      openDeleteModal(Number(button.dataset.id), title);
    }
  });
  deleteModal.addEventListener("click", (event) => {
    const action = event.target.closest("[data-action]")?.dataset.action;
    if (action === "cancel-delete") {
      pendingDeleteId = null;
      deleteModal.close();
    }
    if (action === "confirm-delete") confirmDeleteBook();
  });
  deleteModal.addEventListener("cancel", () => { pendingDeleteId = null; });

  const status = new URLSearchParams(window.location.search).get("status");
  if (status === "added") showToast("Buku berhasil ditambahkan.");
  if (status === "updated") showToast("Perubahan buku berhasil disimpan.");
  loadBooks();
  updateNavCount();
}

async function initializeFormPage() {
  const form = document.getElementById("bookForm");
  const editMatch = window.location.pathname.match(/^\/books\/(\d+)\/edit$/);
  const bookId = editMatch ? Number(editMatch[1]) : null;

  if (bookId) {
    try {
      const result = await api(`/api/books/${bookId}`);
      const book = result.data;
      document.getElementById("bookId").value = book.id;
      document.getElementById("title").value = book.title;
      document.getElementById("author").value = book.author;
      document.getElementById("year").value = book.year;
      document.getElementById("category").value = book.category;
      document.getElementById("pageTitle").textContent = "Ubah buku";
      document.getElementById("pageDescription").textContent = "Perbarui informasi buku di dalam koleksi.";
      document.getElementById("formTitle").textContent = "Ubah informasi buku";
      document.getElementById("submitButton").querySelector("span").textContent = "Simpan perubahan";
    } catch (error) {
      showToast(error.message, true);
      window.setTimeout(() => window.location.assign("/books"), 1200);
      return;
    }
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const payload = {
      title: document.getElementById("title").value.trim(),
      author: document.getElementById("author").value.trim(),
      year: Number(document.getElementById("year").value),
      category: document.getElementById("category").value.trim(),
    };

    try {
      if (bookId) {
        await api(`/api/books/${bookId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        window.location.assign("/books?status=updated");
      } else {
        await api("/api/books", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        window.location.assign("/books?status=added");
      }
    } catch (error) {
      showToast(error.message, true);
    }
  });
  updateNavCount();
}

async function initializeDetailPage() {
  const bookId = window.location.pathname.match(/^\/books\/(\d+)$/)?.[1];
  if (!bookId) return;

  try {
    const result = await api(`/api/books/${bookId}`);
    const book = result.data;
    document.getElementById("detailCard").innerHTML = `
      <div class="detail-cover-wrap">
        <span class="detail-cover">${escapeHtml(getInitials(book.title))}</span>
        <span class="section-kicker">BUKU #${book.id}</span>
        <h2>${escapeHtml(book.title)}</h2>
        <p>${escapeHtml(book.author)}</p>
        <span class="category-tag">${escapeHtml(book.category)}</span>
      </div>
      <div class="detail-info">
        <p class="section-kicker">RINCIAN BUKU</p>
        <dl class="detail-list">
          <div><dt>Judul buku</dt><dd>${escapeHtml(book.title)}</dd></div>
          <div><dt>Nama pengarang</dt><dd>${escapeHtml(book.author)}</dd></div>
          <div><dt>Tahun terbit</dt><dd>${book.year}</dd></div>
          <div><dt>Kategori</dt><dd>${escapeHtml(book.category)}</dd></div>
        </dl>
        <div class="detail-actions">
          <a class="primary-button" href="/books/${book.id}/edit">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m14 5 5 5M4 20l4.2-.8L19 8.4 15.6 5 4.8 15.8 4 20Z"/></svg>
            Ubah buku
          </a>
          <a class="secondary-button" href="/books">Kembali ke daftar</a>
        </div>
      </div>`;
  } catch (error) {
    document.getElementById("detailCard").innerHTML = `
      <div class="empty-state">
        <strong>Buku tidak ditemukan</strong>
        <p>${escapeHtml(error.message)}</p>
        <a href="/books" class="empty-link">Kembali ke daftar buku <span>→</span></a>
      </div>`;
  }
  updateNavCount();
}

initializeLayout();
if (page === "dashboard") loadDashboard();
if (page === "books") initializeBooksPage();
if (page === "form") initializeFormPage();
if (page === "detail") initializeDetailPage();
