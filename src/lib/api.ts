// All backend calls live here. Endpoints marked TODO are not in the API doc yet:
// swap the path/body once the backend confirms them.
const BASE = process.env.EXPO_PUBLIC_API_URL ?? "https://api.aquaconnect.com/v1";

export type Supplier = { id: string; name: string; location: string; rating: number; available: boolean };

// TODO: persist with expo-secure-store (npx expo install expo-secure-store) so login survives restarts
let token: string | null = null;
export const getToken = () => token;
export const setToken = (t: string | null) => { token = t; };

async function request<T = any>(
  path: string,
  { method = "GET", body, auth = false }: { method?: string; body?: unknown; auth?: boolean } = {},
): Promise<T> {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (auth && token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${BASE}${path}`, { method, headers, body: body ? JSON.stringify(body) : undefined });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message ?? "Something went wrong. Please try again."); // { error, message, statusCode }
  return data as T;
}

// POST /auth/register { fullName, email, password, role } (phone is extra: confirm with backend)
export const register = (p: { fullName: string; email: string; phone: string; password: string; role: string }) =>
  request("/auth/register", { method: "POST", body: p });

// POST /auth/login -> { message, token }
export async function login(p: { email: string; password: string }) {
  const data = await request<{ token: string }>("/auth/login", { method: "POST", body: p });
  setToken(data.token);
  return data;
}

// TODO: OTP endpoints are not in the API doc yet
export const verifyOtp = (p: { email?: string; phone?: string; otp: string }) =>
  request("/auth/verify-otp", { method: "POST", body: p });
export const resendOtp = (p: { email?: string; phone?: string }) =>
  request("/auth/resend-otp", { method: "POST", body: p });

// TODO: addresses are not in the API doc yet
export const saveAddress = (p: { address: string; directions: string }) =>
  request("/addresses", { method: "POST", body: p, auth: true });

// GET /suppliers?location=Lagos&available=true (map filter names to the backend)
export const getSuppliers = (params: Record<string, string>) =>
  request<{ suppliers: Supplier[] }>(`/suppliers?${new URLSearchParams(params)}`, { auth: true });
