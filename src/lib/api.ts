// ============================================================================
// ALL BACKEND CALLS LIVE HERE (powered by Supabase).
// Setup: see SUPABASE_SETUP.md. Put the project URL and publishable key in .env.local.
// If those keys are missing, the app runs in MOCK mode (fake success data) so screens still open.
// Screens only call these functions, so they never import Supabase directly.
// ============================================================================
import { isConfigured, supabase } from "@/lib/supabase";

export type Supplier = { id: string; name: string; location: string; rating: number; available: boolean };
export type AddressInput = {
  label: "Home" | "Office" | "Site / Factory";
  houseNumber: string; street: string; landmark: string; latitude?: number; longitude?: number;
};
export type OrderInput = {
  supplierId: string; productId: string; quantity: number;
  deliveryType: "immediate" | "scheduled"; deliveryAddress: string; deliveryDate?: string; // YYYY-MM-DD
};

const mock = <T,>(value: T) => new Promise<T>((r) => setTimeout(() => r(value), 500));

// Turns a Supabase error into a normal Error the screens can show
function check<T extends { error: { message: string } | null }>(res: T): T {
  if (res.error) throw new Error(res.error.message);
  return res;
}

// ---------- Auth ----------
// Sign up. Supabase emails a 6-digit code (see SUPABASE_SETUP.md, "Email template").
export async function register(p: { fullName: string; email: string; phone: string; password: string; role: string }) {
  if (!supabase) return mock({ message: "ok" });
  const res = check(await supabase.auth.signUp({
    email: p.email,
    password: p.password,
    options: { data: { full_name: p.fullName, phone: p.phone, role: p.role } },
  }));
  // Supabase hides "email already used" by returning a user with no identities
  if (res.data.user && res.data.user.identities?.length === 0) throw new Error("An account with this email already exists.");
  return res.data;
}

// Confirms the 6-digit code that was emailed after sign up
export async function verifyOtp(p: { email?: string; phone?: string; otp: string }) {
  if (!supabase) return mock({ message: "ok" });
  // TODO(SMS): to verify by phone instead, enable a phone provider in Supabase and use { phone, token, type: "sms" }
  return check(await supabase.auth.verifyOtp({ email: p.email!, token: p.otp, type: "signup" })).data;
}

export async function resendOtp(p: { email?: string; phone?: string }) {
  if (!supabase) return mock({ message: "ok" });
  return check(await supabase.auth.resend({ type: "signup", email: p.email! }));
}

export async function login(p: { email: string; password: string }) {
  if (!supabase) return mock({ message: "Login successful" });
  return check(await supabase.auth.signInWithPassword(p)).data;
}

export async function forgotPassword(p: { email: string }) {
  if (!supabase) return mock({ message: "ok" });
  // TODO: add a "set new password" screen + deep link for the reset email
  return check(await supabase.auth.resetPasswordForEmail(p.email));
}

export async function hasSession() {
  if (!supabase) return false;
  const { data } = await supabase.auth.getSession();
  return !!data.session;
}

export async function signOut() {
  if (supabase) await supabase.auth.signOut();
}

// ---------- Addresses ----------
export async function saveAddress(p: AddressInput) {
  if (!supabase) return mock({ message: "ok" });
  return check(await supabase.from("addresses").insert({
    label: p.label, house_number: p.houseNumber, street: p.street, landmark: p.landmark,
    latitude: p.latitude, longitude: p.longitude, // user_id is filled in by the database
  })).data;
}

// ---------- Suppliers and products (public) ----------
// params: location, available ("true"), q (name search)
export async function getSuppliers(params: Record<string, string> = {}) {
  if (!supabase) {
    return mock({ suppliers: [{ id: "SUP001", name: "Seyi Hydro clean & co.", location: "Lekki Phase 1, Lagos", rating: 4.8, available: true }] as Supplier[] });
  }
  let q = supabase.from("suppliers").select("id, name, location, rating, available").order("rating", { ascending: false });
  if (params.location) q = q.ilike("location", `%${params.location}%`);
  if (params.q) q = q.ilike("name", `%${params.q}%`);
  if (params.available === "true") q = q.eq("available", true);
  const { data } = check(await q);
  return { suppliers: (data ?? []) as Supplier[] };
}

export async function getProducts(supplierId?: string) {
  if (!supabase) return mock({ products: [] as any[] });
  let q = supabase.from("products").select("*").eq("available", true);
  if (supplierId) q = q.eq("supplier_id", supplierId);
  const { data } = check(await q);
  return { products: data ?? [] };
}

// ---------- Orders (signed-in customer) ----------
export async function createOrder(p: OrderInput) {
  if (!supabase) return mock({ id: "ORD001", status: "pending" });
  const { data } = check(await supabase.from("orders").insert({
    supplier_id: p.supplierId, product_id: p.productId, quantity: p.quantity,
    delivery_type: p.deliveryType, delivery_address: p.deliveryAddress, delivery_date: p.deliveryDate,
  }).select().single());
  return data;
}

export async function getOrders() {
  if (!supabase) return mock({ orders: [] as any[] });
  const { data } = check(await supabase.from("orders").select("*").order("created_at", { ascending: false }));
  return { orders: data ?? [] };
}
