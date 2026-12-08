import React, { createContext, useContext, useMemo, useState } from "react";
import { createOrder } from "./orders";
import { deliveryFeeAt, itemsSubtotalAt, priceAt } from "./pricing";

// Product catalogue shown on the "Select Water" screen.
export type Product = {
  id: string;
  title: string;
  badge: string;
  description: string;
  /** Standard price. A supplier can override it in its own `prices`. */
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
  speed: string; // shown to the customer, e.g. "25-40 mins"
  purity: string;
  deliveries: string;
  // NEW
  etaMinutes: number; // used to sort by fastest
  verified: boolean;
  phone?: string; // lets the customer call the supplier from Track
  /** Price per product id at THIS supplier. Anything missing uses the catalogue price. */
  prices: Record<string, number>;
  /** Overrides DELIVERY_FEE for this supplier (it often depends on distance). */
  deliveryFee?: number;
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
    etaMinutes: 25,
    verified: true,
    prices: {}, // uses the catalogue prices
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
    etaMinutes: 32,
    verified: true,
    // SAMPLE prices so supplier comparison has something to compare. Replace with the real price list.
    prices: { refill20: 3000, sachet: 480 },
  },
   {
    id: "Tinubu",
    name: "Tinubu's Life Incorporated.",
    initials: "TW",
    area: "Lekki Hub",
    distanceKm: 1.4,
    rating: 4.9,
    reviews: "1000+",
    speed: "15-20 mins",
    purity: "Sterile Hub",
    deliveries: "1000+",
    etaMinutes: 22,
    verified: true,
    // SAMPLE prices so supplier comparison has something to compare. Replace with the real price list.
    prices: { refill20: 2500, sachet: 420 },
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

// "urgent" = as soon as possible, "scheduled" = customer picks a time slot.
export type DeliveryMode = "urgent" | "scheduled";

type Ctx = {
  quantities: Record<string, number>;
  setQty: (id: string, qty: number) => void;
  supplierId: string;
  setSupplierId: (id: string) => void;
  // NEW: the customer must pick a supplier before choosing products
  supplierChosen: boolean;
  setSupplier: (s: Supplier) => void;
  // NEW: prices at the chosen supplier
  priceOf: (productId: string) => number;
  deliveryFee: number;
  paymentMethod: PaymentMethod;
  setPaymentMethod: (m: PaymentMethod) => void;
  address: string;
  setAddress: (a: string) => void;
  phone: string;
  setPhone: (p: string) => void;
  deliveryMode: DeliveryMode;
  setDeliveryMode: (m: DeliveryMode) => void;
  // e.g. "Today · 2–4 pm". null until the customer picks a slot.
  deliverySlot: string | null;
  setDeliverySlot: (s: string | null) => void;
  itemsSubtotal: number;
  unitCount: number;
  typeCount: number;
  total: number;
  supplier: Supplier;
  // NEW: creates the order and returns its id
  placeOrder: () => Promise<string>;
  lastOrderId: string | null;
  reset: () => void;
};

const OrderContext = createContext<Ctx | null>(null);

// Sensible defaults that match the design mock-ups.
const DEFAULT_QTY: Record<string, number> = { refill20: 0, sachet: 0, bottled: 0 };

export function OrderProvider({ children }: { children: React.ReactNode }) {
  const [quantities, setQuantities] = useState<Record<string, number>>(DEFAULT_QTY);
  const [supplierId, setSupplierId] = useState("seyi");
  const [supplierChosen, setSupplierChosen] = useState(false); // NEW
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("card");
  const [address, setAddress] = useState(""); // was "Lagos", which let a non-address pass validation
  const [phone, setPhone] = useState("");
  const [deliveryMode, setDeliveryModeState] = useState<DeliveryMode>("urgent");
  const [deliverySlot, setDeliverySlot] = useState<string | null>(null);
  const [lastOrderId, setLastOrderId] = useState<string | null>(null); // NEW

  const value = useMemo<Ctx>(() => {
    const supplier = SUPPLIERS.find((s) => s.id === supplierId) ?? SUPPLIERS[0];
    const priced = PRODUCTS.filter((p) => !p.fromPrice);

    // CHANGED: totals use the chosen supplier's prices and delivery fee
    const itemsSubtotal = itemsSubtotalAt(supplier, quantities, PRODUCTS);
    const deliveryFee = deliveryFeeAt(supplier, DELIVERY_FEE);
    const unitCount = priced.reduce((sum, p) => sum + (quantities[p.id] ?? 0), 0);
    const typeCount = priced.filter((p) => (quantities[p.id] ?? 0) > 0).length;
    const total = itemsSubtotal + deliveryFee;

    return {
      quantities,
      setQty: (id, qty) => setQuantities((q) => ({ ...q, [id]: Math.max(0, qty) })),
      supplierId,
      setSupplierId,
      supplierChosen,
      // Changing supplier keeps the basket; only the prices change
      setSupplier: (s) => {
        setSupplierId(s.id);
        setSupplierChosen(true);
      },
      priceOf: (productId) => {
        const base = PRODUCTS.find((p) => p.id === productId)?.price ?? 0;
        return priceAt(supplier, productId, base);
      },
      deliveryFee,
      paymentMethod,
      setPaymentMethod,
      address,
      setAddress,
      phone,
      setPhone,
      deliveryMode,
      // Switching back to "as soon as possible" drops any slot picked earlier.
      setDeliveryMode: (m) => {
        setDeliveryModeState(m);
        if (m === "urgent") setDeliverySlot(null);
      },
      deliverySlot,
      setDeliverySlot,
      itemsSubtotal,
      unitCount,
      typeCount,
      total,
      supplier,
      // NEW: swap createOrder in lib/orders.ts for a real backend call
      placeOrder: async () => {
        const id = await createOrder({
          supplier: { name: supplier.name, phone: supplier.phone ?? "" },
          lines: priced
            .filter((p) => (quantities[p.id] ?? 0) > 0)
            .map((p) => ({
              title: p.title,
              qty: quantities[p.id],
              price: priceAt(supplier, p.id, p.price),
            })),
          address,
          phone,
          paymentMethod,
          total,
          deliveryWhen:
            deliveryMode === "scheduled" && deliverySlot ? deliverySlot : "As soon as possible",
          scheduled: deliveryMode === "scheduled",
        });
        setLastOrderId(id);
        return id;
      },
      lastOrderId,
      reset: () => {
        setQuantities(DEFAULT_QTY);
        setAddress("");
        setPhone("");
        setDeliveryModeState("urgent");
        setDeliverySlot(null);
        setSupplierChosen(false); // NEW: the next order starts at the supplier again
      },
    };
  }, [quantities, supplierId, supplierChosen, paymentMethod, address, phone, deliveryMode, deliverySlot, lastOrderId]);

  return <OrderContext.Provider value={value}>{children}</OrderContext.Provider>;
}

export function useOrder() {
  const ctx = useContext(OrderContext);
  if (!ctx) throw new Error("useOrder must be used inside <OrderProvider>");
  return ctx;
}