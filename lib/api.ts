export const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  role: "customer" | "vendor" | "admin";
  isBlocked?: boolean;
  businessName?: string | null;
  subscriptionPlan?: "free" | "premium";
  subscriptionExpiresAt?: string | null;
}

export interface VendorInfo {
  id: string;
  name: string;
  businessName?: string | null;
  image?: string | null;
  isPremium?: boolean;
}

export interface MenuItem {
  _id: string;
  id?: string;
  vendorId: string;
  itemName: string;
  category: string;
  description: string;
  price: number;
  location: string;
  images: string[];
  status: "pending" | "approved" | "rejected" | "inactive";
  createdAt: string;
  vendor?: VendorInfo | null;
}

export interface Order {
  _id: string;
  id?: string;
  itemId: string;
  vendorId: string;
  customerId: string;
  deliveryDate: string;
  deliveryAddress: string;
  message?: string;
  status: "pending" | "accepted" | "rejected" | "cancelled";
  createdAt: string;
  item?: MenuItem | null;
  vendor?: VendorInfo | null;
  customer?: { id: string; name: string; email: string; image?: string | null } | null;
}

export const MENU_CATEGORIES = [
  "Classic Pizzas",
  "Vegetarian Pizzas",
  "Meat Lovers",
  "Specialty / Gourmet Pizzas",
  "Sides & Appetizers",
  "Beverages & Desserts",
] as const;

let cachedToken: { token: string; expiresAt: number } | null = null;

/**
 * Obtains a short-lived Better Auth JWT (session cookie → GET /api/auth/token)
 * and caches it until shortly before expiry. Protected APIs verify this Bearer
 * token on the server (JWT challenge requirement).
 */
export async function getJwtToken(): Promise<string | null> {
  if (cachedToken && cachedToken.expiresAt > Date.now() + 30_000) {
    return cachedToken.token;
  }
  try {
    const res = await fetch(`${API_URL}/api/auth/token`, {
      credentials: "include",
    });
    if (!res.ok) return null;
    const data = await res.json();
    if (!data?.token) return null;
    let expiresAt = Date.now() + 5 * 60 * 1000;
    try {
      const payload = JSON.parse(atob(data.token.split(".")[1]));
      if (payload.exp) expiresAt = payload.exp * 1000;
    } catch {
      // keep fallback expiry
    }
    cachedToken = { token: data.token, expiresAt };
    return data.token;
  } catch {
    return null;
  }
}

export function clearJwtToken() {
  cachedToken = null;
}

interface ApiOptions {
  method?: string;
  body?: unknown;
  formData?: FormData;
  auth?: boolean;
}

export async function apiFetch<T = unknown>(path: string, options: ApiOptions = {}): Promise<T> {
  const { method = "GET", body, formData, auth = true } = options;

  const doFetch = async (token: string | null) => {
    const headers: Record<string, string> = {};
    if (token) headers.Authorization = `Bearer ${token}`;
    if (body !== undefined) headers["Content-Type"] = "application/json";
    return fetch(`${API_URL}${path}`, {
      method,
      headers,
      credentials: "include",
      body: formData ?? (body !== undefined ? JSON.stringify(body) : undefined),
    });
  };

  let token = auth ? await getJwtToken() : null;
  let res = await doFetch(token);

  if (res.status === 401 && auth) {
    clearJwtToken();
    token = await getJwtToken();
    if (token) res = await doFetch(token);
  }

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(data?.message || `Request failed (${res.status})`);
  }
  return data as T;
}

export function publicFetch<T = unknown>(path: string): Promise<T> {
  return apiFetch<T>(path, { auth: false });
}

/** Uploads an image file to the backend, which forwards it to ImgBB server-side. */
export async function uploadImage(file: File): Promise<string> {
  const form = new FormData();
  form.append("image", file);
  const data = await apiFetch<{ url: string }>("/api/upload/image", {
    method: "POST",
    formData: form,
  });
  return data.url;
}

export function formatDate(value?: string | null): string {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleDateString();
}

export function formatMoney(value: number): string {
  return `$${Number(value || 0).toFixed(2)}`;
}
