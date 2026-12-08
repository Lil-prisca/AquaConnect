import React, { useState } from "react";
import { Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from "react-native";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import type { Href } from "expo-router";
import PrimaryButton from "../../../components/PrimaryButton";
import ScreenHeader from "../../../components/ScreenHeader";
import { naira } from "../../../constants/theme";
import { C, softShadow } from "../../../constants/palette";
import type { McIcon } from "../../../constants/productIcons";
import { useOrder, type PaymentMethod } from "../../../lib/orderStore";

// Payment method: choose how to pay, then place the order.

// Replace both with real data (wallet store / saved cards from your payment provider).
const WALLET_BALANCE = 24500;
const SAVED_CARD: { brand: string; last4: string; expiry: string } | null = {
  brand: "Mastercard",
  last4: "4218",
  expiry: "08/27",
};

// Screens to add. See ROUTES.md.
const ROUTES = {
  addCard: "/wallet/add-card",
  topUp: "/wallet/top-up",
  confirmation: "/orders/confirmation",
};

/* ------------------------------ pieces ------------------------------ */

function Radio({ selected }: { selected: boolean }) {
  return (
    <View style={[styles.radio, selected && styles.radioOn]}>
      {selected && <View style={styles.radioDot} />}
    </View>
  );
}

function Option({
  selected,
  onPress,
  icon,
  title,
  subtitle,
  badge,
  children,
}: {
  selected: boolean;
  onPress: () => void;
  icon: McIcon;
  title: string;
  subtitle: string;
  badge?: string;
  children?: React.ReactNode;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      accessibilityLabel={`${title}. ${subtitle}`}
      style={[styles.option, selected && styles.optionOn]}
    >
      <View style={styles.optionHead}>
        <View style={styles.optionIcon}>
          <MaterialCommunityIcons name={icon} size={24} color={C.primary} />
        </View>

        <View style={styles.flex}>
          <View style={styles.titleRow}>
            <Text style={styles.optionTitle}>{title}</Text>
            {!!badge && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{badge}</Text>
              </View>
            )}
          </View>
          <Text style={styles.optionSub}>{subtitle}</Text>
        </View>

        <Radio selected={selected} />
      </View>

      {selected && !!children && <View style={styles.details}>{children}</View>}
    </Pressable>
  );
}

/* ------------------------------ screen ------------------------------ */

