import { Pressable, StyleSheet, Text, View } from "react-native";

import { Ionicons } from "@expo/vector-icons";

const BottomTabBar = ({ state, descriptors, navigation }) => {
  const icons = {
    index: "home-outline",
    products: "grid-outline",
    orders: "receipts-outline",
  };

  return (
    <View style={styles.container}>
      {state.routes.map((route, index) => {
        const { options } = descriptors[route.key];
        const label =
          options.tabBarLabel ??
          options.title ??
          (route.name === "index" ? "Home" : route.name);

        const isFocused = state.index === index;

        const iconName = icons[route.name];

        const onPress = () => {
          const event = navigation.emit({
            type: "tabPress",
            target: route.key,
            canPreventDefault: true,
          });

          if (!isFocused && !event.defaultPrevented) {
            navigation.navigate(route.name);
          }
        };

        return (
          <Pressable key={route.key} onPress={onPress} style={styles.tab}>
            <Ionicons
              name={iconName}
              size={24}
              color={isFocused ? "#222222" : "#999999"}
            />

            <Text style={[styles.label, isFocused && styles.activeLabel]}>
              {label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
};

export default BottomTabBar;

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    backgroundColor: "#ffffff",
    height: 70,
    alignItems: "center",
    justifyContent: "space-around",
    borderTopWidth: 1,
    borderTopColor: "#eeeeee",
    paddingBottom: 5,
  },
  tab: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },

  label: {
    fontSize: 12,
    color: "#999999",
  },
  activeLabel: {
    color: "#222222",
    fontWeight: "700",
  },
});
