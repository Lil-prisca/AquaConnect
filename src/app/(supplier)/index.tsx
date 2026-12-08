import React from "react";
import {
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Switch,
  Text,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import type { Href } from "expo-router";
import OrderCard, { ActionButton } from "../../components/supplier/OrderCard";
import TopBar from "../../components/supplier/TopBar";
import { naira } from "../../constants/theme";
import { C, softShadow } from "../../constants/palette";
import { SUPPLIER_ROUTES } from "../../constants/supplierRoutes";
import { useSupplier } from "../../lib/supplierStore";

// Supplier Home: are you open, how today is going, and what needs a decision now.

const PREVIEW = 3; // new orders shown here; the rest are on the Orders screen

export default function SupplierHome() {
  const router = useRouter();
  const s = useSupplier();
  const go = (href: string, params?: Record<string, string>) =>
    router.push((params ? { pathname: href, params } : href) as Href);

  const newOrders = s.orders
    .filter((o) => o.status === "new")
    .sort((a, b) => a.minutesAgo - b.minutesAgo);

  const tiles = [
    { key: "new", label: "New", value: s.counts.new, hot: s.counts.new > 0 },
    { key: "preparing", label: "Preparing", value: s.counts.preparing, hot: false },
    { key: "done", label: "Delivered", value: s.counts.done, hot: false },
  ] as const;

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <TopBar
          initials={s.business.initials}
          avatarUrl={s.business.avatarUrl}
          onAvatarPress={() => go(SUPPLIER_ROUTES.profile)}
        />

        {/* Greeting */}
        <View style={styles.greeting}>
          <Text style={styles.welcome}>Welcome back</Text>
          <View style={styles.nameRow}>
            <Text style={styles.business} numberOfLines={1}>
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

        {/* Open / paused */}
        <View style={[styles.status, !s.open && styles.statusOff]}>
          <View style={[styles.dot, !s.open && styles.dotOff]} />
          <View style={styles.flex}>
            <Text style={styles.statusTitle}>{s.open ? "Accepting orders" : "Orders paused"}</Text>
            <Text style={styles.statusSub}>
              {s.open ? "Customers can see you as open." : "Customers can’t order from you right now."}
            </Text>
          </View>
          <Switch
            value={s.open}
            onValueChange={s.toggleOpen}
            trackColor={{ false: "#CBD5DD", true: "#16A34A" }}
            thumbColor="#FFFFFF"
            ios_backgroundColor="#CBD5DD"
            accessibilityLabel="Accepting orders"
          />
        </View>

        {/* Earnings */}
        <Pressable
          onPress={() => go(SUPPLIER_ROUTES.wallet)}
          accessibilityRole="button"
          accessibilityLabel={`Today's earnings ${naira(s.todayEarnings)}. Open earnings`}
          style={({ pressed }) => [styles.earnings, pressed && styles.pressedScale]}
        >
          <View style={[styles.ripple, { width: 120, height: 120, borderRadius: 60 }]} />
          <View style={[styles.ripple, { width: 210, height: 210, borderRadius: 105 }]} />
          <View style={[styles.ripple, { width: 310, height: 310, borderRadius: 155 }]} />

          <View style={styles.earnTop}>
            <Text style={styles.earnLabel}>Today’s earnings</Text>
            <Ionicons name="chevron-forward" size={20} color="rgba(255,255,255,0.8)" />
          </View>
          <Text style={styles.earnAmount}>{naira(s.todayEarnings)}</Text>
          <View style={styles.earnMeta}>
            <Text style={styles.earnMetaText}>{s.ordersToday} orders today</Text>
            <View style={styles.earnRating}>
              <Ionicons name="star" size={13} color="#FBBF24" />
              <Text style={styles.earnMetaText}>{s.rating}</Text>
            </View>
          </View>
        </Pressable>

        {/* Counts */}
        <View style={styles.tiles}>
          {tiles.map((t) => (
            <Pressable
              key={t.key}
              onPress={() => go(SUPPLIER_ROUTES.orders, { tab: t.key })}
              accessibilityRole="button"
              accessibilityLabel={`${t.value} ${t.label.toLowerCase()} orders`}
              style={({ pressed }) => [styles.tile, t.hot && styles.tileHot, pressed && styles.pressedScale]}
            >
              <Text style={[styles.tileValue, t.hot && styles.tileValueHot]}>{t.value}</Text>
              <Text style={[styles.tileLabel, t.hot && styles.tileLabelHot]}>{t.label}</Text>
            </Pressable>
          ))}
        </View>

        {/* New orders */}
        <View style={styles.sectionRow}>
          <Text style={styles.sectionTitle}>New orders</Text>
          {newOrders.length > 0 && (
            <Pressable
              onPress={() => go(SUPPLIER_ROUTES.orders, { tab: "new" })}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel="See all new orders"
            >
              <Text style={styles.link}>See all</Text>
            </Pressable>
          )}
        </View>

        {newOrders.length === 0 ? (
          <View style={styles.empty}>
            <Ionicons name="checkmark-done-outline" size={26} color={C.primary} />
            <Text style={styles.emptyTitle}>You’re all caught up</Text>
            <Text style={styles.emptyText}>New orders will show up here as they come in.</Text>
          </View>
        ) : (
          <View style={styles.list}>
            {newOrders.slice(0, PREVIEW).map((o) => (
              <OrderCard key={o.id} order={o}>
                <ActionButton
                  label="Review order"
                  onPress={() => go(SUPPLIER_ROUTES.orders, { tab: "new", id: o.id })}
                />
              </OrderCard>
            ))}
          </View>
        )}

        {/* Low stock */}
        {s.lowStock.length > 0 && (
          <View style={styles.stock}>
            <Ionicons name="alert-circle-outline" size={22} color={C.warn} />
            <View style={styles.flex}>
              <Text style={styles.stockTitle}>Low stock</Text>
              <Text style={styles.stockText}>{s.lowStock.join(" and ")} are running low.</Text>
            </View>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: C.bg,
    paddingTop: Platform.OS === "android" ? StatusBar.currentHeight ?? 0 : 0,
  },
  flex: { flex: 1 },
  content: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 36 },
  pressedScale: { transform: [{ scale: 0.98 }] },

  greeting: { marginTop: 18 },
  welcome: { fontSize: 14.5, color: C.muted },
  nameRow: { flexDirection: "row", alignItems: "center", flexWrap: "wrap", gap: 10, marginTop: 2 },
  business: { fontSize: 28, fontWeight: "800", letterSpacing: -0.6, color: C.ink, flexShrink: 1 },
  verified: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: C.successBg,
  },
  verifiedText: { fontSize: 12, fontWeight: "700", color: "#166534" },

  status: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginTop: 18,
    paddingVertical: 14,
    paddingLeft: 16,
    paddingRight: 12,
    borderRadius: 18,
    backgroundColor: C.card,
    ...softShadow,
  },
  statusOff: { backgroundColor: "#EEF1F4" },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: "#16A34A" },
  dotOff: { backgroundColor: "#94A3B8" },
  statusTitle: { fontSize: 15.5, fontWeight: "700", color: C.ink },
  statusSub: { fontSize: 12.5, color: C.muted, marginTop: 2 },

  earnings: {
    marginTop: 14,
    padding: 20,
    borderRadius: 24,
    backgroundColor: C.primary,
    overflow: "hidden",
  },
  ripple: {
    position: "absolute",
    right: -60,
    bottom: -70,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.16)",
  },
  earnTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  earnLabel: { fontSize: 14, color: "rgba(255,255,255,0.85)" },
  earnAmount: {
    fontSize: 40,
    fontWeight: "800",
    letterSpacing: -1,
    color: "#FFFFFF",
    marginTop: 6,
    fontVariant: ["tabular-nums"],
  },
  earnMeta: { flexDirection: "row", alignItems: "center", gap: 16, marginTop: 8 },
  earnMetaText: { fontSize: 13.5, color: "rgba(255,255,255,0.85)" },
  earnRating: { flexDirection: "row", alignItems: "center", gap: 4 },

  tiles: { flexDirection: "row", gap: 10, marginTop: 14 },
  tile: {
    flex: 1,
    minHeight: 92,
    justifyContent: "space-between",
    padding: 14,
    borderRadius: 18,
    backgroundColor: C.card,
    ...softShadow,
  },
  tileHot: { backgroundColor: C.ink },
  tileValue: { fontSize: 30, fontWeight: "800", letterSpacing: -0.6, color: C.ink, fontVariant: ["tabular-nums"] },
  tileValueHot: { color: "#FFFFFF" },
  tileLabel: { fontSize: 13.5, color: C.muted },
  tileLabelHot: { color: "rgba(255,255,255,0.8)" },

  sectionRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 28, marginBottom: 12 },
  sectionTitle: { fontSize: 20, fontWeight: "800", letterSpacing: -0.3, color: C.ink },
  link: { fontSize: 14, fontWeight: "700", color: C.primary },
  list: { gap: 12 },

  empty: { alignItems: "center", gap: 6, paddingVertical: 28, paddingHorizontal: 24, borderRadius: 20, backgroundColor: C.card, ...softShadow },
  emptyTitle: { fontSize: 16, fontWeight: "700", color: C.ink, marginTop: 4 },
  emptyText: { fontSize: 13.5, lineHeight: 20, color: C.muted, textAlign: "center" },

  stock: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    marginTop: 20,
    padding: 16,
    borderRadius: 18,
    backgroundColor: C.warnBg,
  },
  stockTitle: { fontSize: 14.5, fontWeight: "700", color: C.warn },
  stockText: { fontSize: 13.5, lineHeight: 20, color: C.warn, marginTop: 2 },
});
