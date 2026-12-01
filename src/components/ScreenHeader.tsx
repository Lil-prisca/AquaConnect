import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { COLORS } from "../constants/theme";

type Props = {
  title: string;
  onBack?: () => void;
  // Home shows bell + avatar; Select Water shows a bag + avatar.
  right?: "bell" | "bag" | "none";
  bagDot?: boolean;
  divider?: boolean;
};

// Brand row ("Aquaconnect") plus a large screen title, shared by every order screen.
export default function ScreenHeader({ title, onBack, right = "none", bagDot, divider = true }: Props) {
  return (
    <View style={[styles.wrap, divider && styles.divider]}>
      <View style={styles.brandRow}>
        <View style={styles.brand}>
          <Text style={styles.logo}>💧</Text>
          <Text style={styles.brandText}>Aquaconnect</Text>
        </View>
        {right !== "none" && (
          <View style={styles.rightRow}>
            <View>
              <Text style={styles.rightIcon}>{right === "bell" ? "🔔" : "👜"}</Text>
              {bagDot && <View style={styles.dot} />}
            </View>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>👤</Text>
            </View>
          </View>
        )}
      </View>
      <View style={styles.titleRow}>
        {onBack ? (
          <Pressable onPress={onBack} hitSlop={12} style={styles.back}>
            <Text style={styles.backText}>‹</Text>
          </Pressable>
        ) : null}
        <Text style={styles.title}>{title}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingHorizontal: 20, paddingBottom: 10, backgroundColor: COLORS.bg },
  divider: { borderBottomWidth: 1, borderBottomColor: COLORS.text },
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 8,
  },
  brand: { flexDirection: "row", alignItems: "center", gap: 6 },
  logo: { fontSize: 20 },
  brandText: { fontSize: 20, fontWeight: "800", color: COLORS.text },
  rightRow: { flexDirection: "row", alignItems: "center", gap: 18 },
  rightIcon: { fontSize: 20 },
  dot: {
    position: "absolute",
    top: -2,
    right: -4,
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: COLORS.primary,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.primaryDark,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: { fontSize: 18, color: "#fff" },
  titleRow: { alignItems: "center", justifyContent: "center", marginTop: 8, minHeight: 44 },
  back: { position: "absolute", left: 0, top: 4 },
  backText: { fontSize: 36, lineHeight: 36, color: COLORS.text },
  title: { fontSize: 30, fontWeight: "800", color: COLORS.text },
});