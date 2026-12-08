import { useSyncExternalStore } from "react";

// Supplier-side data and actions, shared by the Home, Orders and Wallet screens.
// Everything here is SAMPLE data held in memory. Replace the actions with calls to
// your backend, and load `state` from it. The hook's return shape can stay the same.

export type OrderStatus = "new" | "preparing" | "onTheWay" | "done";

export type SupplierOrder = {
  id: string;
  status: OrderStatus;
  area: string;
  minutesAgo: number;
  summary: string;
  total: number;
  customer: string;
  phone: string;
  address: string;
  payment: string;
  deliveryWhen: string;
};

export type Review = { id: string; name: string; stars: number; text: string };

type State = {
  business: { name: string; initials: string; verified: boolean; avatarUrl: string | null };
  open: boolean;
  orders: SupplierOrder[];
  todayEarnings: number;
  ordersToday: number;
  rating: number;
  reviewCount: number;
  balance: number;
  bank: { name: string; last4: string };
  week: { day: string; short: string; amount: number }[];
  reviews: Review[];
  lowStock: string[];
};

const order = (
  id: string,
  status: OrderStatus,
  area: string,
  minutesAgo: number,
  summary: string,
  total: number,
  customer: string,
  payment = "Paid by card",
): SupplierOrder => ({
  id,
  status,
  area,
  minutesAgo,
  summary,
  total,
  customer,
  phone: "+2348000000000",
  address: `${area}, Lagos`,
  payment,
  deliveryWhen: "As soon as possible",
});

let state: State = {
  business: { name: "Treasure’s Waters", initials: "TW", verified: true, avatarUrl: null },
  open: true,
  todayEarnings: 49600,
  ordersToday: 12,
  rating: 4.8,
  reviewCount: 126,
  balance: 186400,
  bank: { name: "Guaranty Trust Bank", last4: "4821" }, // SAMPLE
  week: [
    { day: "Monday", short: "M", amount: 38000 },
    { day: "Tuesday", short: "T", amount: 52000 },
    { day: "Wednesday", short: "W", amount: 29000 },
    { day: "Thursday", short: "T", amount: 41000 },
    { day: "Friday", short: "F", amount: 36500 },
    { day: "Saturday", short: "S", amount: 98000 },
    { day: "Sunday", short: "S", amount: 18200 },
  ],
  reviews: [
    { id: "r1", name: "Chidinma A.", stars: 5, text: "Arrived early and the water was well sealed. Thanks a lot." },
    { id: "r2", name: "Ekene K.", stars: 4, text: "Good service, though the driver was hard to reach." },
  ],
  lowStock: ["20L Full Tank", "Bottled water 75cl"],
  orders: [
    order("AQ-1043", "new", "Lekki", 2, "Full Tank 100L × 10", 12000, "Ada O."),
    order("AQ-1042", "new", "Ajah", 6, "Tanker 200L", 25000, "Bayo S.", "Pay on delivery (POS)"),
    order("AQ-1041", "new", "Chevron", 9, "Tanker 300L", 50000, "Ngozi E."),
    order("AQ-1038", "preparing", "Lekki Phase 2", 24, "20L Refill × 6", 19200, "Tobi A."),
    order("AQ-1037", "preparing", "Ikoyi", 31, "Bottled water 75cl × 4 packs", 11200, "Mariam B."),
    order("AQ-1036", "onTheWay", "Ikeja", 48, "Tanker 150L", 40000, "Femi D."),
    order("AQ-1035", "done", "Lekki", 95, "20L Refill × 2", 6400, "Kemi L."),
    order("AQ-1034", "done", "Victoria Island", 130, "Sachet bags × 10", 4500, "Uche N."),
    order("AQ-1033", "done", "Ajah", 170, "Tanker 100L", 18000, "Sade P."),
    order("AQ-1032", "done", "Lekki", 210, "20L Refill × 4", 12800, "Dayo F."),
    order("AQ-1031", "done", "Ikoyi", 260, "Bottled water 75cl × 2 packs", 5600, "Amaka I."),
    order("AQ-1030", "done", "Lekki Phase 2", 300, "20L Refill × 1", 3200, "Seun R."),
    order("AQ-1029", "done", "Ajah", 340, "Sachet bags × 20", 9000, "Ife C."),
  ],
};

const listeners = new Set<() => void>();
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};
const getState = () => state;
const update = (fn: (s: State) => State) => {
  state = fn(state);
  listeners.forEach((l) => l());
};
const setStatus = (id: string, status: OrderStatus) =>
  update((s) => ({ ...s, orders: s.orders.map((o) => (o.id === id ? { ...o, status } : o)) }));

export const supplierActions = {
  toggleOpen: () => update((s) => ({ ...s, open: !s.open })),
  accept: (id: string) => setStatus(id, "preparing"),
  reject: (id: string) =>
    update((s) => ({ ...s, orders: s.orders.filter((o) => o.id !== id) })),
  dispatch: (id: string) => setStatus(id, "onTheWay"),
  complete: (id: string) =>
    update((s) => {
      const o = s.orders.find((x) => x.id === id);
      if (!o) return s;
      return {
        ...s,
        // TODO: take your commission out before adding to the supplier's balance
        todayEarnings: s.todayEarnings + o.total,
        balance: s.balance + o.total,
        ordersToday: s.ordersToday + 1,
        orders: s.orders.map((x) => (x.id === id ? { ...x, status: "done" as const } : x)),
      };
    }),
  /** TODO: call your payout provider. This only lowers the balance. */
  withdraw: async (amount: number) => {
    await new Promise<void>((r) => setTimeout(r, 600));
    update((s) => ({ ...s, balance: Math.max(0, s.balance - amount) }));
  },
};

export function useSupplier() {
  const s = useSyncExternalStore(subscribe, getState, getState);
  const count = (status: OrderStatus) => s.orders.filter((o) => o.status === status).length;
  return {
    ...s,
    counts: {
      new: count("new"),
      preparing: count("preparing"),
      onTheWay: count("onTheWay"),
      done: count("done"),
    },
    ...supplierActions,
  };
}

export const agoLabel = (min: number) =>
  min < 1 ? "Just now" : min < 60 ? `${min} min ago` : `${Math.floor(min / 60)} hr ago`;
