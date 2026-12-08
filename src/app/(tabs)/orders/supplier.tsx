import React, { useEffect, useMemo, useState } from "react";
import { BackHandler, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import type { Href } from "expo-router";
import ScreenHeader from "../../../components/ScreenHeader";
import { naira } from "../../../constants/theme";
import { C, softShadow } from "../../../constants/palette";
import { DELIVERY_FEE, PRODUCTS, SUPPLIERS, useOrder, type Supplier } from "../../../lib/orderStore";
import { deliveryFeeAt, itemsSubtotalAt } from "../../../lib/pricing";

// Choose supplier: the FIRST step of an order, and the screen you return to to change supplier.
//
//   Start of an order    push    /orders/supplier                     (from Home or Orders home)
//   Change from Select   replace /orders/supplier?from=select
//   Change from Review   replace /orders/supplier?from=review
//   Urgent / Schedule    push    /orders/supplier?mode=urgent|scheduled
//
// Picking a supplier always uses replace, so the stack never grows:
//   first time            -> replaces itself with /orders/select
//   changed from select   -> replaces itself with /orders/select
//   changed from review   -> replaces itself with /orders/review  (continue where you left off)

type From = "select" | "review";
type SortKey = "all" |"nearest" | "fastest" | "rated" | "cheapest";

const SORTS: { key: SortKey; label: string }[] = [
  { key: "all", label: "All" },
  { key: "nearest", label: "Nearest" },
  { key: "fastest", label: "Fastest" },
  { key: "rated", label: "Top rated" },
  { key: "cheapest", label: "Lowest price" },
];

const firstName = (name: string) => name.split(" ")[0];

export default function ChooseSupplier() {
  const router = useRouter();
  const { from, mode } = useLocalSearchParams<{ from?: string; mode?: string }>();
  const { supplier, supplierChosen, setSupplier, setDeliveryMode, quantities, unitCount } = useOrder();

  const origin: From | null = from === "select" || from === "review" ? from : null;
  const changing = origin !== null;
  const originHref = `/orders/${origin}`;
  const hasBasket = unitCount > 0;

  const [sort, setSort] = useState<SortKey>("all");

  // What to compare on: the whole basket if there is one, otherwise the 20L refill price
  const basketAt = (s: Supplier) =>
    itemsSubtotalAt(s, quantities, PRODUCTS) + deliveryFeeAt(s, DELIVERY_FEE);
  const refillAt = (s: Supplier) =>
    s.prices.refill20 ?? PRODUCTS.find((p) => !p.fromPrice)?.price ?? 0;
  const comparable = (s: Supplier) => (hasBasket ? basketAt(s) : refillAt(s));
  const lowest = Math.min(...SUPPLIERS.map(comparable));

  const list = useMemo(() => {
    const l = [...SUPPLIERS];
    if (sort === "all") l;
    if (sort === "nearest") l.sort((a, b) => a.distanceKm - b.distanceKm);
    if (sort === "fastest") l.sort((a, b) => a.etaMinutes - b.etaMinutes);
    if (sort === "rated") l.sort((a, b) => b.rating - a.rating);
    if (sort === "cheapest") l.sort((a, b) => comparable(a) - comparable(b));
    return l;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sort, quantities]);

  const goBack = () => {
    // When changing supplier, back means "keep what I had" and return to where I came from
    if (changing) router.replace(originHref as Href);
    else router.back();
  };

  // Android back button behaves the same way
  useEffect(() => {
    if (!changing) return;
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      router.replace(originHref as Href);
      return true;
    });
    return () => sub.remove();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [changing, originHref]);

  const pick = (s: Supplier) => {
    setSupplier(s);
    if (mode === "urgent" || mode === "scheduled") setDeliveryMode(mode);
    // replace, never push: choosing a supplier must not add to the history
    router.replace((origin === "review" ? "/orders/review" : "/orders/select") as Href);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScreenHeader title={changing ? "Change supplier" : "Choose supplier"} onBack={goBack} />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.lead}>Prices and delivery times differ by supplier.</Text>

        {changing && hasBasket && (
          <View style={styles.notice}>
            <Ionicons name="information-circle-outline" size={20} color={C.primary} />
            <Text style={styles.noticeText}>
              Your basket stays the same. Prices update to the supplier you pick.
            </Text>
          </View>
        )}

        {/* Sort */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.sortRow}
          style={styles.sortScroll}
        >
          {SORTS.map((o) => {
            const on = sort === o.key;
            return (
              <Pressable
                key={o.key}
                onPress={() => setSort(o.key)}
                accessibilityRole="button"
                accessibilityState={{ selected: on }}
                style={[styles.sortChip, on && styles.sortChipOn]}
              >
                <Text style={[styles.sortText, on && styles.sortTextOn]}>{o.label}</Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Suppliers */}
        {list.length === 0 ? (
          <Text style={styles.empty}>No suppliers deliver to your area yet.</Text>
        ) : (
          list.map((s) => {
            const isCurrent = supplierChosen && supplier.id === s.id;
            const best = list.length > 1 && comparable(s) === lowest;

            return (
              <View key={s.id} style={[styles.card, isCurrent && styles.cardCurrent]}>
                <View style={styles.top}>
                  <View style={styles.avatar}>
                    <Text style={styles.avatarText}>{s.initials}</Text>
                  </View>

                  <View style={styles.flex}>
                    <View style={styles.nameRow}>
                      <Text style={styles.name} numberOfLines={1}>
                        {s.name}
                      </Text>
                      {s.verified && <Ionicons name="checkmark-circle" size={17} color={C.primary} />}
                    </View>

                    <View style={styles.metaRow}>
                      <Ionicons name="star" size={13} color={C.star} />
                      <Text style={styles.meta}>
                        {s.rating} ({s.reviews}) · {s.distanceKm} km · {s.area}
                      </Text>
                    </View>
                  </View>
                </View>

                <View style={styles.stats}>
                  <View style={styles.stat}>
                    <Text style={styles.statLabel}>Delivery</Text>
                    <Text style={[styles.statValue, { color: C.primary }]}>{s.speed}</Text>
                  </View>
                  <View style={[styles.stat, styles.statMid]}>
                    <Text style={styles.statLabel}>Purity</Text>
                    <Text style={[styles.statValue, { color: C.success }]} numberOfLines={1}>
                      {s.purity}
                    </Text>
                  </View>
                  <View style={styles.stat}>
                    <Text style={styles.statLabel}>Deliveries</Text>
                    <Text style={styles.statValue}>{s.deliveries}</Text>
                  </View>
                </View>

                <View style={styles.priceRow}>
                  <View>
                    <Text style={styles.priceLabel}>
                      {hasBasket ? "Your basket here" : "20L refill from"}
                    </Text>
                    <Text style={styles.price}>{naira(comparable(s))}</Text>
                  </View>
                  {best && (
                    <View style={styles.bestBadge}>
                      <Text style={styles.bestText}>Lowest price</Text>
                    </View>
                  )}
                </View>

                <Pressable
                  onPress={() => pick(s)}
                  accessibilityRole="button"
                  accessibilityLabel={`${
                    isCurrent ? "Keep" : changing ? "Switch to" : "Select"
                  } ${s.name}`}
                  style={({ pressed }) => [
                    styles.cta,
                    isCurrent && styles.ctaCurrent,
                    pressed && styles.ctaPressed,
                  ]}
                >
                  {isCurrent && <Ionicons name="checkmark" size={18} color={C.primary} />}
                  <Text style={[styles.ctaText, isCurrent && styles.ctaTextCurrent]}>
                    {isCurrent
                      ? changing
                        ? "Keep this supplier"
                        : "Selected"
                      : changing
                        ? `Switch to ${firstName(s.name)}`
                        : "Select supplier"}
                  </Text>
                  {!isCurrent && <Ionicons name="arrow-forward" size={18} color="#FFFFFF" />}
                </Pressable>
              </View>
            );
          })
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg },
  flex: { flex: 1 },
  content: { padding: 20, paddingBottom: 32 },
  lead: { fontSize: 15, lineHeight: 22, color: C.body },

  notice: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    marginTop: 14,
    padding: 12,
    borderRadius: 14,
    backgroundColor: C.tint,
  },
  noticeText: { flex: 1, fontSize: 13, lineHeight: 19, color: C.body },

  sortScroll: { marginTop: 16, marginHorizontal: -20, flexGrow: 0 },
  sortRow: { paddingHorizontal: 20, gap: 8 },
  sortChip: {
    minHeight: 40,
    paddingHorizontal: 16,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "#D5DEE4",
    backgroundColor: C.card,
  },
  sortChipOn: { backgroundColor: C.ink, borderColor: C.ink },
  sortText: { fontSize: 13.5, fontWeight: "600", color: C.ink },
  sortTextOn: { color: "#FFFFFF" },

  empty: { fontSize: 14, color: C.muted, textAlign: "center", paddingVertical: 48 },

  card: {
    marginTop: 14,
    padding: 16,
    borderRadius: 22,
    backgroundColor: C.card,
    borderWidth: 1.5,
    borderColor: "transparent",
    ...softShadow,
  },
  cardCurrent: { borderColor: C.primary },

  top: { flexDirection: "row", alignItems: "center", gap: 14 },
  avatar: {
    width: 58,
    height: 58,
    borderRadius: 18,
    backgroundColor: C.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: { fontSize: 20, fontWeight: "800", color: "#FFFFFF", letterSpacing: 0.5 },
  nameRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  name: { fontSize: 16, fontWeight: "700", color: C.ink, flexShrink: 1 },
  metaRow: { flexDirection: "row", alignItems: "center", gap: 5, marginTop: 5 },
  meta: { flex: 1, fontSize: 12.5, color: C.muted },

  stats: { flexDirection: "row", marginTop: 14, paddingVertical: 11, borderRadius: 14, backgroundColor: C.bg },
  stat: { flex: 1, alignItems: "center", paddingHorizontal: 6 },
  statMid: {
    borderLeftWidth: StyleSheet.hairlineWidth,
    borderRightWidth: StyleSheet.hairlineWidth,
    borderColor: "#D6DEE4",
  },
  statLabel: { fontSize: 11, color: C.muted },
  statValue: { fontSize: 13, fontWeight: "700", color: C.ink, marginTop: 4, textAlign: "center" },

  priceRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 14 },
  priceLabel: { fontSize: 12.5, color: C.muted },
  price: { fontSize: 22, fontWeight: "800", letterSpacing: -0.4, color: C.ink, marginTop: 2, fontVariant: ["tabular-nums"] },
  bestBadge: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999, backgroundColor: C.successBg },
  bestText: { fontSize: 12, fontWeight: "700", color: C.success },

  cta: {
    height: 52,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: 14,
    borderRadius: 999,
    backgroundColor: C.primary,
  },
  ctaCurrent: { backgroundColor: C.tint },
  ctaPressed: { opacity: 0.85, transform: [{ scale: 0.98 }] },
  ctaText: { fontSize: 15, fontWeight: "700", color: "#FFFFFF" },
  ctaTextCurrent: { color: C.primary },
});