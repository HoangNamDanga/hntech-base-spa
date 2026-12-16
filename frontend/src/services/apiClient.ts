import axios, { AxiosError, InternalAxiosRequestConfig } from "axios";

interface RetryableRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

interface FailedRequest {
  resolve: (token: string) => void;
  reject: (error: unknown) => void;
}

const rawApiUrl =
  process.env.NEXT_PUBLIC_API_URL?.trim() || "http://localhost:5067/api";
const normalizedApiUrl = rawApiUrl.replace(/\/+$/, "");

export const API_BASE_URL = normalizedApiUrl.endsWith("/api")
  ? normalizedApiUrl
  : `${normalizedApiUrl}/api`;

export const ASSET_BASE_URL = API_BASE_URL.replace(/\/api$/, "");

const isBrowser = () => typeof window !== "undefined";

const getStoredAccessToken = (): string | null => {
  if (!isBrowser()) return null;
  return localStorage.getItem("accessToken") || localStorage.getItem("token");
};

const saveTokens = (accessToken: string, refreshToken?: string | null) => {
  if (!isBrowser()) return;
  localStorage.setItem("accessToken", accessToken);
  localStorage.setItem("token", accessToken);
  if (refreshToken) {
    localStorage.setItem("refreshToken", refreshToken);
  }
};

const clearTokens = () => {
  if (!isBrowser()) return;
  localStorage.removeItem("accessToken");
  localStorage.removeItem("token");
  localStorage.removeItem("refreshToken");
};

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// 1. Request Interceptor: Tự động đính kèm token vào mọi request
apiClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = getStoredAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  // Để Axios/trình duyệt tự set multipart/form-data kèm boundary khi upload file
  if (config.data instanceof FormData) {
    delete config.headers["Content-Type"];
  }

  return config;
});

let isRefreshing = false;
let failedQueue: FailedRequest[] = [];

const processQueue = (error: unknown, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else if (token) {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

// 2. Response Interceptor: Tự động Refresh Token khi gặp lỗi 401
apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as RetryableRequestConfig | undefined;

    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry
    ) {
      const requestUrl = originalRequest.url ?? "";
      if (
        requestUrl.includes("/Auth/login") ||
        requestUrl.includes("/Auth/refresh")
      ) {
        return Promise.reject(error);
      }

      if (isRefreshing) {
        return new Promise<string>((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then((newToken) => {
          originalRequest.headers.Authorization = `Bearer ${newToken}`;
          return apiClient(originalRequest);
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const refreshToken = isBrowser()
          ? localStorage.getItem("refreshToken")
          : null;

        if (!refreshToken) {
          throw new Error("No refresh token available");
        }

        const response = await axios.post(`${API_BASE_URL}/Auth/refresh`, {
          refreshToken,
        });

        const newAccessToken: string | undefined = response.data?.accessToken;
        if (!newAccessToken) {
          throw new Error("Missing accessToken in refresh response");
        }

        saveTokens(newAccessToken, response.data?.refreshToken);
        processQueue(null, newAccessToken);
        isRefreshing = false;

        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        return apiClient(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        isRefreshing = false;
        clearTokens();

        if (isBrowser() && window.location.pathname !== "/login") {
          window.location.href = "/login";
        }

        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  },
);

export { clearTokens, getStoredAccessToken, saveTokens };
export default apiClient;
