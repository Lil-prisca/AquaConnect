import type { PaymentMethod } from "./orderStore";

// Order data used by the Track screen.
// The functions below return SAMPLE data so the screen works today.
// REPLACE the bodies with calls to your backend (Supabase, REST...). Keep the types.

export type OrderStatus =
  | "placed"
  | "confirmed"
  | "dispatched"
  | "arriving"
  | "delivered"
  | "cancelled";

export type Order = {
  id: string;
  status: OrderStatus;
  /** Minutes until arrival. Only meaningful while dispatched or arriving. */
  etaMinutes?: number;
  /** "As soon as possible" or a slot such as "Tomorrow · 10 am–12 pm" */
  deliveryWhen: string;
  scheduled: boolean;
  supplier: { name: string; phone: string };
  rider?: { name: string; phone: string; vehicle: string };
  lines: { title: string; qty: number; price: number }[];
  address: string;
  paymentMethod: PaymentMethod;
  total: number;
  /** One entry per status reached, in order. `at` is an ISO date string. */
  events: { status: OrderStatus; at: string }[];
  rating?: number;
};

export const PAYMENT_LABELS: Record<PaymentMethod, string> = {
  card: "Debit or credit card",
  wallet: "AquaWallet",
  pos: "POS on delivery",
  ussd: "USSD transfer",
};

export const TERMINAL: OrderStatus[] = ["delivered", "cancelled"];
export const CANCELLABLE: OrderStatus[] = ["placed", "confirmed"];

/* ---------------------------- sample data ---------------------------- */

const ago = (mins: number) => new Date(Date.now() - mins * 60_000).toISOString();
const delay = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

const SAMPLE: Record<string, Order> = {
  "AQ-94822": {
    id: "AQ-94822",
    status: "dispatched",
    etaMinutes: 18,
    deliveryWhen: "As soon as possible",
    scheduled: false,
    supplier: { name: "Seyi Hydro Clean & Co.", phone: "+2348000000000" },
    rider: { name: "Tunde A.", phone: "+2348000000001", vehicle: "White tanker · LND 482 XY" },
    lines: [{ title: "Potable Tanker Haul (5,000L)", qty: 1, price: 18000 }],
    address: "12 Admiralty Way, Lekki Phase 1, Lagos",
    paymentMethod: "wallet",
    total: 19500,
    events: [
      { status: "placed", at: ago(32) },
      { status: "confirmed", at: ago(27) },
      { status: "dispatched", at: ago(12) },
    ],
  },
  "AQ-94821": {
    id: "AQ-94821",
    status: "delivered",
    deliveryWhen: "As soon as possible",
    scheduled: false,
    supplier: { name: "Seyi Hydro Clean & Co.", phone: "+2348000000000" },
    lines: [{ title: "20L Treated Refill (Exchange)", qty: 2, price: 1200 }],
    address: "12 Admiralty Way, Lekki Phase 1, Lagos",
    paymentMethod: "card",
    total: 2400,
    events: [
      { status: "placed", at: ago(60 * 26) },
      { status: "confirmed", at: ago(60 * 26 - 4) },
      { status: "dispatched", at: ago(60 * 26 - 14) },
      { status: "arriving", at: ago(60 * 26 - 30) },
      { status: "delivered", at: ago(60 * 26 - 38) },
    ],
  },
};

/* ------------------------------- api ------------------------------- */

export async function getOrder(id: string): Promise<Order | null> {
  await delay(350);
  if (SAMPLE[id]) return { ...SAMPLE[id] };

  // Demo only: an order you just placed shows as "confirmed" until a backend exists.
  if (id.startsWith("AQ-")) {
    return {
      id,
      status: "confirmed",
      deliveryWhen: "As soon as possible",
      scheduled: false,
      supplier: { name: "Your supplier", phone: "" },
      lines: [],
      address: "",
      paymentMethod: "card",
      total: 0,
      events: [
        { status: "placed", at: ago(2) },
        { status: "confirmed", at: ago(1) },
      ],
    };
  }
  return null;
}

export type NewOrder = {
  supplier: { name: string; phone: string };
  lines: { title: string; qty: number; price: number }[];
  address: string;
  phone: string;
  paymentMethod: PaymentMethod;
  total: number;
  deliveryWhen: string;
  scheduled: boolean;
};

/** Saves a new order and returns its id. REPLACE with a POST to your backend. */
export async function createOrder(o: NewOrder): Promise<string> {
  await delay(500);
  const id = `AQ-${String(Date.now()).slice(-5)}`;
  SAMPLE[id] = {
    id,
    status: "confirmed",
    deliveryWhen: o.deliveryWhen,
    scheduled: o.scheduled,
    supplier: o.supplier,
    lines: o.lines,
    address: o.address,
    paymentMethod: o.paymentMethod,
    total: o.total,
    events: [
      { status: "placed", at: ago(1) },
      { status: "confirmed", at: new Date().toISOString() },
    ],
  };
  return id;
}

export async function cancelOrder(id: string): Promise<void> {
  await delay(400);
  const o = SAMPLE[id];
  if (o) {
    o.status = "cancelled";
    o.events = [...o.events, { status: "cancelled", at: new Date().toISOString() }];
  }
}

export async function rateOrder(id: string, stars: number): Promise<void> {
  await delay(200);
  if (SAMPLE[id]) SAMPLE[id].rating = stars;
}