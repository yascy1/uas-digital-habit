import axios, { AxiosError } from "axios";

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001/api";

const PUBLIC_PATHS = ["/", "/login", "/register", "/lupa-password"];

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    const status = error.response?.status;
    const requestUrl = error.config?.url ?? "";

    // Jangan pernah memicu redirect otomatis pada /auth/me atau halaman publik
    // untuk mencegah infinite redirect loop saat cookie kedaluwarsa (DH-12).
    const isAuthProbeOrSubmit =
      requestUrl.includes("/auth/me") ||
      requestUrl.includes("/auth/login") ||
      requestUrl.includes("/auth/register") ||
      requestUrl.includes("/auth/logout");

    if (
      status === 401 &&
      !isAuthProbeOrSubmit &&
      typeof window !== "undefined" &&
      !PUBLIC_PATHS.includes(window.location.pathname)
    ) {
      window.location.replace("/login");
    }

    return Promise.reject(error);
  },
);

export function extractApiErrorMessage(
  error: unknown,
  fallback = "Terjadi kesalahan. Silakan coba lagi.",
): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as
      | { message?: string | string[]; error?: string }
      | undefined;
    if (Array.isArray(data?.message) && data.message.length > 0) {
      return data.message[0];
    }
    if (typeof data?.message === "string" && data.message.trim().length > 0) {
      return data.message;
    }
    if (!error.response) {
      return "Tidak dapat terhubung ke server backend. Pastikan server sedang berjalan.";
    }
  }
  return fallback;
}
