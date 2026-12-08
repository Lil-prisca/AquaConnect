import { Tabs } from "expo-router";
import SupplierBottomTabBar from "../../components/navigation/SupplierBottomTabBar";

export default function SupplierLayout() {
  return (
    <Tabs
      tabBar={(props) => <SupplierBottomTabBar {...props} />}
      screenOptions={{
        animation: "none",
        headerShown: false,
        tabBarHideOnKeyboard: true,
      }}
    >
      <Tabs.Screen name="index" options={{ title: "Home" }} />

      <Tabs.Screen name="supplierOrder" options={{ title: "Order" }} />

      <Tabs.Screen name="supplierWallet" options={{ title: "Wallet" }} />

      {/* Reached from the avatar on every supplier screen, not from the tab bar */}
      <Tabs.Screen name="profile" options={{ title: "Profile", href: null }} />
    </Tabs>
  );
}