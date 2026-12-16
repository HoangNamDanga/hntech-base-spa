import apiClient, {
  clearTokens,
  getStoredAccessToken,
  saveTokens,
} from "./apiClient";

export interface LoginPayload {
  userName?: string;
  email?: string;
  password: string;
}

export interface RegisterPayload {
  username: string;
  password: string;
  confirmPassword?: string;
  email?: string;
  fullName?: string;
}

export interface AuthResponse {
  accessToken?: string;
  AccessToken?: string;
  token?: string;
  Token?: string;
  refreshToken?: string;
  RefreshToken?: string;
  expiresAt?: string;
  ExpiresAt?: string;
  userName?: string;
  email?: string;
  role?: string;
}

export interface MessageResponse {
  message?: string;
  Message?: string;
}

const ENDPOINT = "/Auth";

const getStoredRefreshToken = (): string | null => {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("refreshToken");
};

export const authService = {
  login: async (payload: LoginPayload): Promise<AuthResponse> => {
    const res = await apiClient.post<AuthResponse>(
      `${ENDPOINT}/login`,
      payload,
    );
    const data = res.data;

    const accessToken =
      data?.accessToken || data?.AccessToken || data?.token || data?.Token;
    const refreshToken = data?.refreshToken || data?.RefreshToken;

    if (accessToken) {
      saveTokens(accessToken, refreshToken);
    }

    return data;
  },

  register: async (payload: RegisterPayload): Promise<MessageResponse> => {
    const res = await apiClient.post<MessageResponse>(
      `${ENDPOINT}/register`,
      payload,
    );
    return res.data;
  },

  refreshToken: async (token?: string): Promise<AuthResponse> => {
    const refreshToken = token || getStoredRefreshToken();
    if (!refreshToken) {
      throw new Error("Không tìm thấy refreshToken.");
    }

    const res = await apiClient.post<AuthResponse>(`${ENDPOINT}/refresh`, {
      refreshToken,
    });
    const data = res.data;

    const newAccessToken =
      data?.accessToken || data?.AccessToken || data?.token || data?.Token;
    const newRefreshToken = data?.refreshToken || data?.RefreshToken;

    if (newAccessToken) {
      saveTokens(newAccessToken, newRefreshToken);
    }

    return data;
  },

  logout: async (): Promise<void> => {
    const refreshToken = getStoredRefreshToken();
    try {
      await apiClient.post(
        `${ENDPOINT}/logout`,
        refreshToken ? { refreshToken } : undefined,
      );
    } finally {
      clearTokens();
    }
  },

  isAuthenticated: (): boolean => {
    return Boolean(getStoredAccessToken());
  },
};
