import React from "react";
import type { ComponentProps } from "react";
import { Platform, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from "react-native";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { Redirect, useRouter } from "expo-router";
import type { Href } from "expo-router";
import ScreenHeader from "../../../components/ScreenHeader";
import { naira } from "../../../constants/theme";
import { PRODUCTS, useOrder } from "../../../lib/orderStore";

// Select Water: pick quantities, then go and compare suppliers.

// Local palette so this file works on its own. Move into constants/theme when you're ready.
const C = {
  primary: "#08749E",
  primaryPressed: "#065F82",
  ink: "#172B3A",
  body: "#536B78",
  muted: "#7A8791",
  line: "#E6ECF0",
  bg: "#F7F9FB",
  card: "#FFFFFF",
  tint: "#E6F2F8",
  disabled: "#A9C5D0",
};

type McIcon = ComponentProps<typeof MaterialCommunityIcons>["name"];

// Matched by product id. Anything not listed falls back to the product's own emoji.
const PRODUCT_ICONS: Record<string, McIcon> = {
  refill20: "water-outline",
  tanker: "truck-outline",
  sachet: "package-variant-closed",
  bottled: "bottle-soda-outline",
};

/* ----------------------------- stepper ----------------------------- */

function Stepper({
  title,
  qty,
  onChange,
}: {
  title: string;
  qty: number;
  onChange: (next: number) => void;
}) {
  return (
    <View style={styles.stepper}>
      <Pressable
        onPress={() => onChange(Math.max(0, qty - 1))}
        disabled={qty === 0}
        hitSlop={6}
        accessibilityRole="button"
        accessibilityLabel={`Decrease quantity of ${title}`}
        accessibilityState={{ disabled: qty === 0 }}
        style={({ pressed }) => [styles.stepBtn, qty === 0 && styles.stepBtnOff, pressed && styles.pressed]}
      >
        <Ionicons name="remove" size={20} color={C.ink} />
      </Pressable>

      <Text style={styles.qty} accessibilityLabel={`Quantity ${qty}`}>
        {qty}
      </Text>

      <Pressable
        onPress={() => onChange(qty + 1)}
        hitSlop={6}
        accessibilityRole="button"
        accessibilityLabel={`Increase quantity of ${title}`}
        style={({ pressed }) => [styles.stepBtn, styles.stepPlus, pressed && styles.stepPlusPressed]}
      >
        <Ionicons name="add" size={20} color="#FFFFFF" />
      </Pressable>
    </View>
  );
}

/* ------------------------------ screen ------------------------------ */

export default function SelectWater() {
  const router = useRouter();
  const { supplier, supplierChosen, priceOf, quantities, setQty, unitCount, itemsSubtotal } = useOrder();
  const empty = unitCount === 0;

  // The supplier comes first. Without one, send the customer to pick.
  if (!supplierChosen) return <Redirect href="/orders/supplier" />;

  return (
    <SafeAreaView style={styles.safe}>
      <ScreenHeader
        title="Select Water"
        right="bag"
        bagDot={unitCount > 0}
        divider={false}
        onBack={() => router.back()}
      />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Supplier */}
        <View style={styles.supplier}>
          <View style={styles.supplierAvatar}>
            <Text style={styles.supplierInitials}>{supplier.initials}</Text>
          </View>
          <View style={styles.flex}>
            <Text style={styles.locLabel}>Ordering from</Text>
            <Text style={styles.locValue} numberOfLines={1}>
              {supplier.name}
            </Text>
          </View>
          <Pressable
            // replace, not push: changing supplier swaps this screen, it doesn't stack another
            onPress={() =>
              router.replace({ pathname: "/orders/supplier", params: { from: "select" } } as Href)
            }
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel="Change supplier"
            style={({ pressed }) => [styles.changeBtn, pressed && styles.pressed]}
          >
            <Text style={styles.link}>Change</Text>
          </Pressable>
        </View>

        {/* Delivery location */}
        <View style={styles.location}>
          <View style={styles.pin}>
            <Ionicons name="location" size={18} color={C.primary} />
          </View>
          <View style={styles.flex}>
            <Text style={styles.locLabel}>Delivering to</Text>
            <Text style={styles.locValue}>Lekki Phase 1, Lagos</Text>
          </View>
          <Pressable
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel="Change delivery location"
            style={({ pressed }) => pressed && styles.pressed}
          >
            <Text style={styles.link}>Change</Text>
          </Pressable>
        </View>

        {/* Products */}
        {PRODUCTS.map((p) => {
          const qty = quantities[p.id] ?? 0;
          const icon = PRODUCT_ICONS[p.id];
          const price = priceOf(p.id);

          return (
            <View key={p.id} style={[styles.card, qty > 0 && styles.cardSelected]}>
              <View style={styles.cardTop}>
                <View style={styles.iconBox}>
                  {icon ? (
                    <MaterialCommunityIcons name={icon} size={30} color={C.primary} />
                  ) : (
                    <Text style={styles.emoji}>{p.icon}</Text>
                  )}
                </View>

                <View style={styles.flex}>
                  <View style={styles.titleRow}>
                    <Text style={styles.cardTitle}>{p.title}</Text>
                    <View style={styles.badge}>
                      <Text style={styles.badgeText}>{p.badge}</Text>
                    </View>
                  </View>
                  <Text style={styles.desc}>{p.description}</Text>
                  <Text style={styles.price}>
                    {p.fromPrice ? "From " : ""}
                    {naira(price)} <Text style={styles.unit}>{p.unit}</Text>
                  </Text>
                </View>
              </View>

              {p.fromPrice ? (
                <View style={styles.cardBottom}>
                  <Ionicons name="information-circle-outline" size={16} color={C.muted} />
                  <Text style={styles.priced}>Final price depends on supplier and volume</Text>
                </View>
              ) : (
                <View style={[styles.cardBottom, styles.cardBottomSpread]}>
                  <Text style={styles.subtotal}>
                    Subtotal <Text style={styles.subtotalBold}>{naira(price * qty)}</Text>
                  </Text>
                  <Stepper title={p.title} qty={qty} onChange={(n) => setQty(p.id, n)} />
                </View>
              )}
            </View>
          );
        })}

        {/* Tip */}
        <View style={styles.tip}>
          <Ionicons name="water" size={22} color={C.primary} />
          <View style={styles.flex}>
            <Text style={styles.tipTitle}>Choose what you need</Text>
            <Text style={styles.tipText}>
              {`Prices shown are from ${supplier.name}. You can change supplier at any time.`}
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* Bottom summary */}
      <View style={styles.footer}>
        <View style={styles.totalRow}>
          <View>
            <Text style={styles.totalLabel}>Estimated subtotal</Text>
            <Text style={styles.totalCount}>
              {empty ? "No items yet" : `${unitCount} ${unitCount === 1 ? "item" : "items"} selected`}
            </Text>
          </View>
          <Text style={styles.totalAmount}>{naira(itemsSubtotal)}</Text>
        </View>

        <Pressable
          disabled={empty}
          onPress={() => router.push("/orders/review")}
          accessibilityRole="button"
          accessibilityLabel="Review order"
          accessibilityHint={empty ? "Add at least one item first" : undefined}
          accessibilityState={{ disabled: empty }}
          style={({ pressed }) => [
            styles.continueButton,
            empty && styles.continueDisabled,
            pressed && !empty && styles.continuePressed,
          ]}
        >
          <Text style={styles.continueText}>Review order</Text>
          <Ionicons name="arrow-forward" size={18} color="#FFFFFF" />
        </Pressable>
      </View>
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
  pressed: { opacity: 0.6 },
  content: { padding: 20, paddingBottom: 28 },

  // Supplier
  supplier: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
    marginBottom: 12,
    borderRadius: 18,
    backgroundColor: C.card,
    ...soft,
  },
  supplierAvatar: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: C.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  supplierInitials: { fontSize: 15, fontWeight: "800", color: "#FFFFFF", letterSpacing: 0.4 },
  changeBtn: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 999, backgroundColor: C.tint },

  // Location
  location: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
    marginBottom: 18,
    borderRadius: 18,
    backgroundColor: C.card,
    ...soft,
  },
  pin: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: C.tint,
    alignItems: "center",
    justifyContent: "center",
  },
  locLabel: { fontSize: 12, color: C.muted },
  locValue: { fontSize: 15, fontWeight: "700", color: C.ink, marginTop: 1 },
  link: { fontSize: 14, fontWeight: "700", color: C.primary },

  // Product card
  card: {
    padding: 16,
    marginBottom: 12,
    borderRadius: 20,
    backgroundColor: C.card,
    borderWidth: 1.5,
    borderColor: "transparent",
    ...soft,
  },
  cardSelected: { borderColor: C.primary },
  cardTop: { flexDirection: "row", alignItems: "center", gap: 14 },
  iconBox: {
    width: 60,
    height: 60,
    borderRadius: 18,
    backgroundColor: C.tint,
    alignItems: "center",
    justifyContent: "center",
  },
  emoji: { fontSize: 26 },
  titleRow: { flexDirection: "row", alignItems: "center", flexWrap: "wrap", gap: 8 },
  cardTitle: { fontSize: 16, fontWeight: "700", color: C.ink, flexShrink: 1 },
  badge: { paddingHorizontal: 9, paddingVertical: 3, borderRadius: 999, backgroundColor: C.tint },
  badgeText: { fontSize: 10.5, fontWeight: "700", color: C.primary },
  desc: { fontSize: 12.5, lineHeight: 18, color: C.muted, marginTop: 4 },
  price: { fontSize: 16, fontWeight: "800", color: C.primary, marginTop: 8, fontVariant: ["tabular-nums"] },
  unit: { fontSize: 12, fontWeight: "400", color: C.muted },

  cardBottom: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: C.line,
  },
  cardBottomSpread: { justifyContent: "space-between" },
  priced: { flex: 1, fontSize: 12.5, color: C.muted },
  subtotal: { fontSize: 13, color: C.muted },
  subtotalBold: { fontWeight: "700", color: C.ink, fontVariant: ["tabular-nums"] },

  // Stepper
  stepper: { flexDirection: "row", alignItems: "center" },
  stepBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#D5DEE4",
    alignItems: "center",
    justifyContent: "center",
  },
  stepBtnOff: { opacity: 0.4 },
  stepPlus: { backgroundColor: C.primary, borderColor: C.primary },
  stepPlusPressed: { backgroundColor: C.primaryPressed },
  qty: {
    minWidth: 40,
    textAlign: "center",
    fontSize: 16,
    fontWeight: "700",
    color: C.ink,
    fontVariant: ["tabular-nums"],
  },

  // Tip
  tip: {
    flexDirection: "row",
    gap: 12,
    padding: 16,
    marginTop: 4,
    borderRadius: 18,
    backgroundColor: C.tint,
  },
  tipTitle: { fontSize: 14, fontWeight: "700", color: C.primary, marginBottom: 4 },
  tipText: { fontSize: 12.5, lineHeight: 19, color: C.body },

  // Footer
  footer: {
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 16,
    backgroundColor: C.card,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: C.line,
  },
  totalRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  totalLabel: { fontSize: 13, color: C.muted },
  totalCount: { fontSize: 12, color: C.muted, marginTop: 2 },
  totalAmount: {
    fontSize: 24,
    fontWeight: "800",
    letterSpacing: -0.4,
    color: C.ink,
    fontVariant: ["tabular-nums"],
  },
  continueButton: {
    height: 56,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderRadius: 999,
    backgroundColor: C.primary,
  },
  continuePressed: { backgroundColor: C.primaryPressed, transform: [{ scale: 0.98 }] },
  continueDisabled: { backgroundColor: C.disabled },
  continueText: { fontSize: 16, fontWeight: "700", color: "#FFFFFF" },
});