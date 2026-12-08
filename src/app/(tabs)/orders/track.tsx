import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Alert,
  Linking,
  Pressable,
  RefreshControl,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import type { Href } from "expo-router";
import PrimaryButton from "../../../components/PrimaryButton";
import ScreenHeader from "../../../components/ScreenHeader";
import { naira } from "../../../constants/theme";
import { C, softShadow } from "../../../constants/palette";
import type { McIcon } from "../../../constants/productIcons";
import {
  CANCELLABLE,
  PAYMENT_LABELS,
  TERMINAL,
  cancelOrder,
  getOrder,
  rateOrder,
  type Order,
  type OrderStatus,
} from "../../../lib/orders";

// Track order: where it is now, what happened so far, who is delivering.
// Open with: router.push({ pathname: "/orders/track", params: { id: "AQ-94822" } })

const POLL_MS = 15000;

const STEPS: { key: Exclude<OrderStatus, "cancelled">; title: string; sub: string; icon: McIcon }[] = [
  { key: "placed", title: "Order placed", sub: "We’ve received your order", icon: "receipt-text-outline" },
  { key: "confirmed", title: "Supplier confirmed", sub: "Your water is being prepared", icon: "storefront-outline" },
  { key: "dispatched", title: "On the way", sub: "Your rider has left the hub", icon: "truck-fast-outline" },
  { key: "arriving", title: "Arriving", sub: "Your rider is nearby", icon: "map-marker-radius-outline" },
  { key: "delivered", title: "Delivered", sub: "Enjoy your water", icon: "check-circle-outline" },
];

const time = (iso?: string) =>
  iso ? new Date(iso).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }) : "";

function hero(o: Order): { icon: McIcon; tone: "live" | "done" | "off"; title: string; sub: string } {
  switch (o.status) {
    case "placed":
      return { icon: "receipt-text-outline", tone: "live", title: "Order received", sub: "Waiting for your supplier to confirm." };
    case "confirmed":
      return {
        icon: "storefront-outline",
        tone: "live",
        title: "Supplier confirmed",
        sub: o.scheduled ? `Scheduled for ${o.deliveryWhen}` : "Your water is being prepared.",
      };
    case "dispatched":
      return {
        icon: "truck-fast-outline",
        tone: "live",
        title: o.etaMinutes ? `Arriving in about ${o.etaMinutes} min` : "On the way",
        sub: "Your rider has left the hub.",
      };
    case "arriving":
      return { icon: "map-marker-radius-outline", tone: "live", title: "Your rider is nearby", sub: "Please be ready to receive your water." };
    case "delivered":
      return {
        icon: "check-circle-outline",
        tone: "done",
        title: "Delivered",
        sub: `Delivered at ${time(o.events.find((e) => e.status === "delivered")?.at)}`,
      };
    default:
      return { icon: "close-circle-outline", tone: "off", title: "Order cancelled", sub: "This order was cancelled." };
  }
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value}</Text>
    </View>
  );
}

/* ------------------------------ screen ------------------------------ */

