import type { ComponentProps } from "react";
import type { MaterialCommunityIcons } from "@expo/vector-icons";

export type McIcon = ComponentProps<typeof MaterialCommunityIcons>["name"];

// Matched by product id. Anything not listed falls back to the product's own emoji.
export const PRODUCT_ICONS: Record<string, McIcon> = {
  refill20: "water-outline",
  tanker: "truck-outline",
  sachet: "package-variant-closed",
  bottled: "bottle-soda-outline",
};
