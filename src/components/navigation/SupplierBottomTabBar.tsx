import React from "react";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import type { BottomTabBarProps } from "@react-navigation/bottom-tabs";

export default function SupplierBottomTabBar({ state, descriptors }: BottomTabBarProps) {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  // The keys are the FILE NAMES in app/(supplier)/.
  // profile is left out on purpose, so it never gets a tab.
  const tabs = {
    index: {
      label: "Home",
      icon: "water-outline",
      path: "/(supplier)",
    },
    supplierOrder: {
      label: "Orders",
      icon: "car-outline",
      path: "/(supplier)/supplierOrder",
    },
    supplierWallet: {
      label: "Wallet",
      icon: "wallet-outline",
      path: "/(supplier)/supplierWallet",
    },
      profile: {
      label: "Profile",
      icon: "person-outline",
      path: "/(supplier)/profile",
    },
  } as const;

  return (
    <View
      style={[
        styles.container,
        { height: 76 + insets.bottom, paddingBottom: insets.bottom },
      ]}
    >
      {state.routes.map((route, index) => {
        const tab = tabs[route.name as keyof typeof tabs];
        if (!tab) return null;

        const isFocused = state.index === index;
        const { options } = descriptors[route.key];

        return (
          <Pressable
            key={route.key}
            accessibilityRole="button"
            accessibilityState={{ selected: isFocused }}
            accessibilityLabel={options.tabBarAccessibilityLabel}
            onPress={() => {
              if (!isFocused) {
                router.navigate(tab.path);
              }
            }}
            style={styles.tab}
          >
            <Ionicons
              name={tab.icon}
              size={26}
              color={isFocused ? "#08749E" : "#777777"}
            />

            <Text style={[styles.label, isFocused && styles.activeLabel]}>
              {tab.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "space-around",
    borderTopWidth: 1,
    borderTopColor: "#EEEEEE",
  },

  tab: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },

  label: {
    fontSize: 12,
    fontWeight: "500",
    color: "#777777",
  },

  activeLabel: {
    color: "#08749E",
    fontWeight: "700",
  },
});