export default function TrackOrder() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();

  const [order, setOrder] = useState<Order | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "notfound" | "error">("loading");
  const [refreshing, setRefreshing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [stars, setStars] = useState(0);
  const hasOrder = useRef(false);

  const load = useCallback(
    async (quiet = false) => {
      if (!id) return setState("notfound");
      try {
        const o = await getOrder(id);
        if (!o) return setState("notfound");
        hasOrder.current = true;
        setOrder(o);
        if (o.rating) setStars(o.rating);
        setState("ready");
      } catch {
        // a failed background refresh must not wipe an order already on screen
        if (!quiet || !hasOrder.current) setState("error");
      }
    },
    [id],
  );

  useEffect(() => {
    setState("loading");
    load();
  }, [load]);

  // Keep it live until the order is delivered or cancelled
  const live = !!order && !TERMINAL.includes(order.status);
  useEffect(() => {
    if (!live) return;
    const t = setInterval(() => load(true), POLL_MS);
    return () => clearInterval(t);
  }, [live, load]);

  const goBack = () => (router.canGoBack() ? router.back() : router.replace("/orders" as Href));

  const onCancel = () =>
    Alert.alert("Cancel this order?", "This can’t be undone.", [
      { text: "Keep order", style: "cancel" },
      {
        text: "Cancel order",
        style: "destructive",
        onPress: async () => {
          if (!order) return;
          setBusy(true);
          try {
            await cancelOrder(order.id);
            await load(true);
          } catch {
            Alert.alert("Couldn’t cancel", "Please try again.");
          } finally {
            setBusy(false);
          }
        },
      },
    ]);

  const onRate = async (n: number) => {
    setStars(n);
    if (order) {
      try {
        await rateOrder(order.id, n);
      } catch {
        /* the stars stay selected; try again on the next tap */
      }
    }
  };

  const call = (phone?: string) => phone && Linking.openURL(`tel:${phone}`);

  /* ------------------------------ states ------------------------------ */

  if (state !== "ready" || !order) {
    return (
      <SafeAreaView style={styles.safe}>
        <ScreenHeader title="Track order" onBack={goBack} />
        <View style={styles.center}>
          {state === "loading" ? (
            <Text style={styles.centerText}>Loading your order…</Text>
          ) : (
            <>
              <Text style={styles.centerTitle}>
                {state === "notfound" ? "Order not found" : "Couldn’t load this order"}
              </Text>
              <Text style={styles.centerText}>
                {state === "notfound"
                  ? "Check the order number and try again."
                  : "Check your connection and try again."}
              </Text>
              <Pressable
                onPress={() => {
                  setState("loading");
                  load();
                }}
                accessibilityRole="button"
                style={({ pressed }) => [styles.retry, pressed && styles.pressed]}
              >
                <Text style={styles.retryText}>Try again</Text>
              </Pressable>
            </>
          )}
        </View>
      </SafeAreaView>
    );
  }

  const h = hero(order);
  const currentIdx = STEPS.findIndex((s) => s.key === order.status);
  const cancelled = order.status === "cancelled";
  const showRider = !!order.rider && (order.status === "dispatched" || order.status === "arriving");
  const reached = (key: OrderStatus) => order.events.find((e) => e.status === key)?.at;

  return (
    <SafeAreaView style={styles.safe}>
      <ScreenHeader title="Track order" onBack={goBack} />

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={async () => {
              setRefreshing(true);
              await load(true);
              setRefreshing(false);
            }}
            tintColor={C.primary}
          />
        }
      >
        {/* Status */}
        <View style={[styles.hero, h.tone === "done" && styles.heroDone, h.tone === "off" && styles.heroOff]}>
          <View style={styles.heroTop}>
            <View style={styles.heroIcon}>
              <MaterialCommunityIcons name={h.icon} size={26} color="#FFFFFF" />
            </View>
            <View style={styles.heroId}>
              <Text style={styles.heroIdText}>#{order.id}</Text>
            </View>
          </View>
          <Text style={styles.heroTitle} accessibilityLiveRegion="polite">
            {h.title}
          </Text>
          <Text style={styles.heroSub}>{h.sub}</Text>
        </View>

        {/* Progress */}
        {!cancelled && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Progress</Text>
            {STEPS.map((s, i) => {
              const done = i < currentIdx || (i === currentIdx && order.status === "delivered");
              const current = i === currentIdx && order.status !== "delivered";
              const last = i === STEPS.length - 1;
              return (
                <View key={s.key} style={styles.step}>
                  <View style={styles.rail}>
                    <View style={[styles.dot, done && styles.dotDone, current && styles.dotCurrent]}>
                      {done ? (
                        <Ionicons name="checkmark" size={16} color="#FFFFFF" />
                      ) : (
                        <MaterialCommunityIcons name={s.icon} size={16} color={current ? "#FFFFFF" : C.faint} />
                      )}
                    </View>
                    {!last && <View style={[styles.line, done && styles.lineDone]} />}
                  </View>

                  <View style={styles.stepBody}>
                    <Text style={[styles.stepTitle, !done && !current && styles.stepTitleOff]}>{s.title}</Text>
                    <Text style={styles.stepSub}>{s.sub}</Text>
                  </View>

                  <Text style={styles.stepTime}>{time(reached(s.key))}</Text>
                </View>
              );
            })}
          </View>
        )}

        {/* Rider */}
        {showRider && order.rider && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Your rider</Text>
            <View style={styles.riderRow}>
              <View style={styles.riderAvatar}>
                <Text style={styles.riderInitial}>{order.rider.name[0]}</Text>
              </View>
              <View style={styles.flex}>
                <Text style={styles.riderName}>{order.rider.name}</Text>
                <Text style={styles.riderVehicle}>{order.rider.vehicle}</Text>
              </View>
              <Pressable
                onPress={() => call(order.rider?.phone)}
                accessibilityRole="button"
                accessibilityLabel={`Call ${order.rider.name}`}
                style={({ pressed }) => [styles.callBtn, pressed && styles.pressed]}
              >
                <Ionicons name="call" size={20} color="#FFFFFF" />
              </Pressable>
            </View>
          </View>
        )}

        {/* Details */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Order details</Text>

          {order.lines.map((l) => (
            <View key={l.title} style={styles.lineRow}>
              <Text style={styles.lineQty}>{l.qty}×</Text>
              <Text style={styles.lineTitle} numberOfLines={2}>
                {l.title}
              </Text>
              <Text style={styles.lineTotal}>{naira(l.price * l.qty)}</Text>
            </View>
          ))}

          <View style={styles.divider} />
          <Row label="Supplier" value={order.supplier.name} />
          <Row label="Delivery" value={order.deliveryWhen} />
          {!!order.address && <Row label="Address" value={order.address} />}
          <Row label="Payment" value={PAYMENT_LABELS[order.paymentMethod]} />
          <View style={styles.divider} />
          <View style={styles.row}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalValue}>{naira(order.total)}</Text>
          </View>

          {!!order.supplier.phone && (
            <Pressable
              onPress={() => call(order.supplier.phone)}
              accessibilityRole="button"
              style={({ pressed }) => [styles.contactBtn, pressed && styles.pressed]}
            >
              <Ionicons name="call-outline" size={18} color={C.primary} />
              <Text style={styles.contactText}>Contact supplier</Text>
            </Pressable>
          )}
        </View>

        {/* Rate */}
        {order.status === "delivered" && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>{stars ? "Thanks for rating" : "How was your delivery?"}</Text>
            <View style={styles.stars}>
              {[1, 2, 3, 4, 5].map((n) => (
                <Pressable
                  key={n}
                  onPress={() => onRate(n)}
                  hitSlop={4}
                  accessibilityRole="button"
                  accessibilityLabel={`${n} star${n > 1 ? "s" : ""}`}
                  accessibilityState={{ selected: stars >= n }}
                  style={styles.starBtn}
                >
                  <Ionicons name={stars >= n ? "star" : "star-outline"} size={32} color={stars >= n ? C.star : "#C6D0D7"} />
                </Pressable>
              ))}
            </View>
          </View>
        )}

        {/* Actions */}
        {CANCELLABLE.includes(order.status) && (
          <Pressable
            onPress={onCancel}
            disabled={busy}
            accessibilityRole="button"
            style={({ pressed }) => [styles.cancelBtn, (pressed || busy) && styles.pressed]}
          >
            <Text style={styles.cancelText}>{busy ? "Cancelling…" : "Cancel order"}</Text>
          </Pressable>
        )}

        {TERMINAL.includes(order.status) && (
          <PrimaryButton label="Order again" onPress={() => router.push("/orders/supplier" as Href)} />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg },
  flex: { flex: 1 },
  pressed: { opacity: 0.6 },
  content: { padding: 20, paddingBottom: 32, gap: 14 },

  center: { flex: 1, alignItems: "center", justifyContent: "center", padding: 32, gap: 8 },
  centerTitle: { fontSize: 18, fontWeight: "800", color: C.ink },
  centerText: { fontSize: 14, color: C.muted, textAlign: "center", lineHeight: 21 },
  retry: { marginTop: 10, minHeight: 46, paddingHorizontal: 24, alignItems: "center", justifyContent: "center", borderRadius: 999, backgroundColor: C.primary },
  retryText: { fontSize: 14.5, fontWeight: "700", color: "#FFFFFF" },

  // Hero
  hero: { padding: 20, borderRadius: 24, backgroundColor: C.primary },
  heroDone: { backgroundColor: "#16A34A" },
  heroOff: { backgroundColor: "#64748B" },
  heroTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  heroIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
  heroId: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: 999, backgroundColor: "rgba(255,255,255,0.2)" },
  heroIdText: { fontSize: 13, fontWeight: "700", color: "#FFFFFF", fontVariant: ["tabular-nums"] },
  heroTitle: { fontSize: 24, fontWeight: "800", letterSpacing: -0.4, color: "#FFFFFF", marginTop: 18 },
  heroSub: { fontSize: 14.5, lineHeight: 21, color: "rgba(255,255,255,0.88)", marginTop: 6 },

  // Cards
  card: { padding: 16, borderRadius: 20, backgroundColor: C.card, ...softShadow },
  cardTitle: { fontSize: 16, fontWeight: "800", letterSpacing: -0.2, color: C.ink, marginBottom: 4 },

  // Timeline
  step: { flexDirection: "row", gap: 12, marginTop: 12 },
  rail: { alignItems: "center", width: 32 },
  dot: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: C.bg,
    borderWidth: 1.5,
    borderColor: "#D5DEE4",
    alignItems: "center",
    justifyContent: "center",
  },
  dotDone: { backgroundColor: "#16A34A", borderColor: "#16A34A" },
  dotCurrent: { backgroundColor: C.primary, borderColor: C.primary },
  line: { flex: 1, width: 2, minHeight: 22, marginTop: 4, backgroundColor: "#E1E8ED", borderRadius: 1 },
  lineDone: { backgroundColor: "#16A34A" },
  stepBody: { flex: 1, paddingBottom: 6 },
  stepTitle: { fontSize: 14.5, fontWeight: "700", color: C.ink },
  stepTitleOff: { color: C.faint },
  stepSub: { fontSize: 12.5, color: C.muted, marginTop: 2 },
  stepTime: { fontSize: 12.5, color: C.muted, fontVariant: ["tabular-nums"], marginTop: 3 },

  // Rider
  riderRow: { flexDirection: "row", alignItems: "center", gap: 12, marginTop: 12 },
  riderAvatar: { width: 50, height: 50, borderRadius: 25, backgroundColor: C.tint, alignItems: "center", justifyContent: "center" },
  riderInitial: { fontSize: 20, fontWeight: "800", color: C.primary },
  riderName: { fontSize: 15.5, fontWeight: "700", color: C.ink },
  riderVehicle: { fontSize: 12.5, color: C.muted, marginTop: 2 },
  callBtn: { width: 46, height: 46, borderRadius: 23, backgroundColor: C.primary, alignItems: "center", justifyContent: "center" },

  // Details
  lineRow: { flexDirection: "row", alignItems: "flex-start", gap: 10, marginTop: 12 },
  lineQty: { width: 28, fontSize: 13.5, fontWeight: "700", color: C.muted, fontVariant: ["tabular-nums"] },
  lineTitle: { flex: 1, fontSize: 14, fontWeight: "600", color: C.ink, lineHeight: 19 },
  lineTotal: { fontSize: 14, fontWeight: "700", color: C.ink, fontVariant: ["tabular-nums"] },
  divider: { height: StyleSheet.hairlineWidth, backgroundColor: C.line, marginTop: 14 },
  row: { flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between", gap: 16, marginTop: 12 },
  rowLabel: { fontSize: 13.5, color: C.muted },
  rowValue: { flex: 1, fontSize: 13.5, fontWeight: "700", color: C.ink, textAlign: "right" },
  totalLabel: { fontSize: 15, fontWeight: "800", color: C.ink },
  totalValue: { fontSize: 20, fontWeight: "800", color: C.primary, fontVariant: ["tabular-nums"] },
  contactBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    minHeight: 48,
    marginTop: 16,
    borderRadius: 999,
    backgroundColor: C.tint,
  },
  contactText: { fontSize: 14.5, fontWeight: "700", color: C.primary },

  // Rating
  stars: { flexDirection: "row", gap: 6, marginTop: 10 },
  starBtn: { padding: 2 },

  // Cancel
  cancelBtn: {
    minHeight: 52,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: "#F1C7C2",
    backgroundColor: C.card,
  },
  cancelText: { fontSize: 15, fontWeight: "700", color: C.danger },
});