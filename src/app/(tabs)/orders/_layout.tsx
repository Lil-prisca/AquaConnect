
import { Stack } from "expo-router";
import { OrderProvider } from "../../../lib/orderStore";

export default function OrdersLayout() {
  return (
    <OrderProvider>
      <Stack
        initialRouteName="index"
        screenOptions={{
          headerShown: false,
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="select" />
        <Stack.Screen name="review" />
        <Stack.Screen name="payment" />
        <Stack.Screen name="status" />
      </Stack>
    </OrderProvider>
  );
}
