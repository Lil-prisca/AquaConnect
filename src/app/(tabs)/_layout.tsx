import { Tabs } from "expo-router";
import BottomTabBar from "../../components/navigation/BotomTabBar";

// This layout defines the shared bottom-tab navigation for the main app pages.
export default function TabLayout() {
  return (
    <Tabs
      // Use the custom tab bar component while keeping Expo Router's screen state.
      tabBar={(props) => <BottomTabBar {...props} />}
      // The custom tab bar handles the visible header UI, so native headers are hidden.
      screenOptions={{ headerShown: false }}
    >
      {/* Each screen name must match a page file inside the (tabs) directory. */}
      <Tabs.Screen name="index" options={{ title: "Home" }} />
      <Tabs.Screen name="products" options={{ title: "Products" }} />
      <Tabs.Screen name="orders" options={{ title: "orders" }} />
    </Tabs>
  );
}
