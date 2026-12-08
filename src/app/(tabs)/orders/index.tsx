import React from "react";
import type { ComponentProps } from "react";
import {
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import ScreenHeader from "../../../components/ScreenHeader";
import { PRODUCTS, SUPPLIERS, useOrder, type RecentOrder } from "../../../lib/orderStore";
import { naira } from "../../../constants/theme";

// Main order page ("Need Water?"): categories, top supplier and recent orders.

// Local palette so this file works on its own. Move into constants/theme when you're ready.
const C = {
  primary: "#08749E",
  primaryPressed: "#065F82",
  ink: "#172033",
  body: "#555D68",
  muted: "#73777E",
  line: "#E8EDF1",
  bg: "#F7F9FB",
  card: "#FFFFFF",
  tint: "#E6F2F8",
  success: "#087B5B",
  successBg: "#E3F6EE",
  infoBg: "#D9EEF8",
  infoText: "#17415D",
};

type McIcon = ComponentProps<typeof MaterialCommunityIcons>["name"];

const CATEGORIES: { id: string; icon: McIcon; title: string; sub: string }[] = [
  { id: "refill20", icon: "water-outline", title: "20L Dispenser", sub: "Standard Cway bottle swap" },
  { id: "tanker", icon: "truck-outline", title: "Clean Tanker Haul", sub: "5,000L – 10,000L storage" },
  { id: "sachet", icon: "package-variant-closed", title: "Pure Water Sachets", sub: "20-bag bulk bundle packs" },
  { id: "bottled", icon: "bottle-soda-outline", title: "Bottled Packs", sub: "12× 75cl shrink-wrapped" },
];

const RECENT: RecentOrder[] = [
  {
    id: "AQ-94822",
    when: "Today, 14:10",
    summary: "1× Potable Tanker Haul (5,000L)",
    status: "dispatching",
    eta: "ETA: 18m",
  },
  {
    id: "AQ-94821",
    when: "Yesterday",
    summary: "2× 20L Treated Refill (Exchange)",
    status: "delivered",
    total: 2400,
  },
];

const PAD = 20;
const GAP = 12;

/* --------------------------- small pieces --------------------------- */

function SectionHeader({
  title,
  sub,
  action,
  onAction,
}: {
  title: string;
  sub?: string;
  action?: string;
  onAction?: () => void;
}) {
  return (
    <View style={styles.sectionRow}>
      <View style={styles.flex}>
        <Text style={styles.sectionTitle}>{title}</Text>
        {!!sub && <Text style={styles.sectionSub}>{sub}</Text>}
      </View>
      {!!action && (
        <Pressable
          onPress={onAction}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel={action}
          style={({ pressed }) => pressed && styles.pressed}
        >
          <Text style={styles.link}>{action}</Text>
        </Pressable>
      )}
    </View>
  );
}

function Stat({
  label,
  value,
  tone,
  last,
}: {
  label: string;
  value: string;
  tone?: "primary" | "success";
  last?: boolean;
}) {
  return (
    <View style={[styles.stat, !last && styles.statDivider]}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text
        style={[
          styles.statValue,
          tone === "primary" && { color: C.primary },
          tone === "success" && { color: C.success },
        ]}
        numberOfLines={1}
      >
        {value}
      </Text>
    </View>
  );
}

/* ------------------------------ screen ------------------------------ */

export default function OrdersHome() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const cardWidth = (width - PAD * 2 - GAP) / 2;
  const { setSupplier } = useOrder();
  const top = SUPPLIERS[2]; // swap for your preferred or best-rated supplier
  const short = top.name.split(" ")[0];

  // Lowest price for a product across all suppliers, straight from the store
  const priceFor = (id: string) => {
    const base = PRODUCTS.find((p) => p.id === id)?.price ?? 0;
    return `From ${naira(Math.min(...SUPPLIERS.map((s) => s.prices[id] ?? base)))}`;
  };

  // The supplier always comes before the products
  const goSuppliers = () => router.push("/orders/supplier");
  const orderFromTop = () => {
    setSupplier(top);
    router.push("/orders/select");
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScreenHeader title="Need Water?" right="bell" />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Water categories */}
        <SectionHeader title="Water Categories" action="View catalog" onAction={goSuppliers} />
        <View style={styles.grid}>
          {CATEGORIES.map((c) => (
            <Pressable
              key={c.id}
              onPress={goSuppliers}
              accessibilityRole="button"
              accessibilityLabel={`${c.title}. ${c.sub}. ${priceFor(c.id)}`}
              style={({ pressed }) => [styles.catCard, { width: cardWidth }, pressed && styles.pressedScale]}
            >
              <View style={styles.catTop}>
                <View style={styles.catIcon}>
                  <MaterialCommunityIcons name={c.icon} size={28} color={C.primary} />
                </View>
                <View style={styles.pricePill}>
                  <Text style={styles.priceText}>{priceFor(c.id)}</Text>
                </View>
              </View>
              <View>
                <Text style={styles.catTitle} numberOfLines={1}>
                  {c.title}
                </Text>
                <Text style={styles.catSub} numberOfLines={2}>
                  {c.sub}
                </Text>
              </View>
            </Pressable>
          ))}
        </View>

        {/* Supplier */}
        <SectionHeader
          title="Compare Top Suppliers"
          sub="NAFDAC approved & verified purity ratings"
          action="See all"
          onAction={goSuppliers}
        />

        <View style={styles.supplierCard}>
          <View style={styles.supplierTop}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{top.initials}</Text>
            </View>

            <View style={styles.flex}>
              <View style={styles.nameRow}>
                <Text style={styles.supplierName} numberOfLines={1}>
                  {top.name}
                </Text>
                <Ionicons name="checkmark-circle" size={18} color={C.primary} />
              </View>

              <View style={styles.ratingPill}>
                <Ionicons name="star" size={12} color="#F59E0B" />
                <Text style={styles.ratingText}>
                  {top.rating} ({top.reviews})
                </Text>
              </View>

              <View style={styles.locationRow}>
                <Ionicons name="location-outline" size={14} color={C.muted} />
                <Text style={styles.location} numberOfLines={1}>
                  {top.area} • {top.distanceKm} km
                </Text>
              </View>
            </View>
          </View>

          <View style={styles.stats}>
            <Stat label="Est. speed" value={top.speed} tone="primary" />
            <Stat label="Purity standard" value={top.purity} tone="success" />
            <Stat label="Deliveries" value={top.deliveries} last />
          </View>

          <View style={styles.supplierActions}>
            <Pressable
              onPress={orderFromTop}
              accessibilityRole="button"
              accessibilityLabel={`Order from ${short}`}
              style={({ pressed }) => [styles.orderButton, pressed && styles.orderButtonPressed]}
            >
              <Text style={styles.orderButtonText}>Order from {short}</Text>
              <Ionicons name="arrow-forward" size={18} color="#FFFFFF" />
            </Pressable>

            <Pressable
              onPress={goSuppliers}
              accessibilityRole="button"
              accessibilityLabel="See all suppliers"
              style={({ pressed }) => [styles.infoButton, pressed && styles.pressed]}
            >
              <Ionicons name="information-circle-outline" size={24} color={C.primary} />
            </Pressable>
          </View>
        </View>

        {/* Recent orders */}
        {/* Add action="History" onAction={() => router.push("/orders/history")} once history.tsx exists */}
        <SectionHeader title="Recent Orders" />

        <View style={styles.recentList}>
          {RECENT.map((order) => {
            const live = order.status === "dispatching";
            return (
              <Pressable
                key={order.id}
                onPress={() => router.push({ pathname: "/orders/track", params: { id: order.id } })}
                accessibilityRole="button"
                accessibilityLabel={`Order ${order.id}, ${order.summary}, ${live ? "dispatching" : "delivered"}`}
                style={({ pressed }) => [styles.recentCard, pressed && styles.pressedScale]}
              >
                <View style={[styles.recentIcon, !live && styles.recentIconDone]}>
                  {live ? (
                    <MaterialCommunityIcons name="truck-fast-outline" size={24} color={C.primary} />
                  ) : (
                    <Ionicons name="checkmark" size={24} color={C.success} />
                  )}
                </View>

                <View style={styles.flex}>
                  <Text style={styles.recentOrderId} numberOfLines={1}>
                    #{order.id}
                    <Text style={styles.recentWhen}> • {order.when}</Text>
                  </Text>
                  <Text style={styles.recentSummary} numberOfLines={2}>
                    {order.summary}
                  </Text>
                </View>

                <View style={styles.recentStatus}>
                  <View style={[styles.badge, live ? styles.badgeLive : styles.badgeDone]}>
                    <Text style={[styles.badgeText, live ? styles.badgeTextLive : styles.badgeTextDone]}>
                      {live ? "Dispatching" : "Delivered"}
                    </Text>
                  </View>
                  <Text style={[styles.recentMeta, live && { color: C.primary }]}>
                    {live ? order.eta : `₦${order.total?.toLocaleString() ?? "0"}`}
                  </Text>
                </View>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const soft = Platform.select({
  ios: {
    shadowColor: "#0B1F4D",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.06,
    shadowRadius: 14,
  },
  android: { elevation: 1 },
});

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg },
  flex: { flex: 1 },
  content: { paddingHorizontal: PAD, paddingBottom: 32 },
  pressed: { opacity: 0.6 },
  pressedScale: { transform: [{ scale: 0.98 }] },

  // Section headers
  sectionRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    marginTop: 28,
    marginBottom: 14,
  },
  sectionTitle: { fontSize: 20, fontWeight: "800", letterSpacing: -0.3, color: C.ink },
  sectionSub: { fontSize: 13, color: C.muted, marginTop: 3 },
  link: { fontSize: 14, fontWeight: "700", color: C.primary },

  // Categories
  grid: { flexDirection: "row", flexWrap: "wrap", gap: GAP },
  catCard: {
    minHeight: 176,
    padding: 14,
    justifyContent: "space-between",
    borderRadius: 20,
    backgroundColor: C.card,
    ...soft,
  },
  catTop: { flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between" },
  catIcon: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: C.tint,
    alignItems: "center",
    justifyContent: "center",
  },
  pricePill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: C.tint,
  },
  priceText: { fontSize: 12, fontWeight: "700", color: C.primary, fontVariant: ["tabular-nums"] },
  catTitle: { fontSize: 16, fontWeight: "700", color: C.ink, marginTop: 16 },
  catSub: { fontSize: 12.5, lineHeight: 18, color: C.muted, marginTop: 3 },

  // Supplier
  supplierCard: { padding: 16, borderRadius: 22, backgroundColor: C.card, ...soft },
  supplierTop: { flexDirection: "row", alignItems: "center", gap: 14 },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 20,
    backgroundColor: C.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: { fontSize: 22, fontWeight: "800", color: "#FFFFFF", letterSpacing: 0.5 },
  nameRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  supplierName: { fontSize: 16, fontWeight: "700", color: C.ink, flexShrink: 1 },
  ratingPill: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 4,
    marginTop: 6,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: "#FEF6E7",
  },
  ratingText: { fontSize: 12, fontWeight: "700", color: "#7A4B05" },
  locationRow: { flexDirection: "row", alignItems: "center", gap: 4, marginTop: 7 },
  location: { flexShrink: 1, fontSize: 12.5, color: C.muted },

  stats: {
    flexDirection: "row",
    marginTop: 18,
    paddingVertical: 12,
    borderRadius: 14,
    backgroundColor: C.bg,
  },
  stat: { flex: 1, alignItems: "center", paddingHorizontal: 6 },
  statDivider: { borderRightWidth: StyleSheet.hairlineWidth, borderRightColor: "#D6DEE4" },
  statLabel: { fontSize: 11, color: C.muted, textAlign: "center" },
  statValue: { fontSize: 13, fontWeight: "700", color: C.ink, marginTop: 4, textAlign: "center" },

  supplierActions: { flexDirection: "row", alignItems: "center", gap: 10, marginTop: 16 },
  orderButton: {
    flex: 1,
    height: 54,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderRadius: 999,
    backgroundColor: C.primary,
  },
  orderButtonPressed: { backgroundColor: C.primaryPressed, transform: [{ scale: 0.98 }] },
  orderButtonText: { fontSize: 15, fontWeight: "700", color: "#FFFFFF" },
  infoButton: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: C.tint,
    alignItems: "center",
    justifyContent: "center",
  },

  // Recent orders
  recentList: { gap: 10 },
  recentCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
    borderRadius: 18,
    backgroundColor: C.card,
    ...soft,
  },
  recentIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: C.tint,
    alignItems: "center",
    justifyContent: "center",
  },
  recentIconDone: { backgroundColor: C.successBg },
  recentOrderId: { fontSize: 13.5, fontWeight: "700", color: C.ink },
  recentWhen: { fontWeight: "400", color: C.muted },
  recentSummary: { fontSize: 12.5, lineHeight: 17, color: C.body, marginTop: 3 },
  recentStatus: { alignItems: "flex-end", gap: 6 },
  badge: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999 },
  badgeLive: { backgroundColor: C.infoBg },
  badgeDone: { backgroundColor: C.successBg },
  badgeText: { fontSize: 11, fontWeight: "700" },
  badgeTextLive: { color: C.infoText },
  badgeTextDone: { color: C.success },
  recentMeta: { fontSize: 12.5, fontWeight: "700", color: C.body, fontVariant: ["tabular-nums"] },
});