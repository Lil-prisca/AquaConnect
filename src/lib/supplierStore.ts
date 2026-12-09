import { useSyncExternalStore } from "react";

// Supplier-side data and actions, shared by the Home, Orders and Wallet screens.
// Everything here is SAMPLE data held in memory. Replace the actions with calls to
// your backend, and load `state` from it. The hook's return shape can stay the same.

export type OrderStatus = "new" | "preparing" | "onTheWay" | "done";

export type Driver = {
  id: string;
  name: string;
  phone: string;
  vehicle: string; // one of VEHICLES
  plate: string;
  active: boolean; // false = not available for deliveries
};

/** Copy of the driver kept on the order, so its details survive later edits to the driver. */
export type DriverSnapshot = Pick<Driver, "id" | "name" | "phone" | "vehicle" | "plate">;

export const VEHICLES = ["Tanker truck", "Pickup van", "Motorbike", "Tricycle"];

export type PriceItem = {
  id: string;
  name: string;
  unit: string;
  price: number;
  active: boolean; // false = hidden from customers
  custom: boolean; // true = added by the supplier, so its name and unit can be edited
};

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
  /** Set when the order is sent out for delivery. */
  driver?: DriverSnapshot;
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
  drivers: Driver[];
  products: PriceItem[];
  deliveryFee: number;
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
  drivers: [
    { id: "d1", name: "Tunde Adeyemi", phone: "+2348000000001", vehicle: "Tanker truck", plate: "LND 482 XY", active: true },
    { id: "d2", name: "Ikenna Obi", phone: "+2348000000002", vehicle: "Pickup van", plate: "EKY 213 AB", active: true },
    { id: "d3", name: "Sule Garba", phone: "+2348000000003", vehicle: "Motorbike", plate: "KJA 907 CD", active: true },
  ],
  // SAMPLE prices. The customer app shows these when comparing suppliers.
  products: [
    { id: "refill20", name: "20L Treated Refill", unit: "per bottle", price: 3200, active: true, custom: false },
    { id: "sachet", name: "Pure Water Sachet Bag", unit: "per bag (20 sachets)", price: 450, active: true, custom: false },
    { id: "bottled", name: "Packaged Bottled Water", unit: "per pack (12 × 75cl)", price: 2800, active: true, custom: false },
    { id: "tanker", name: "Bulk Clean Tanker Haulage", unit: "per 5,000L trip", price: 38000, active: true, custom: false },
  ],
  deliveryFee: 1200,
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
    {
      ...order("AQ-1036", "onTheWay", "Ikeja", 48, "Tanker 150L", 40000, "Femi D."),
      driver: { id: "d1", name: "Tunde Adeyemi", phone: "+2348000000001", vehicle: "Tanker truck", plate: "LND 482 XY" },
    },
    order("AQ-1035", "done", "Lekki", 95, "20L Refill × 2", 6400, "Kemi L."),
    order("AQ-1034", "done", "Victoria Island", 130, "Sachet bags × 10", 4500, "Uche N."),
    order("AQ-1033", "done", "Ajah", 170, "Tanker 100L", 18000, "Sade P."),
    order("AQ-1032", "done", "Lekki", 210, "20L Refill × 4", 12800, "Dayo F."),
    order("AQ-1031", "done", "Ikoyi", 260, "Bottled water 75cl × 2 packs", 5600, "Amaka I."),
    order("AQ-1030", "done", "Lekki Phase 2", 300, "20L Refill × 1", 3200, "Seun R."),
    order("AQ-1029", "done", "Ajah", 340, "Sachet bags × 20", 9000, "Ife C."),
  ],
};

const isBusy = (s: State, driverId: string) =>
  s.orders.some((o) => o.status === "onTheWay" && o.driver?.id === driverId);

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
  /** Sends an order out for delivery with the chosen driver. */
  dispatch: (id: string, driverId: string) =>
    update((s) => {
      const d = s.drivers.find((x) => x.id === driverId);
      if (!d) return s;
      const driver: DriverSnapshot = {
        id: d.id,
        name: d.name,
        phone: d.phone,
        vehicle: d.vehicle,
        plate: d.plate,
      };
      return {
        ...s,
        orders: s.orders.map((o) => (o.id === id ? { ...o, status: "onTheWay" as const, driver } : o)),
      };
    }),

  // ---- drivers ----
  addDriver: (d: Omit<Driver, "id">) => {
    const id = `d${Date.now()}`;
    update((s) => ({ ...s, drivers: [...s.drivers, { ...d, id }] }));
    return id;
  },
  updateDriver: (id: string, patch: Partial<Omit<Driver, "id">>) =>
    update((s) => ({ ...s, drivers: s.drivers.map((d) => (d.id === id ? { ...d, ...patch } : d)) })),
  /** Returns false (and does nothing) while the driver is out on a delivery. */
  removeDriver: (id: string) => {
    if (isBusy(state, id)) return false;
    update((s) => ({ ...s, drivers: s.drivers.filter((d) => d.id !== id) }));
    return true;
  },

  // ---- prices ----
  setProduct: (id: string, patch: Partial<Omit<PriceItem, "id" | "custom">>) =>
    update((s) => ({ ...s, products: s.products.map((p) => (p.id === id ? { ...p, ...patch } : p)) })),
  addProduct: (p: Pick<PriceItem, "name" | "unit" | "price">) =>
    update((s) => ({
      ...s,
      products: [...s.products, { ...p, id: `p${Date.now()}`, active: true, custom: true }],
    })),
  removeProduct: (id: string) =>
    update((s) => ({ ...s, products: s.products.filter((p) => !(p.id === id && p.custom)) })),
  setDeliveryFee: (fee: number) => update((s) => ({ ...s, deliveryFee: fee })),

  // ---- payouts ----
  saveBank: (name: string, accountNumber: string) =>
    update((s) => ({ ...s, bank: { name, last4: accountNumber.slice(-4) } })),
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
    /** True while the driver has an order on the way. */
    isDriverBusy: (driverId: string) => isBusy(s, driverId),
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
