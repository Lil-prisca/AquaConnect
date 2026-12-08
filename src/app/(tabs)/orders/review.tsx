import React, { useMemo, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { Redirect, useRouter } from "expo-router";
import type { Href } from "expo-router";
import PrimaryButton from "../../../components/PrimaryButton";
import ScreenHeader from "../../../components/ScreenHeader";
import { naira } from "../../../constants/theme";
import { C, softShadow } from "../../../constants/palette";
import { PRODUCT_ICONS } from "../../../constants/productIcons";
import { PRODUCTS, useOrder } from "../../../lib/orderStore";

// Review delivery: supplier, basket, when and where, then the price.

/* ----------------------------- time slots ----------------------------- */

const WINDOWS = [
  { label: "8–10 am", start: 8 },
  { label: "10 am–12 pm", start: 10 },
  { label: "12–2 pm", start: 12 },
  { label: "2–4 pm", start: 14 },
  { label: "4–6 pm", start: 16 },
];

const dayLabel = (offset: number, d: Date) =>
  offset === 0
    ? "Today"
    : offset === 1
      ? "Tomorrow"
      : d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric" });

const buildDays = () =>
  [0, 1, 2].map((offset) => {
    const d = new Date();
    d.setDate(d.getDate() + offset);
    return { offset, label: dayLabel(offset, d) };
  });

/* ------------------------------ pieces ------------------------------ */

function Card({ children }: { children: React.ReactNode }) {
  return <View style={styles.card}>{children}</View>;
}

function CardTitle({ icon, title, sub }: { icon?: keyof typeof Ionicons.glyphMap; title: string; sub?: string }) {
  return (
    <View style={styles.cardTitleRow}>
      {icon && <Ionicons name={icon} size={18} color={C.primary} />}
      <View style={styles.flex}>
        <Text style={styles.cardTitle}>{title}</Text>
        {!!sub && <Text style={styles.cardSub}>{sub}</Text>}
      </View>
    </View>
  );
}

/* ------------------------------ screen ------------------------------ */

export default function ReviewDelivery() {
  const router = useRouter();
  const {
    supplier,
    supplierChosen,
    priceOf,
    deliveryFee,
    quantities,
    typeCount,
    unitCount,
    itemsSubtotal,
    total,
    address,
    setAddress,
    phone,
    setPhone,
    deliveryMode,
    setDeliveryMode,
    deliverySlot,
    setDeliverySlot,
  } = useOrder();

  const lines = PRODUCTS.filter((p) => !p.fromPrice && (quantities[p.id] ?? 0) > 0);

  const days = useMemo(buildDays, []);
  const hourNow = new Date().getHours();
  const todayFull = WINDOWS.every((w) => w.start <= hourNow);
  const [dayIdx, setDayIdx] = useState(todayFull ? 1 : 0);

  const phoneOk = phone.replace(/\D/g, "").length >= 10;
  const scheduled = deliveryMode === "scheduled";

  // The supplier comes first. Without one, send the customer to pick.
  if (!supplierChosen) return <Redirect href="/orders/supplier" />;

  // First thing still missing, shown under the button
  const missing =
    unitCount === 0
      ? "Add at least one water item to continue."
      : !address.trim()
        ? "Enter your delivery address to continue."
        : !phoneOk
          ? "Enter a phone number the rider can call."
          : scheduled && !deliverySlot
            ? "Pick a delivery time to continue."
            : "";

  return (
    <SafeAreaView style={styles.safe}>
      <ScreenHeader title="Review delivery" onBack={() => router.back()} />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Supplier */}
          <Card>
            <View style={styles.supplierRow}>
              <View style={styles.logo}>
                <Text style={styles.logoText}>{supplier.initials}</Text>
              </View>
              <View style={styles.flex}>
                <Text style={styles.supplierName} numberOfLines={1}>
                  {supplier.name}
                </Text>
                <Text style={styles.supplierMeta} numberOfLines={1}>
                  {supplier.area} · {supplier.distanceKm} km from you
                </Text>
              </View>
              <Pressable
                // replace, not push: the customer comes straight back to this screen after choosing
                onPress={() =>
                  router.replace({ pathname: "/orders/supplier", params: { from: "review" } } as Href)
                }
                hitSlop={10}
                accessibilityRole="button"
                accessibilityLabel="Change supplier"
                style={({ pressed }) => [styles.editBtn, pressed && styles.pressed]}
              >
                <Text style={styles.link}>Change</Text>
              </Pressable>
            </View>

            <View style={styles.ratingBar}>
              <View style={styles.ratingLeft}>
                <Ionicons name="star" size={14} color={C.star} />
                <Text style={styles.ratingText}>
                  {supplier.rating} <Text style={styles.muted}>({supplier.reviews} reviews)</Text>
                </Text>
              </View>
              {supplier.verified && (
                <View style={styles.verified}>
                <Ionicons name="checkmark-circle" size={13} color={C.success} />
                <Text style={styles.verifiedText}>Verified hub</Text>
              </View>
              )}
            </View>
          </Card>

          {/* When */}
          <Card>
            <CardTitle icon="time-outline" title="Delivery time" />

            <View style={styles.segment} accessibilityRole="radiogroup">
              {(
                [
                  { key: "urgent", label: "As soon as possible" },
                  { key: "scheduled", label: "Schedule" },
                ] as const
              ).map((o) => {
                const on = deliveryMode === o.key;
                return (
                  <Pressable
                    key={o.key}
                    onPress={() => setDeliveryMode(o.key)}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: on }}
                    style={[styles.segBtn, on && styles.segBtnOn]}
                  >
                    <Text style={[styles.segText, on && styles.segTextOn]}>{o.label}</Text>
                  </Pressable>
                );
              })}
            </View>

            {scheduled ? (
              <View style={styles.slotWrap}>
                <View style={styles.chipRow}>
                  {days.map((d, i) => (
                    <Pressable
                      key={d.offset}
                      onPress={() => setDayIdx(i)}
                      accessibilityRole="button"
                      accessibilityState={{ selected: dayIdx === i }}
                      style={[styles.dayChip, dayIdx === i && styles.dayChipOn]}
                    >
                      <Text style={[styles.dayText, dayIdx === i && styles.dayTextOn]}>{d.label}</Text>
                    </Pressable>
                  ))}
                </View>

                <View style={styles.chipRow}>
                  {WINDOWS.map((w) => {
                    const past = days[dayIdx].offset === 0 && w.start <= hourNow;
                    const value = `${days[dayIdx].label} · ${w.label}`;
                    const on = deliverySlot === value;
                    return (
                      <Pressable
                        key={w.label}
                        disabled={past}
                        onPress={() => setDeliverySlot(value)}
                        accessibilityRole="button"
                        accessibilityState={{ selected: on, disabled: past }}
                        style={[styles.slotChip, on && styles.slotChipOn, past && styles.slotChipOff]}
                      >
                        <Text style={[styles.slotText, on && styles.slotTextOn]}>{w.label}</Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            ) : (
              <View style={styles.eta}>
                <Ionicons name="flash" size={16} color={C.primary} />
                <Text style={styles.etaText}>
                  Priority dispatch · arrives in <Text style={styles.etaBold}>25–40 mins</Text>
                </Text>
              </View>
            )}
          </Card>

          {/* Basket */}
          <Card>
            <View style={styles.basketHead}>
              <View style={styles.flex}>
                <Text style={styles.cardTitle}>Your basket</Text>
                <Text style={styles.cardSub}>
                  {typeCount} {typeCount === 1 ? "product" : "products"} · {unitCount}{" "}
                  {unitCount === 1 ? "unit" : "units"}
                </Text>
              </View>
              <Pressable
                onPress={() => router.back()}
                hitSlop={10}
                accessibilityRole="button"
                accessibilityLabel="Edit items"
                style={({ pressed }) => [styles.editBtn, pressed && styles.pressed]}
              >
                <Text style={styles.link}>Edit items</Text>
              </Pressable>
            </View>

            {lines.length === 0 ? (
              <Text style={styles.empty}>Your basket is empty. Go back and select your water.</Text>
            ) : (
              lines.map((p) => {
                const qty = quantities[p.id] ?? 0;
                const icon = PRODUCT_ICONS[p.id];
                return (
                  <View key={p.id} style={styles.line}>
                    <View style={styles.productIcon}>
                      {icon ? (
                        <MaterialCommunityIcons name={icon} size={24} color={C.primary} />
                      ) : (
                        <Text style={styles.emoji}>{p.icon}</Text>
                      )}
                    </View>
                    <View style={styles.flex}>
                      <Text style={styles.productName} numberOfLines={2}>
                        {p.title}
                      </Text>
                      <Text style={styles.productQty}>
                        {qty} × {naira(priceOf(p.id))}
                      </Text>
                    </View>
                    <Text style={styles.lineTotal}>{naira(priceOf(p.id) * qty)}</Text>
                  </View>
                );
              })
            )}
          </Card>

          {/* Where */}
          <Card>
            <CardTitle icon="location-outline" title="Delivery details" />

            <Text style={styles.fieldLabel}>Address</Text>
            <TextInput
              value={address}
              onChangeText={setAddress}
              placeholder="Street, house number and nearby landmark"
              placeholderTextColor={C.faint}
              multiline
              textAlignVertical="top"
              autoComplete="street-address"
              textContentType="fullStreetAddress"
              accessibilityLabel="Delivery address"
              style={[styles.input, styles.inputMulti]}
            />

            <Text style={[styles.fieldLabel, styles.fieldGap]}>Phone number</Text>
            <TextInput
              value={phone}
              onChangeText={setPhone}
              placeholder="So the rider can reach you"
              placeholderTextColor={C.faint}
              keyboardType="phone-pad"
              autoComplete="tel"
              textContentType="telephoneNumber"
              maxLength={16}
              accessibilityLabel="Phone number"
              style={styles.input}
            />
          </Card>

          {/* Price */}
          <Card>
            <Text style={styles.cardTitle}>Payment summary</Text>

            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Items ({unitCount})</Text>
              <Text style={styles.summaryValue}>{naira(itemsSubtotal)}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Delivery fee</Text>
              <Text style={styles.summaryValue}>{naira(deliveryFee)}</Text>
            </View>

            <View style={styles.divider} />

            <View style={styles.summaryRow}>
              <Text style={styles.totalLabel}>Total</Text>
              <Text style={styles.totalValue}>{naira(total)}</Text>
            </View>
          </Card>
        </ScrollView>

        {/* Bottom action bar */}
        <View style={styles.footer}>
          <PrimaryButton
            label={`Continue to payment · ${naira(total)}`}
            onPress={() => router.push("/orders/payment")}
            disabled={!!missing}
          />
          {!!missing && (
            <Text style={styles.validation} accessibilityLiveRegion="polite">
              {missing}
            </Text>
          )}
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg },
  flex: { flex: 1 },
  pressed: { opacity: 0.6 },
  content: { padding: 20, paddingBottom: 28, gap: 14 },

  card: { padding: 16, borderRadius: 20, backgroundColor: C.card, ...softShadow },
  cardTitleRow: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 12 },
  cardTitle: { fontSize: 16, fontWeight: "800", letterSpacing: -0.2, color: C.ink },
  cardSub: { fontSize: 12.5, color: C.muted, marginTop: 2 },

  // Supplier
  supplierRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  logo: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: C.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  logoText: { fontSize: 17, fontWeight: "800", color: "#FFFFFF", letterSpacing: 0.5 },
  supplierName: { fontSize: 16, fontWeight: "800", color: C.ink },
  supplierMeta: { fontSize: 12.5, color: C.body, marginTop: 3 },
  ratingBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 14,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: C.bg,
  },
  ratingLeft: { flexDirection: "row", alignItems: "center", gap: 5 },
  ratingText: { fontSize: 13, fontWeight: "700", color: C.ink },
  muted: { fontWeight: "400", color: C.muted },
  verified: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: C.successBg,
  },
  verifiedText: { fontSize: 11.5, fontWeight: "700", color: C.success },

  // Delivery time
  segment: { flexDirection: "row", padding: 4, borderRadius: 14, backgroundColor: C.bg },
  segBtn: { flex: 1, minHeight: 42, alignItems: "center", justifyContent: "center", borderRadius: 11 },
  segBtnOn: { backgroundColor: C.card, ...softShadow },
  segText: { fontSize: 13.5, fontWeight: "600", color: C.muted },
  segTextOn: { color: C.primary, fontWeight: "700" },
  eta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 12,
    padding: 12,
    borderRadius: 12,
    backgroundColor: C.tint,
  },
  etaText: { flex: 1, fontSize: 13, color: C.body },
  etaBold: { fontWeight: "800", color: C.primary },
  slotWrap: { marginTop: 14, gap: 10 },
  chipRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  dayChip: {
    minHeight: 40,
    paddingHorizontal: 14,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "#D5DEE4",
  },
  dayChipOn: { backgroundColor: C.ink, borderColor: C.ink },
  dayText: { fontSize: 13, fontWeight: "600", color: C.ink },
  dayTextOn: { color: "#FFFFFF" },
  slotChip: {
    minHeight: 40,
    paddingHorizontal: 14,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
    backgroundColor: C.tint,
  },
  slotChipOn: { backgroundColor: C.primary },
  slotChipOff: { opacity: 0.4 },
  slotText: { fontSize: 13, fontWeight: "600", color: C.primary },
  slotTextOn: { color: "#FFFFFF" },

  // Basket
  basketHead: { flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 4 },
  editBtn: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 999, backgroundColor: C.tint },
  link: { fontSize: 12.5, fontWeight: "700", color: C.primary },
  empty: { fontSize: 13, lineHeight: 19, color: C.muted, paddingTop: 12 },
  line: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingTop: 12,
    marginTop: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: C.line,
  },
  productIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: C.tint,
    alignItems: "center",
    justifyContent: "center",
  },
  emoji: { fontSize: 21 },
  productName: { fontSize: 14, fontWeight: "700", color: C.ink, lineHeight: 19 },
  productQty: { fontSize: 12.5, color: C.muted, marginTop: 2, fontVariant: ["tabular-nums"] },
  lineTotal: { fontSize: 14, fontWeight: "800", color: C.ink, fontVariant: ["tabular-nums"] },

  // Inputs
  fieldLabel: { fontSize: 13, fontWeight: "600", color: "#334155", marginBottom: 8 },
  fieldGap: { marginTop: 14 },
  input: {
    minHeight: 52,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: C.line,
    backgroundColor: C.bg,
    fontSize: 15,
    color: C.ink,
  },
  inputMulti: { minHeight: 76, lineHeight: 21 },

  // Summary
  summaryRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 12, gap: 12 },
  summaryLabel: { flex: 1, fontSize: 13.5, color: C.body },
  summaryValue: { fontSize: 14, fontWeight: "700", color: C.ink, fontVariant: ["tabular-nums"] },
  divider: { height: StyleSheet.hairlineWidth, backgroundColor: C.line, marginTop: 14 },
  totalLabel: { fontSize: 15, fontWeight: "800", color: C.ink },
  totalValue: { fontSize: 22, fontWeight: "800", letterSpacing: -0.3, color: C.primary, fontVariant: ["tabular-nums"] },

  // Footer
  footer: {
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 16,
    backgroundColor: C.card,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: C.line,
  },
  validation: { fontSize: 12.5, color: C.danger, textAlign: "center", marginTop: 10 },
});