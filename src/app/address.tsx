import { Redirect } from "expo-router";

// The "Need Water?" screen is built in the Orders tab (src/app/(tabs)/orders/index.tsx), so this route
// just forwards there. The Figma has no separate saved-address list screen yet; build it here if one is added.
export default function Address() {
  return <Redirect href="/(tabs)" />;
}
