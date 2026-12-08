import React, { useEffect, useRef, useState } from "react";
import { BackHandler, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from "react-native";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import type { Href } from "expo-router";
import PrimaryButton from "../../../components/PrimaryButton";
import ScreenHeader from "../../../components/ScreenHeader";
import { naira } from "../../../constants/theme";
import { C, softShadow } from "../../../constants/palette";
import { useOrder, type PaymentMethod } from "../../../lib/orderStore";

// Order confirmed: shown once, right after an order is placed.
// (Was status.tsx. Rename the file to confirmation.tsx, see ROUTES.md.)

const PAYMENT_LABELS: Record<PaymentMethod, string> = {
  card: "Debit or credit card",
  wallet: "AquaWallet",
  pos: "POS on delivery",
  ussd: "USSD transfer",
};

const PAYMENT_NOTE: Record<PaymentMethod, string> = {
  card: "Your card payment went through.",
  wallet: "Paid from your wallet.",
  pos: "Pay the rider by POS when your water arrives.",
  ussd: "Complete your bank transfer using the USSD instructions.",
};

const STEPS = [
  { icon: "storefront-outline", title: "Supplier confirms", sub: "They’re preparing your water" } as const,
  { icon: "truck-fast-outline", title: "Rider on the way", sub: "You’ll be able to follow it here" } as const,
  { icon: "home-outline", title: "Delivered", sub: "At your door" } as const,
];

function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={[styles.rowValue, strong && styles.rowStrong]} numberOfLines={3}>
        {value}
      </Text>
    </View>
  );
}

export default function OrderConfirmed() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const order = useOrder();

  // Take a copy of the order, then clear the basket straight away,
  // so a swipe or back press can never leave a stale basket behind.
  const [snap] = useState(() => ({
    supplier: order.supplier?.name ?? "Your supplier",
    units: order.unitCount,
    total: order.total,
    method: order.paymentMethod,
    address: order.address,
    when:
      order.deliveryMode === "scheduled" && order.deliverySlot
        ? order.deliverySlot
        : "As soon as possible · 25–40 mins",
    orderId: id ?? order.lastOrderId ?? "",
  }));

  const cleared = useRef(false);
  useEffect(() => {
    if (cleared.current) return;
    cleared.current = true;
    order.reset();
  }, [order]);

  const backToOrders = () => router.navigate("/orders" as Href);

  // Clear the checkout screens off the stack, then open Track, so Back goes to Orders
  const trackOrder = () => {
    router.dismissAll();
    router.push({ pathname: "/orders/track", params: { id: snap.orderId } } as Href);
  };

  // Android back goes to Orders, never back into checkout
  useEffect(() => {
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      backToOrders();
      return true;
    });
    return () => sub.remove();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <SafeAreaView style={styles.safe}>
      <ScreenHeader title="Order confirmed" divider={false} />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Success */}
        <View style={styles.hero}>
          <View style={styles.ring}>
            <View style={styles.check}>
              <Ionicons name="checkmark" size={46} color="#FFFFFF" />
            </View>
          </View>

          <Text style={styles.title}>Order confirmed</Text>
          {!!snap.orderId && (
            <View style={styles.idPill}>
              <Text style={styles.idText}>#{snap.orderId}</Text>
            </View>
          )}
          <Text style={styles.lead}>
            Thanks for ordering. {PAYMENT_NOTE[snap.method]}
          </Text>
        </View>

        {/* Details */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Order details</Text>
          <Row label="Supplier" value={snap.supplier} />
          <Row label="Items" value={`${snap.units} ${snap.units === 1 ? "unit" : "units"}`} />
          <Row label="Delivery" value={snap.when} />
          {!!snap.address && <Row label="Address" value={snap.address} />}
          <Row label="Payment" value={PAYMENT_LABELS[snap.method]} />
          <View style={styles.divider} />
          <View style={styles.row}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalValue}>{naira(snap.total)}</Text>
          </View>
        </View>

        {/* What's next */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>What happens next</Text>
          {STEPS.map((s, i) => (
            <View key={s.title} style={styles.step}>
              <View style={[styles.stepIcon, i === 0 && styles.stepIconOn]}>
                <MaterialCommunityIcons name={s.icon} size={22} color={i === 0 ? "#FFFFFF" : C.primary} />
              </View>
              <View style={styles.flex}>
                <Text style={styles.stepTitle}>{s.title}</Text>
                <Text style={styles.stepSub}>{s.sub}</Text>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>

      <View style={styles.footer}>
        {snap.orderId ? (
          <>
            <PrimaryButton label="Track order" onPress={trackOrder} />
            <Pressable
              onPress={backToOrders}
              accessibilityRole="button"
              style={({ pressed }) => [styles.secondary, pressed && styles.pressed]}
            >
              <Text style={styles.secondaryText}>Back to orders</Text>
            </Pressable>
          </>
        ) : (
          <PrimaryButton label="Back to orders" onPress={backToOrders} />
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg },
  flex: { flex: 1 },
  pressed: { opacity: 0.6 },
  content: { padding: 20, paddingBottom: 28, gap: 14 },

  hero: { alignItems: "center", paddingTop: 12, paddingBottom: 6 },
  ring: {
    width: 128,
    height: 128,
    borderRadius: 64,
    backgroundColor: C.successBg,
    alignItems: "center",
    justifyContent: "center",
  },
  check: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: "#16A34A",
    alignItems: "center",
    justifyContent: "center",
  },
  title: { fontSize: 26, fontWeight: "800", letterSpacing: -0.5, color: C.ink, marginTop: 20 },
  idPill: { marginTop: 10, paddingHorizontal: 12, paddingVertical: 5, borderRadius: 999, backgroundColor: C.tint },
  idText: { fontSize: 13, fontWeight: "700", color: C.primary, fontVariant: ["tabular-nums"] },
  lead: { fontSize: 14.5, lineHeight: 22, color: C.body, textAlign: "center", marginTop: 12, maxWidth: 320 },

  card: { padding: 16, borderRadius: 20, backgroundColor: C.card, ...softShadow },
  cardTitle: { fontSize: 16, fontWeight: "800", letterSpacing: -0.2, color: C.ink, marginBottom: 4 },
  row: { flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between", gap: 16, marginTop: 12 },
  rowLabel: { fontSize: 13.5, color: C.muted },
  rowValue: { flex: 1, fontSize: 13.5, fontWeight: "700", color: C.ink, textAlign: "right" },
  rowStrong: { color: C.primary },
  divider: { height: StyleSheet.hairlineWidth, backgroundColor: C.line, marginTop: 16 },
  totalLabel: { fontSize: 15, fontWeight: "800", color: C.ink },
  totalValue: { fontSize: 20, fontWeight: "800", color: C.primary, fontVariant: ["tabular-nums"] },

  step: { flexDirection: "row", alignItems: "center", gap: 12, marginTop: 14 },
  stepIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: C.tint,
    alignItems: "center",
    justifyContent: "center",
  },
  stepIconOn: { backgroundColor: C.primary },
  stepTitle: { fontSize: 14.5, fontWeight: "700", color: C.ink },
  stepSub: { fontSize: 12.5, color: C.muted, marginTop: 2 },

  secondary: { minHeight: 48, alignItems: "center", justifyContent: "center", marginTop: 6 },
  secondaryText: { fontSize: 15, fontWeight: "700", color: C.primary },

  footer: {
    padding: 18,
    paddingTop: 14,
    backgroundColor: C.card,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: C.line,
  },
});