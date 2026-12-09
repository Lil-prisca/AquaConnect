import React from "react";
import type { ComponentProps } from "react";
import { Alert, Image, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import type { Href } from "expo-router";
import { Screen, initialsOf } from "../../../components/supplier/ui";
import { C, softShadow } from "../../../constants/palette";
import { SUPPLIER_ROUTES } from "../../../constants/supplierRoutes";
import { useSupplier } from "../../../lib/supplierStore";

// Supplier profile: who you are, and everything you manage.

type IconName = ComponentProps<typeof Ionicons>["name"];

export default function SupplierProfile() {
  const router = useRouter();
  const s = useSupplier();
  const go = (href: string) => router.push(href as Href);

  const activeDrivers = s.drivers.filter((d) => d.active).length;
  const onDelivery = s.drivers.filter((d) => s.isDriverBusy(d.id)).length;
  const live = s.products.filter((p) => p.active).length;

  const menu: { key: string; icon: IconName; title: string; sub: string; href: string }[] = [
    {
      key: "drivers",
      icon: "car-outline",
      title: "My drivers",
      sub:
        s.drivers.length === 0
          ? "Add the people who deliver for you"
          : `${activeDrivers} available${onDelivery ? `, ${onDelivery} on a delivery` : ""}`,
      href: SUPPLIER_ROUTES.drivers,
    },
    {
      key: "prices",
      icon: "pricetag-outline",
      title: "Prices",
      sub: `${live} ${live === 1 ? "product" : "products"} on sale`,
      href: SUPPLIER_ROUTES.prices,
    },
    {
      key: "bank",
      icon: "business-outline",
      title: "Bank account",
      sub: `${s.bank.name}, ending ${s.bank.last4}`,
      href: SUPPLIER_ROUTES.bank,
    },
  ];

  const logOut = () =>
    Alert.alert("Log out?", "You’ll need to sign in again to see your orders.", [
      { text: "Stay logged in", style: "cancel" },
      {
        text: "Log out",
        style: "destructive",
        onPress: () => {
          // TODO: clear the session, then go to your login screen
          router.replace(SUPPLIER_ROUTES.login as Href);
        },
      },
    ]);

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Profile</Text>

        {/* Identity */}
        <View style={styles.identity}>
          <View style={styles.avatarRing}>
            <View style={styles.avatar}>
              {s.business.avatarUrl ? (
                <Image source={{ uri: s.business.avatarUrl }} style={styles.avatarImg} />
              ) : (
                <Text style={styles.initials}>{initialsOf(s.business.name)}</Text>
              )}
            </View>
          </View>

          <View style={styles.flex}>
            <Text style={styles.name} numberOfLines={2}>
              {s.business.name}
            </Text>
            {s.business.verified && (
              <View style={styles.verified}>
                <Ionicons name="checkmark-circle" size={14} color={C.success} />
                <Text style={styles.verifiedText}>Verified safe</Text>
              </View>
            )}
          </View>
        </View>

        {/* Numbers */}
        <View style={styles.stats}>
          <View style={styles.stat}>
            <View style={styles.starRow}>
              <Ionicons name="star" size={16} color="#F59E0B" />
              <Text style={styles.statValue}>{s.rating}</Text>
            </View>
            <Text style={styles.statLabel}>{s.reviewCount} reviews</Text>
          </View>
          <View style={[styles.stat, styles.statMid]}>
            <Text style={styles.statValue}>{s.counts.done}</Text>
            <Text style={styles.statLabel}>Delivered</Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statValue}>{activeDrivers}</Text>
            <Text style={styles.statLabel}>Drivers</Text>
          </View>
        </View>

        {/* Manage */}
        <View style={styles.menu}>
          {menu.map((m, i) => (
            <Pressable
              key={m.key}
              onPress={() => go(m.href)}
              accessibilityRole="button"
              accessibilityLabel={`${m.title}. ${m.sub}`}
              android_ripple={{ color: "#E8EEFC" }}
              style={({ pressed }) => [styles.row, i < menu.length - 1 && styles.divider, pressed && styles.rowPressed]}
            >
              <View style={styles.rowIcon}>
                <Ionicons name={m.icon} size={22} color={C.primary} />
              </View>
              <View style={styles.flex}>
                <Text style={styles.rowTitle}>{m.title}</Text>
                <Text style={styles.rowSub} numberOfLines={1}>
                  {m.sub}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#94A3B8" />
            </Pressable>
          ))}
        </View>

        <Pressable
          onPress={logOut}
          accessibilityRole="button"
          style={({ pressed }) => [styles.logout, pressed && styles.rowPressed]}
        >
          <Ionicons name="log-out-outline" size={21} color={C.danger} />
          <Text style={styles.logoutText}>Log out</Text>
        </Pressable>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 40 },
  title: { fontSize: 30, fontWeight: "800", letterSpacing: -0.7, color: C.ink },

  identity: { flexDirection: "row", alignItems: "center", gap: 16, marginTop: 22 },
  avatarRing: {
    width: 88,
    height: 88,
    borderRadius: 44,
    borderWidth: 3,
    borderColor: C.tint,
    backgroundColor: C.card,
    alignItems: "center",
    justifyContent: "center",
  },
  avatar: { width: 76, height: 76, borderRadius: 38, overflow: "hidden", backgroundColor: C.ink, alignItems: "center", justifyContent: "center" },
  avatarImg: { width: "100%", height: "100%" },
  initials: { fontSize: 26, fontWeight: "800", color: "#FFFFFF", letterSpacing: 0.5 },
  name: { fontSize: 22, fontWeight: "800", letterSpacing: -0.4, color: C.ink },
  verified: { flexDirection: "row", alignItems: "center", alignSelf: "flex-start", gap: 4, marginTop: 8, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999, backgroundColor: C.successBg },
  verifiedText: { fontSize: 12, fontWeight: "700", color: "#166534" },

  stats: { flexDirection: "row", marginTop: 22, paddingVertical: 16, borderRadius: 20, backgroundColor: C.card, ...softShadow },
  stat: { flex: 1, alignItems: "center", gap: 4 },
  statMid: { borderLeftWidth: StyleSheet.hairlineWidth, borderRightWidth: StyleSheet.hairlineWidth, borderColor: C.line },
  starRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  statValue: { fontSize: 20, fontWeight: "800", color: C.ink, fontVariant: ["tabular-nums"] },
  statLabel: { fontSize: 12.5, color: C.muted },

  menu: { marginTop: 22, borderRadius: 22, backgroundColor: C.card, overflow: "hidden", ...softShadow },
  row: { flexDirection: "row", alignItems: "center", gap: 14, minHeight: 78, paddingHorizontal: 16, backgroundColor: C.card },
  divider: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: C.line },
  rowPressed: { backgroundColor: "#F3F6FD" },
  rowIcon: { width: 46, height: 46, borderRadius: 15, backgroundColor: C.tint, alignItems: "center", justifyContent: "center" },
  rowTitle: { fontSize: 16, fontWeight: "700", color: C.ink },
  rowSub: { fontSize: 13, color: C.muted, marginTop: 2 },

  logout: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, minHeight: 56, marginTop: 14, borderRadius: 18, backgroundColor: C.card },
  logoutText: { fontSize: 15.5, fontWeight: "700", color: C.danger },
});
