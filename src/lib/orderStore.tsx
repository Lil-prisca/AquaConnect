import React, { createContext, useContext, useMemo, useState } from "react";

// Product catalogue shown on the "Select Water" screen.
export type Product = {
  id: string;
  title: string;
  badge: string;
  description: string;
  price: number;
  unit: string;
  // Tanker haulage is priced per trip and isn't picked with the stepper.
  fromPrice?: boolean;
  icon: string;
};

export const PRODUCTS: Product[] = [
  {
    id: "refill20",
    title: "20L Treated Refill",
    badge: "EXCHANGE",
    description: "Multi-stage UV + RO sterilized. Fits standard CWAY & Eva dispenser nozzles.",
    price: 3200,
    unit: "/ bottle",
    icon: "🥛",
  },
  {
    id: "sachet",
    title: "Pure Water Sachet Bag",
    badge: "MIN. 10 BAGS",
    description: "Bundle bag of 20 sachets (500ml each). Double micro-filtered, hygienically sealed.",
    price: 450,
    unit: "/ bag (20 sachets)",
    icon: "▦",
  },
  {
    id: "bottled",
    title: "Packaged Bottled Water",
    badge: "PACK",
    description: "Shrink-wrapped pack of 12 x 75cl premium bottled table water for homes and meetings.",
    price: 2800,
    unit: "/ pack",
    icon: "🍶",
  },
  {
    id: "tanker",
    title: "Bulk Clean Tanker Haulage",
    badge: "DIRECT PUMPING",
    description:
      "Clean treated municipal water dispatched in dedicated food-grade tankers (5,000L - 10,000L). Includes high-reach hose pumping.",
    price: 38000,
    unit: "/ 5,000L trip",
    fromPrice: true,
    icon: "🚚",
  },
];

export type Supplier = {
  id: string;
  name: string;
  initials: string;
  area: string;
  distanceKm: number;
  rating: number;
  reviews: string;
  speed: string;
  purity: string;
  deliveries: string;
};

export const SUPPLIERS: Supplier[] = [
  {
    id: "seyi",
    name: "Seyi Hydro clean & co.",
    initials: "SH",
    area: "Lekki Phase 1, Lagos",
    distanceKm: 1.8,
    rating: 4.8,
    reviews: "560+",
    speed: "25 mins",
    purity: "UV & RO 99.9%",
    deliveries: "1,420+",
  },
  {
    id: "treasures",
    name: "Treasure's water lim.",
    initials: "TW",
    area: "Lekki Hub",
    distanceKm: 1.4,
    rating: 4.5,
    reviews: "500+",
    speed: "25-40 mins",
    purity: "Sterile Hub",
    deliveries: "500+",
  },
];

export const DELIVERY_FEE = 1200;

export type OrderStatus = "dispatching" | "delivered";
export type RecentOrder = {
  id: string;
  when: string;
  summary: string;
  status: OrderStatus;
  eta?: string;
  total?: number;
};

export type PaymentMethod = "card" | "wallet" | "pos" | "ussd";

type Ctx = {
  quantities: Record<string, number>;
  setQty: (id: string, qty: number) => void;
  supplierId: string;
  setSupplierId: (id: string) => void;
  paymentMethod: PaymentMethod;
  setPaymentMethod: (m: PaymentMethod) => void;
  address: string;
  setAddress: (a: string) => void;
  itemsSubtotal: number;
  unitCount: number;
  typeCount: number;
  total: number;
  supplier: Supplier;
  reset: () => void;
};

const OrderContext = createContext<Ctx | null>(null);

// Sensible defaults that match the design mock-ups.
const DEFAULT_QTY: Record<string, number> = { refill20: 2, sachet: 10, bottled: 0 };

export function OrderProvider({ children }: { children: React.ReactNode }) {
  const [quantities, setQuantities] = useState<Record<string, number>>(DEFAULT_QTY);
  const [supplierId, setSupplierId] = useState("seyi");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("card");
  const [address, setAddress] = useState("");

  const value = useMemo<Ctx>(() => {
    const priced = PRODUCTS.filter((p) => !p.fromPrice);
    const itemsSubtotal = priced.reduce((sum, p) => sum + p.price * (quantities[p.id] ?? 0), 0);
    const unitCount = priced.reduce((sum, p) => sum + (quantities[p.id] ?? 0), 0);
    const typeCount = priced.filter((p) => (quantities[p.id] ?? 0) > 0).length;
    return {
      quantities,
      setQty: (id, qty) => setQuantities((q) => ({ ...q, [id]: Math.max(0, qty) })),
      supplierId,
      setSupplierId,
      paymentMethod,
      setPaymentMethod,
      address,
      setAddress,
      itemsSubtotal,
      unitCount,
      typeCount,
      total: itemsSubtotal + DELIVERY_FEE,
      supplier: SUPPLIERS.find((s) => s.id === supplierId) ?? SUPPLIERS[0],
      reset: () => setQuantities(DEFAULT_QTY),
    };
  }, [quantities, supplierId, paymentMethod, address]);

  return <OrderContext.Provider value={value}>{children}</OrderContext.Provider>;
}

export function useOrder() {
  const ctx = useContext(OrderContext);
  if (!ctx) throw new Error("useOrder must be used inside <OrderProvider>");
  return ctx;
}