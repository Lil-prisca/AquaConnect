// Pure price helpers. Prices differ by supplier, so every total is worked out
// from a supplier's own price list. Used by supplier.tsx to compare suppliers,
// and by orderStore to calculate the totals for the chosen one.

type PricedProduct = { id: string; price: number; fromPrice?: boolean };
type PricedSupplier = { prices: Record<string, number>; deliveryFee?: number };

export const priceAt = (s: PricedSupplier, productId: string, fallback: number) =>
  s.prices[productId] ?? fallback;

export const deliveryFeeAt = (s: PricedSupplier, fallback: number) => s.deliveryFee ?? fallback;

/** Items only, no delivery fee. Products priced "from" can't be in the basket, so they're skipped. */
export function itemsSubtotalAt(
  s: PricedSupplier,
  quantities: Record<string, number>,
  products: PricedProduct[],
) {
  return products.reduce(
    (sum, p) => (p.fromPrice ? sum : sum + (quantities[p.id] ?? 0) * priceAt(s, p.id, p.price)),
    0,
  );
}