export default function PaymentMethodScreen() {
  const router = useRouter();
  const { paymentMethod, setPaymentMethod, total, placeOrder } = useOrder();
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState("");

  const walletOk = WALLET_BALANCE >= total;
  const blocked = paymentMethod === "wallet" && !walletOk;
  const go = (href: string) => router.push(href as Href);

  const label = placing
    ? "Placing order…"
    : blocked
      ? "Insufficient wallet balance"
      : paymentMethod === "card" || paymentMethod === "wallet"
        ? `Pay ${naira(total)}`
        : "Place order";

  const onPay = async () => {
    if (blocked || placing) return;
    setPlacing(true);
    setError("");
    try {
      // TODO: for card and wallet, charge through your payment provider first.
      // const id = await placeOrder();
      // replace, not push: the customer can't go back into payment after ordering
      // router.replace({ pathname: ROUTES.confirmation, params: { id } } as Href);
      router.replace("/orders/confirmation")
    } catch {
      setError("We couldn’t place your order. Please try again.");
      setPlacing(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScreenHeader title="Payment method" onBack={() => router.back()} />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Amount */}
        <View style={styles.amount}>
          <Text style={styles.amountLabel}>Total to pay</Text>
          <Text style={styles.amountValue}>{naira(total)}</Text>
        </View>

        <Text style={styles.sectionLabel}>Pay with</Text>

        <View style={styles.group} accessibilityRole="radiogroup">
          {/* Card */}
          <Option
            selected={paymentMethod === "card"}
            onPress={() => setPaymentMethod("card")}
            icon="credit-card-outline"
            title="Debit or credit card"
            subtitle="Secure card payment"
            badge="Fastest"
          >
            {SAVED_CARD ? (
              <View style={styles.savedCard}>
                <View style={styles.cardChip}>
                  <MaterialCommunityIcons name="credit-card-chip-outline" size={20} color="#FFFFFF" />
                </View>
                <View style={styles.flex}>
                  <Text style={styles.savedCardTitle}>
                    {SAVED_CARD.brand} •••• {SAVED_CARD.last4}
                  </Text>
                  <Text style={styles.small}>Expires {SAVED_CARD.expiry}</Text>
                </View>
                <Pressable
                  onPress={() => go(ROUTES.addCard)}
                  hitSlop={10}
                  accessibilityRole="button"
                  accessibilityLabel="Change card"
                >
                  <Text style={styles.link}>Change</Text>
                </Pressable>
              </View>
            ) : (
              <Pressable
                onPress={() => go(ROUTES.addCard)}
                accessibilityRole="button"
                style={({ pressed }) => [styles.addCard, pressed && styles.pressed]}
              >
                <Ionicons name="add" size={20} color={C.primary} />
                <Text style={styles.link}>Add a card</Text>
              </Pressable>
            )}
          </Option>

          {/* Wallet */}
          <Option
            selected={paymentMethod === "wallet"}
            onPress={() => setPaymentMethod("wallet")}
            icon="wallet-outline"
            title="AquaWallet"
            subtitle="Pay directly from your wallet"
            badge="2% cashback"
          >
            <View style={styles.walletRow}>
              <View>
                <Text style={styles.small}>Available balance</Text>
                <Text style={styles.balance}>{naira(WALLET_BALANCE)}</Text>
              </View>
              <View style={[styles.status, !walletOk && styles.statusBad]}>
                <Text style={[styles.statusText, !walletOk && styles.statusTextBad]}>
                  {walletOk ? "Enough to pay" : "Not enough"}
                </Text>
              </View>
            </View>

            {!walletOk && (
              <View style={styles.topUpBox}>
                <Text style={styles.warning}>
                  Your balance is {naira(total - WALLET_BALANCE)} short of this order.
                </Text>
                <Pressable
                  onPress={() => go(ROUTES.topUp)}
                  accessibilityRole="button"
                  style={({ pressed }) => [styles.topUpBtn, pressed && styles.pressed]}
                >
                  <Text style={styles.topUpText}>Top up wallet</Text>
                </Pressable>
              </View>
            )}
          </Option>

          {/* POS */}
          <Option
            selected={paymentMethod === "pos"}
            onPress={() => setPaymentMethod("pos")}
            icon="cash-register"
            title="POS on delivery"
            subtitle="Pay the rider by card terminal"
          >
            <Text style={styles.detail}>
              Our rider will bring a POS terminal and you pay when your water arrives.
            </Text>
          </Option>

          {/* USSD */}
          <Option
            selected={paymentMethod === "ussd"}
            onPress={() => setPaymentMethod("ussd")}
            icon="dialpad"
            title="USSD transfer"
            subtitle="Pay with your bank’s USSD code"
          >
            <Text style={styles.detail}>
              Follow the payment instructions to complete your bank transfer.
            </Text>
          </Option>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        {!!error && (
          <Text style={styles.error} accessibilityLiveRegion="polite">
            {error}
          </Text>
        )}
        <PrimaryButton label={label} onPress={onPay} disabled={blocked || placing} />
        <View style={styles.noteRow}>
          <Ionicons name="lock-closed-outline" size={13} color={C.muted} />
          <Text style={styles.note}>Your payment information is protected.</Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg },
  flex: { flex: 1 },
  pressed: { opacity: 0.6 },
  content: { padding: 20, paddingBottom: 28 },

  amount: {
    alignItems: "center",
    paddingVertical: 20,
    marginBottom: 24,
    borderRadius: 20,
    backgroundColor: C.card,
    ...softShadow,
  },
  amountLabel: { fontSize: 13, color: C.muted },
  amountValue: {
    fontSize: 32,
    fontWeight: "800",
    letterSpacing: -0.6,
    color: C.ink,
    marginTop: 4,
    fontVariant: ["tabular-nums"],
  },
  sectionLabel: { fontSize: 14, fontWeight: "700", color: C.body, marginBottom: 12, marginLeft: 2 },
  group: { gap: 12 },

  option: {
    padding: 14,
    borderRadius: 20,
    backgroundColor: C.card,
    borderWidth: 1.5,
    borderColor: "transparent",
    ...softShadow,
  },
  optionOn: { borderColor: C.primary },
  optionHead: { flexDirection: "row", alignItems: "center", gap: 12 },
  optionIcon: {
    width: 48,
    height: 48,
    borderRadius: 15,
    backgroundColor: C.tint,
    alignItems: "center",
    justifyContent: "center",
  },
  titleRow: { flexDirection: "row", alignItems: "center", flexWrap: "wrap", gap: 8 },
  optionTitle: { fontSize: 15, fontWeight: "700", color: C.ink },
  optionSub: { fontSize: 12.5, color: C.muted, marginTop: 3 },
  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999, backgroundColor: C.successBg },
  badgeText: { fontSize: 11, fontWeight: "700", color: C.success },

  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: "#C6D0D7",
    alignItems: "center",
    justifyContent: "center",
  },
  radioOn: { borderColor: C.primary },
  radioDot: { width: 12, height: 12, borderRadius: 6, backgroundColor: C.primary },

  details: {
    marginTop: 14,
    paddingTop: 14,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: C.line,
  },
  detail: { fontSize: 13, lineHeight: 20, color: C.body },
  small: { fontSize: 12, color: C.muted },
  link: { fontSize: 13.5, fontWeight: "700", color: C.primary },

  savedCard: { flexDirection: "row", alignItems: "center", gap: 12 },
  cardChip: {
    width: 44,
    height: 32,
    borderRadius: 8,
    backgroundColor: "#202C40",
    alignItems: "center",
    justifyContent: "center",
  },
  savedCardTitle: { fontSize: 14, fontWeight: "700", color: C.ink },
  addCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    minHeight: 46,
    borderRadius: 14,
    borderWidth: 1.5,
    borderStyle: "dashed",
    borderColor: "#B9D6E4",
  },

  walletRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  balance: { fontSize: 20, fontWeight: "800", color: C.ink, marginTop: 3, fontVariant: ["tabular-nums"] },
  status: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999, backgroundColor: C.successBg },
  statusBad: { backgroundColor: C.dangerBg },
  statusText: { fontSize: 12, fontWeight: "700", color: C.success },
  statusTextBad: { color: C.danger },
  topUpBox: { marginTop: 14, padding: 12, borderRadius: 14, backgroundColor: C.dangerBg, gap: 10 },
  warning: { fontSize: 13, lineHeight: 19, color: C.danger },
  topUpBtn: {
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 999,
    backgroundColor: C.card,
  },
  topUpText: { fontSize: 14, fontWeight: "700", color: C.primary },

  footer: {
    padding: 18,
    paddingTop: 14,
    backgroundColor: C.card,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: C.line,
  },
  error: { fontSize: 12.5, color: C.danger, textAlign: "center", marginBottom: 10 },
  noteRow: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 5, marginTop: 12 },
  note: { fontSize: 12, color: C.muted },
});