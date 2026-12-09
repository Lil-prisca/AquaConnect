import { Stack } from "expo-router";

// Profile and its sub-screens (drivers, prices, bank account) sit in their own stack,
// so Back always returns to the previous screen.
export default function ProfileLayout() {
  return <Stack screenOptions={{ headerShown: false, animation: "slide_from_right" }} />;
}
