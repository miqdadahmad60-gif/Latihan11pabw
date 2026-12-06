const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000/api";

const DEFAULT_MESSAGES = {
  401: "Sesi tidak valid. Silakan login kembali.",
  403: "Anda tidak memiliki hak akses.",
  404: "Data tidak ditemukan.",
  409: "Data sudah ada.",
  422: "Data tidak valid.",
};

export async function apiRequest(path, options = {}) {
  const token = localStorage.getItem("access_token");
  const isFormData = options.body instanceof FormData;
  const headers = {
    Accept: "application/json",
    // FormData tidak boleh diberi Content-Type manual
    ...(isFormData ? {} : { "Content-Type": "application/json" }),
    ...options.headers,
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  let response;
  try {
    response = await fetch(`${API_URL}${path}`, { ...options, headers });
  } catch {
    throw new Error(
      "Tidak dapat terhubung ke server. Pastikan backend Laravel (php artisan serve) sedang berjalan.",
    );
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    // Token kedaluwarsa: hapus sesi dan beri tahu AuthContext
    if (response.status === 401 && token) {
      localStorage.removeItem("access_token");
      window.dispatchEvent(new Event("auth:expired"));
    }
    const validation = data?.errors
      ? Object.values(data.errors).flat().join(" ")
      : "";
    const error = new Error(
      validation ||
        data?.message ||
        DEFAULT_MESSAGES[response.status] ||
        `Terjadi kesalahan (${response.status}).`,
    );
    error.status = response.status;
    error.errors = data?.errors || null;
    throw error;
  }

  return data;
}

// Mengambil isi data, baik dibungkus { data: ... } maupun tidak
export const unwrap = (res) => res?.data ?? res;

// Mengambil array, termasuk hasil paginate() Laravel
export function toList(res) {
  const data = unwrap(res);
  if (Array.isArray(data)) return data;
  return Array.isArray(data?.data) ? data.data : [];
}

export const coverUrl = (id, version = "") =>
  `${API_URL}/books/${id}/cover${version ? `?v=${encodeURIComponent(version)}` : ""}`;
