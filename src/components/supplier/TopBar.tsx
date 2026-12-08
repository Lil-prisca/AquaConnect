import React from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { C } from "../../constants/palette";

// Brand and profile button shown at the top of every supplier tab.
export default function TopBar({
  initials,
  avatarUrl,
  onAvatarPress,
}: {
  initials: string;
  avatarUrl?: string | null;
  onAvatarPress?: () => void;
}) {
  return (
    <View style={styles.bar}>
      <View style={styles.brand}>
        <Ionicons name="water" size={22} color={C.primary} />
        <Text style={styles.brandText}>Aquaconnect</Text>
      </View>

      <Pressable
        onPress={onAvatarPress}
        accessibilityRole="button"
        accessibilityLabel="Open profile"
        style={({ pressed }) => [styles.avatar, pressed && styles.pressed]}
      >
        {avatarUrl ? (
          <Image source={{ uri: avatarUrl }} style={styles.avatarImg} />
        ) : (
          <Text style={styles.initials}>{initials}</Text>
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingVertical: 6 },
  brand: { flexDirection: "row", alignItems: "center", gap: 6 },
  brandText: { fontSize: 20, fontWeight: "800", letterSpacing: -0.4, color: "#0B1F4D" },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    overflow: "hidden",
    backgroundColor: C.ink,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarImg: { width: "100%", height: "100%" },
  initials: { fontSize: 15, fontWeight: "800", color: "#FFFFFF", letterSpacing: 0.5 },
  pressed: { opacity: 0.7 },
});
