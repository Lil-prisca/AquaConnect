import React, { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import type { Href } from "expo-router";
import TopBar from "../../components/supplier/TopBar";
import { naira } from "../../constants/theme";
import { C, softShadow } from "../../constants/palette";
import { SUPPLIER_ROUTES } from "../../constants/supplierRoutes";
import { useSupplier } from "../../lib/supplierStore";

// Supplier Earnings: balance, withdraw, the week at a glance, and what customers say.

const BAR_MAX = 118; // tallest bar, in points

export default function SupplierWallet() {
  const router = useRouter();
  const s = useSupplier();

  const weekTotal = s.week.reduce((sum, d) => sum + d.amount, 0);
  const best = s.week.reduce((bi, d, i, arr) => (d.amount > arr[bi].amount ? i : bi), 0);
  const maxAmount = Math.max(...s.week.map((d) => d.amount), 1);
  const [picked, setPicked] = useState(best);
  const day = s.week[picked];

  // Withdraw sheet
  const [sheet, setSheet] = useState(false);
  const [amount, setAmount] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  const value = Number(amount.replace(/\D/g, "")) || 0;
  const tooMuch = value > s.balance;
  const error = value === 0 ? "" : tooMuch ? `You can withdraw up to ${naira(s.balance)}.` : "";
  const canWithdraw = value > 0 && !tooMuch && !busy;

  const openSheet = () => {
    setAmount("");
    setDone(false);
    setSheet(true);
  };

  const confirm = async () => {
    if (!canWithdraw) return;
    setBusy(true);
    try {
      await s.withdraw(value);
      setDone(true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <TopBar
          initials={s.business.initials}
          avatarUrl={s.business.avatarUrl}
          onAvatarPress={() => router.push(SUPPLIER_ROUTES.profile as Href)}
        />

        <Text style={styles.title}>Earnings</Text>

        {/* Balance */}
        <View style={styles.balance}>
          <View style={[styles.ripple, { width: 130, height: 130, borderRadius: 65 }]} />
          <View style={[styles.ripple, { width: 230, height: 230, borderRadius: 115 }]} />
          <View style={[styles.ripple, { width: 340, height: 340, borderRadius: 170 }]} />

          <Text style={styles.balLabel}>Available balance</Text>
          <Text style={styles.balAmount} accessibilityLabel={`Available balance ${naira(s.balance)}`}>
            {naira(s.balance)}
          </Text>

          <Pressable
            onPress={openSheet}
            disabled={s.balance <= 0}
            accessibilityRole="button"
            accessibilityLabel="Withdraw to bank"
            style={({ pressed }) => [styles.withdraw, s.balance <= 0 && styles.withdrawOff, pressed && styles.pressedScale]}
          >
            <Ionicons name="arrow-up-circle-outline" size={22} color={C.primary} />
            <Text style={styles.withdrawText}>Withdraw to bank</Text>
          </Pressable>
        </View>

        {/* Week */}
        <View style={styles.week}>
          <View style={styles.weekHead}>
            <Text style={styles.cardTitle}>This week</Text>
            <View style={styles.weekPill}>
              <Text style={styles.weekPillText}>{naira(weekTotal)}</Text>
            </View>
          </View>

          <View style={styles.chart}>
            {s.week.map((d, i) => {
              const on = i === picked;
              const h = Math.max(14, (d.amount / maxAmount) * BAR_MAX);
              return (
                <Pressable
                  key={d.day}
                  onPress={() => setPicked(i)}
                  accessibilityRole="button"
                  accessibilityLabel={`${d.day}, ${naira(d.amount)}`}
                  accessibilityState={{ selected: on }}
                  style={styles.barCol}
                >
                  <View style={styles.barTrack}>
                    <View style={[styles.bar, { height: h }, on && styles.barOn]} />
                  </View>
                  <Text style={[styles.barLabel, on && styles.barLabelOn]}>{d.short}</Text>
                </Pressable>
              );
            })}
          </View>

          <View style={styles.dayRow}>
            <Text style={styles.dayName}>{day.day}</Text>
            <Text style={styles.dayAmount}>{naira(day.amount)}</Text>
          </View>
        </View>

        {/* Reviews */}
        <View style={styles.reviewHead}>
          <Text style={styles.sectionTitle}>Recent reviews</Text>
          <View style={styles.ratingPill}>
            <Ionicons name="star" size={13} color="#F59E0B" />
            <Text style={styles.ratingText}>
              {s.rating} from {s.reviewCount}
            </Text>
          </View>
        </View>

        <View style={styles.reviews}>
          {s.reviews.map((r) => (
            <View key={r.id} style={styles.review}>
              <View style={styles.reviewTop}>
                <Text style={styles.reviewName}>{r.name}</Text>
                <View style={styles.stars} accessibilityLabel={`${r.stars} out of 5 stars`}>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Ionicons
                      key={n}
                      name={n <= r.stars ? "star" : "star-outline"}
                      size={14}
                      color={n <= r.stars ? "#F59E0B" : "#CBD5DD"}
                    />
                  ))}
                </View>
              </View>
              <Text style={styles.reviewText}>{r.text}</Text>
            </View>
          ))}
        </View>
      </ScrollView>

      {/* Withdraw sheet */}
      <Modal visible={sheet} transparent animationType="slide" onRequestClose={() => setSheet(false)}>
        <KeyboardAvoidingView
          style={styles.backdrop}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <Pressable style={styles.scrim} onPress={() => setSheet(false)} accessibilityLabel="Close" />

          <View style={styles.sheet}>
            <View style={styles.grab} />

            {done ? (
              <View style={styles.doneWrap}>
                <View style={styles.doneIcon}>
                  <Ionicons name="checkmark" size={34} color="#FFFFFF" />
                </View>
                <Text style={styles.sheetTitle}>Withdrawal requested</Text>
                <Text style={styles.sheetText}>
                  {naira(value)} is on its way to your {s.bank.name} account ending {s.bank.last4}.
                </Text>
                <Pressable
                  onPress={() => setSheet(false)}
                  accessibilityRole="button"
                  style={({ pressed }) => [styles.sheetBtn, pressed && styles.pressedScale]}
                >
                  <Text style={styles.sheetBtnText}>Done</Text>
                </Pressable>
              </View>
            ) : (
              <>
                <Text style={styles.sheetTitle}>Withdraw to bank</Text>

                <View style={styles.bankRow}>
                  <View style={styles.bankIcon}>
                    <Ionicons name="business-outline" size={22} color={C.primary} />
                  </View>
                  <View style={styles.flex}>
                    <Text style={styles.bankName}>{s.bank.name}</Text>
                    <Text style={styles.bankSub}>Account ending {s.bank.last4}</Text>
                  </View>
                </View>

                <Text style={styles.fieldLabel}>Amount</Text>
                <View style={[styles.amountBox, !!error && styles.amountBoxError]}>
                  <Text style={styles.naira}>₦</Text>
                  <TextInput
                    value={amount}
                    onChangeText={(t) => setAmount(t.replace(/\D/g, ""))}
                    placeholder="0"
                    placeholderTextColor={C.faint}
                    keyboardType="number-pad"
                    accessibilityLabel="Amount to withdraw"
                    style={styles.amountInput}
                  />
                  <Pressable
                    onPress={() => setAmount(String(s.balance))}
                    hitSlop={8}
                    accessibilityRole="button"
                    accessibilityLabel="Withdraw everything"
                  >
                    <Text style={styles.all}>All</Text>
                  </Pressable>
                </View>
                <Text style={styles.error} accessibilityLiveRegion="polite">
                  {error}
                </Text>

                <Pressable
                  onPress={confirm}
                  disabled={!canWithdraw}
                  accessibilityRole="button"
                  accessibilityState={{ disabled: !canWithdraw, busy }}
                  style={({ pressed }) => [styles.sheetBtn, !canWithdraw && styles.sheetBtnOff, pressed && styles.pressedScale]}
                >
                  {busy ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <Text style={styles.sheetBtnText}>
                      {value > 0 && !tooMuch ? `Withdraw ${naira(value)}` : "Withdraw"}
                    </Text>
                  )}
                </Pressable>
              </>
            )}
          </View>
        </KeyboardAvoidingView>
      </Modal>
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
  title: { fontSize: 30, fontWeight: "800", letterSpacing: -0.7, color: C.ink, marginTop: 14 },

  // Balance
  balance: { marginTop: 18, padding: 22, borderRadius: 26, backgroundColor: C.primary, overflow: "hidden" },
  ripple: { position: "absolute", right: -70, top: -80, borderWidth: 1, borderColor: "rgba(255,255,255,0.15)" },
  balLabel: { fontSize: 14.5, color: "rgba(255,255,255,0.85)" },
  balAmount: { fontSize: 44, fontWeight: "800", letterSpacing: -1.2, color: "#FFFFFF", marginTop: 6, fontVariant: ["tabular-nums"] },
  withdraw: {
    height: 56,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: 22,
    borderRadius: 999,
    backgroundColor: "#FFFFFF",
  },
  withdrawOff: { opacity: 0.5 },
  withdrawText: { fontSize: 16, fontWeight: "700", color: C.primary },

  // Week
  week: { marginTop: 14, padding: 18, borderRadius: 24, backgroundColor: C.card, ...softShadow },
  weekHead: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  cardTitle: { fontSize: 18, fontWeight: "800", letterSpacing: -0.3, color: C.ink },
  weekPill: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999, backgroundColor: C.tint },
  weekPillText: { fontSize: 14, fontWeight: "800", color: C.primary, fontVariant: ["tabular-nums"] },
  chart: { flexDirection: "row", alignItems: "flex-end", gap: 8, marginTop: 20 },
  barCol: { flex: 1, alignItems: "center" },
  barTrack: { height: BAR_MAX, width: "100%", justifyContent: "flex-end" },
  bar: { width: "100%", borderRadius: 10, backgroundColor: "#D7EBF5" },
  barOn: { backgroundColor: C.primary },
  barLabel: { fontSize: 13.5, fontWeight: "600", color: C.muted, marginTop: 10, minHeight: 28, textAlignVertical: "center" },
  barLabelOn: { color: C.ink, fontWeight: "800" },
  dayRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 4,
    paddingTop: 14,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: C.line,
  },
  dayName: { fontSize: 14, color: C.muted },
  dayAmount: { fontSize: 18, fontWeight: "800", color: C.ink, fontVariant: ["tabular-nums"] },

  // Reviews
  reviewHead: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 30, marginBottom: 12 },
  sectionTitle: { fontSize: 20, fontWeight: "800", letterSpacing: -0.3, color: C.ink },
  ratingPill: { flexDirection: "row", alignItems: "center", gap: 5, paddingHorizontal: 11, paddingVertical: 6, borderRadius: 999, backgroundColor: "#FEF6E7" },
  ratingText: { fontSize: 12.5, fontWeight: "700", color: "#7A4B05" },
  reviews: { gap: 10 },
  review: { padding: 16, borderRadius: 18, backgroundColor: C.card, ...softShadow },
  reviewTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 },
  reviewName: { fontSize: 15, fontWeight: "700", color: C.ink },
  stars: { flexDirection: "row", gap: 2 },
  reviewText: { fontSize: 14, lineHeight: 21, color: C.body, marginTop: 8 },

  // Withdraw sheet
  backdrop: { flex: 1, justifyContent: "flex-end" },
  scrim: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "rgba(11,31,77,0.45)" },
  sheet: { padding: 20, paddingTop: 12, paddingBottom: 28, borderTopLeftRadius: 28, borderTopRightRadius: 28, backgroundColor: C.card },
  grab: { alignSelf: "center", width: 40, height: 4, borderRadius: 2, backgroundColor: "#D5DEE4", marginBottom: 16 },
  sheetTitle: { fontSize: 22, fontWeight: "800", letterSpacing: -0.4, color: C.ink },
  sheetText: { fontSize: 14.5, lineHeight: 22, color: C.body, textAlign: "center", marginTop: 8, maxWidth: 300 },
  bankRow: { flexDirection: "row", alignItems: "center", gap: 12, marginTop: 18, padding: 14, borderRadius: 16, backgroundColor: C.bg },
  bankIcon: { width: 44, height: 44, borderRadius: 14, backgroundColor: C.tint, alignItems: "center", justifyContent: "center" },
  bankName: { fontSize: 15, fontWeight: "700", color: C.ink },
  bankSub: { fontSize: 12.5, color: C.muted, marginTop: 2 },
  fieldLabel: { fontSize: 13, fontWeight: "600", color: "#334155", marginTop: 18, marginBottom: 8 },
  amountBox: { flexDirection: "row", alignItems: "center", gap: 6, minHeight: 60, paddingHorizontal: 16, borderRadius: 16, borderWidth: 1.5, borderColor: C.line, backgroundColor: C.bg },
  amountBoxError: { borderColor: C.danger },
  naira: { fontSize: 24, fontWeight: "700", color: C.muted },
  amountInput: { flex: 1, fontSize: 26, fontWeight: "800", color: C.ink, paddingVertical: 10, fontVariant: ["tabular-nums"] },
  all: { fontSize: 14.5, fontWeight: "700", color: C.primary, paddingVertical: 8, paddingHorizontal: 4 },
  error: { minHeight: 20, fontSize: 12.5, color: C.danger, marginTop: 6 },
  sheetBtn: { height: 56, alignItems: "center", justifyContent: "center", marginTop: 6, borderRadius: 999, backgroundColor: C.primary },
  sheetBtnOff: { opacity: 0.45 },
  sheetBtnText: { fontSize: 16, fontWeight: "700", color: "#FFFFFF" },
  doneWrap: { alignItems: "center", paddingTop: 8 },
  doneIcon: { width: 72, height: 72, borderRadius: 36, backgroundColor: "#16A34A", alignItems: "center", justifyContent: "center", marginBottom: 16 },
});
