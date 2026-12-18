import axios, { type AxiosRequestConfig } from "axios";

export const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://127.0.0.1:8000";

export const api = axios.create({
  baseURL: BASE_URL,
});

type RetriableRequestConfig = AxiosRequestConfig & { _retry?: boolean };

let refreshPromise: Promise<string | null> | null = null;

async function refreshAccessToken(): Promise<string | null> {
  const refreshToken = localStorage.getItem("refresh_token");
  if (!refreshToken) return null;

  if (!refreshPromise) {
    refreshPromise = axios
      .post<{ access_token: string; refresh_token: string }>(`${BASE_URL}/auth/refresh`, {
        refresh_token: refreshToken,
      })
      .then(({ data }) => {
        localStorage.setItem("access_token", data.access_token);
        localStorage.setItem("refresh_token", data.refresh_token);
        return data.access_token;
      })
      .catch(() => {
        localStorage.removeItem("access_token");
        localStorage.removeItem("refresh_token");
        return null;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }

  return refreshPromise;
}

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("access_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const status = error.response?.status;
    const originalRequest = (error.config ?? {}) as RetriableRequestConfig;
    const url: string = originalRequest.url ?? "";
    const isAuthRequest =
      url.includes("/login") ||
      url.includes("/register") ||
      url.includes("/add/user") ||
      url.includes("/verify-email") ||
      url.includes("/resend-verification-otp") ||
      url.includes("/forgot-password") ||
      url.includes("/reset-password") ||
      url.includes("/auth/refresh");

    if (status === 401 && !isAuthRequest && !originalRequest._retry) {
      originalRequest._retry = true;
      const newAccessToken = await refreshAccessToken();
      if (newAccessToken) {
        originalRequest.headers = {
          ...(originalRequest.headers ?? {}),
          Authorization: `Bearer ${newAccessToken}`,
        };
        return api(originalRequest);
      }

      if (localStorage.getItem("access_token") || localStorage.getItem("refresh_token")) {
        localStorage.removeItem("access_token");
        localStorage.removeItem("refresh_token");
      }
      window.dispatchEvent(new CustomEvent("auth:unauthorized"));
      return Promise.reject(error);
    }

    if (status === 401 && !isAuthRequest && originalRequest._retry) {
      localStorage.removeItem("access_token");
      localStorage.removeItem("refresh_token");
      window.dispatchEvent(new CustomEvent("auth:unauthorized"));
    }

    return Promise.reject(error);
  }
);

/** Shape of a FastAPI 422 validation error. */
interface FastApiValidationDetail {
  msg?: string;
}

/** Shape of a FastAPI HTTPException body. */
interface FastApiErrorBody {
  detail?: string | FastApiValidationDetail[];
}

/**
 * Best-effort human-readable message for a failed request.
 */
export async function getErrorMessage(
  error: unknown,
  fallback: string
): Promise<string> {
  if (!axios.isAxiosError(error)) {
    return error instanceof Error && error.message ? error.message : fallback;
  }

  const status = error.response?.status;
  const suffix = status ? ` (HTTP ${status})` : "";

  let body: unknown = error.response?.data;
  if (body instanceof Blob) {
    try {
      body = JSON.parse(await body.text());
    } catch {
      return `${fallback}${suffix}`;
    }
  }

  const detail = (body as FastApiErrorBody | undefined)?.detail;

  if (typeof detail === "string" && detail.trim()) {
    return `${detail}${suffix}`;
  }

  if (Array.isArray(detail)) {
    const messages = detail
      .map((item) => (typeof item?.msg === "string" ? item.msg.trim() : ""))
      .filter(Boolean);
    if (messages.length) {
      return `${messages.join("; ")}${suffix}`;
    }
  }

  return `${fallback}${suffix}`;
}
