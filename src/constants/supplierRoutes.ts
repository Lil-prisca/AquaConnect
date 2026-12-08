// Every supplier-side navigation target in one place.
// Group-qualified paths, so they can't be confused with the customer app's screens.
// The file names match the Tabs.Screen names in app/(supplier)/_layout.tsx.
export const SUPPLIER_ROUTES = {
  home: "/(supplier)",
  orders: "/(supplier)/supplierOrder",
  wallet: "/(supplier)/supplierWallet",
  profile: "/(supplier)/profile",
} as const;