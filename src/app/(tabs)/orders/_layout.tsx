import { Stack } from "expo-router";
import { OrderProvider } from "../../../lib/orderStore";

// Orders stack: every screen draws its own ScreenHeader, so the native header is off.
// OrderProvider wraps the whole stack so every checkout screen shares one cart.
export default function OrdersLayout() {
  return (
    <OrderProvider>
      <Stack screenOptions={{ headerShown: false }}>
        {/* After an order is placed there is no swiping back into checkout */}
        
      </Stack>
    </OrderProvider>
  );
}