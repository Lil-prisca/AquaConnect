
import { Tabs } from "expo-router";
import BottomTabBar from "../../components/navigation/BotomTabBar";

export default function TabLayout() {
  return (
    <Tabs
      tabBar={(props) => <BottomTabBar {...props} />}
      screenOptions={{
        animation: "none",
        headerShown: false,
        tabBarHideOnKeyboard: true,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{ title: "Home" }}
      />

      <Tabs.Screen
        name="orders"
        options={{ title: "Orders" }}
      />

      <Tabs.Screen
        name="wallet"
        options={{ title: "Wallet" }}
      />

      <Tabs.Screen
        name="profile"
        options={{ title: "Profile" }}
      />
    </Tabs>
  );
}
