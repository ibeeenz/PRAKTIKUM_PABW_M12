const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000/api";

// Satu fungsi untuk semua request ke Laravel (auth, books, loans).
// body boleh berupa object (dikirim sebagai JSON) atau FormData (untuk upload file).
export async function apiRequest(path, { method = "GET", body } = {}) {
  const token = localStorage.getItem("token");

  const headers = { Accept: "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;

  let payload;
  if (body instanceof FormData) {
    // Content-Type jangan diisi manual, browser yang menambahkan boundary
    payload = body;
  } else if (body) {
    headers["Content-Type"] = "application/json";
    payload = JSON.stringify(body);
  }

  let response;
  try {
    response = await fetch(API_URL + path, { method, headers, body: payload });
  } catch {
    throw makeError(
      0,
      "Server tidak dapat dihubungi. Pastikan Laravel (php artisan serve) sedang berjalan."
    );
  }

  const data = await response.json().catch(() => null);
  if (response.ok) return data;

  const status = response.status;

  if (status === 401 && token) {
    // token tidak berlaku lagi
    localStorage.removeItem("token");
    window.dispatchEvent(new Event("auth-expired"));
  }

  if (status === 422 && data?.errors) {
    // gabungkan semua pesan validasi dari Laravel
    throw makeError(status, Object.values(data.errors).flat().join(" "), data.errors);
  }

  // 401, 403, 404, 409 memakai pesan dari Laravel
  throw makeError(status, data?.message || `Request gagal (status ${status}).`);
}

function makeError(status, message, errors = null) {
  const error = new Error(message);
  error.status = status;
  error.errors = errors;
  return error;
}

// Teks error untuk ditampilkan di layar, ada kode status supaya mudah dijadikan bukti screenshot
export function errorText(err) {
  return err.status ? `[${err.status}] ${err.message}` : err.message;
}

// Alamat sampul dari GET /api/books/{id}/cover (tambahan ?v= agar sampul baru langsung tampil)
export function coverUrl(book) {
  if (!book.cover_url) return null;
  return `${book.cover_url}?v=${encodeURIComponent(book.updated_at || "")}`;
}

// Tanggal "2026-12-05T00:00:00.000000Z" -> "2026-12-05"
export function dateOnly(value) {
  return value ? String(value).slice(0, 10) : "";
}

export function today() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
