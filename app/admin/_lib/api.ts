export const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://127.0.0.1:8000"
).replace(/\/+$/, "");

export const API_V1 = `${API_BASE_URL}/api/v1`;

export type AdminUser = {
  id: number;
  name: string;
  email: string;
  phone?: string | null;
  role: string;
  is_active: boolean;
  is_verified: boolean;
  profile_image?: string | null;
};

export type LoginResponse = {
  success: boolean;
  message: string;
  access_token: string;
  refresh_token: string;
  token_type: string;
  admin: AdminUser;
};

export function getAccessToken(): string | null {
  if (typeof window === "undefined") return null;
  return sessionStorage.getItem("rypp_access_token");
}

export function getAdminUser(): AdminUser | null {
  if (typeof window === "undefined") return null;

  const value = sessionStorage.getItem("rypp_admin_user");
  if (!value) return null;

  try {
    return JSON.parse(value) as AdminUser;
  } catch {
    sessionStorage.removeItem("rypp_admin_user");
    return null;
  }
}

export function saveSession(data: LoginResponse) {
  sessionStorage.setItem("rypp_access_token", data.access_token);
  sessionStorage.setItem("rypp_admin_user", JSON.stringify(data.admin));
}

export function clearSession() {
  sessionStorage.removeItem("rypp_access_token");
  sessionStorage.removeItem("rypp_admin_user");
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const token = getAccessToken();
  const headers = new Headers(options.headers);

  if (options.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(`${API_V1}${path}`, {
    ...options,
    headers,
    cache: "no-store",
  });

  const result = await response.json().catch(() => null);

  if (!response.ok) {
    const detail = result?.detail;
    const message =
      typeof detail === "string"
        ? detail
        : Array.isArray(detail)
          ? detail.map((item: { msg?: string }) => item.msg || "Invalid input").join(", ")
          : result?.message || `Request failed (${response.status})`;

    throw new Error(message);
  }

  return result as T;
}

export async function adminLogin(
  email: string,
  password: string,
  role: "ADMIN" | "SUPERADMIN",
): Promise<LoginResponse> {
  const endpoint =
    role === "SUPERADMIN" ? "/superadmin/login" : "/admin/login";

  const response = await fetch(`${API_V1}${endpoint}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
    cache: "no-store",
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(
      typeof data?.detail === "string"
        ? data.detail
        : data?.message || "Login failed. Please check your credentials.",
    );
  }

  const parsed = data as LoginResponse;
  if (!parsed.access_token || !parsed.admin) {
    throw new Error("Invalid login response received from server.");
  }

  saveSession(parsed);
  return parsed;
}
