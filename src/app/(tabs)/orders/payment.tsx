
import React from "react";
import {
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import ScreenHeader from "../../../components/ScreenHeader";
import PrimaryButton from "../../../components/PrimaryButton";
import { naira } from "../../../constants/theme";
import { useOrder, type PaymentMethod } from "../../../lib/orderStore";

const WALLET_BALANCE = 24500;

function Radio({ selected }: { selected: boolean }) {
  return (
    <View style={[styles.radio, selected && styles.radioSelected]}>
      {selected && <View style={styles.radioInner} />}
    </View>
  );
}

function PaymentOption({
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
  icon: string;
  title: string;
  subtitle: string;
  badge?: string;
  children?: React.ReactNode;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.option, selected && styles.optionSelected]}
    >
      <View style={styles.optionHeader}>
        <View style={styles.optionIcon}>
          <Text style={{ fontSize: 22 }}>{icon}</Text>
        </View>

        <View style={{ flex: 1 }}>
          <View style={styles.titleRow}>
            <Text style={styles.optionTitle}>{title}</Text>

            {badge ? (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{badge}</Text>
              </View>
            ) : null}
          </View>

          <Text style={styles.optionSubtitle}>{subtitle}</Text>
        </View>

        <Radio selected={selected} />
      </View>

      {selected && children ? (
        <View style={styles.optionDetails}>{children}</View>
      ) : null}
    </Pressable>
  );
}

export default function PaymentMethodScreen() {
  const router = useRouter();

  const { paymentMethod, setPaymentMethod, total } = useOrder();

  const walletOk = WALLET_BALANCE >= total;

  const goNext = () => {
    if (paymentMethod === "wallet" && !walletOk) {
      return;
    }

    router.push("/(tabs)/orders/status");
  };

  const paymentLabels: Record<PaymentMethod, string> = {
    card: "Debit / Credit Card",
    wallet: "AquaWallet",
    pos: "POS Payment",
    ussd: "USSD Transfer",
  };

  const buttonLabel =
    paymentMethod === "wallet" && !walletOk
      ? "Insufficient Wallet Balance"
      : `Continue · ${naira(total)}`;

  return (
    <SafeAreaView style={styles.safe}>
      <ScreenHeader
        title="Payment method"
        onBack={() => router.back()}
      />

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.intro}>
          Add or choose{"\n"}a payment method.
        </Text>

        <Text style={styles.sectionLabel}>AVAILABLE PAYMENT METHODS</Text>

        {/* Card */}
        <PaymentOption
          selected={paymentMethod === "card"}
          onPress={() => setPaymentMethod("card")}
          icon="💳"
          title="Debit / Credit Card"
          subtitle="Secure card payment"
          badge="FAST"
        >
          <View style={styles.savedCard}>
            <View style={styles.mastercard}>
              <Text style={styles.mastercardText}>MC</Text>
            </View>

            <View style={{ flex: 1 }}>
              <Text style={styles.savedCardNumber}>
                Mastercard •••• 4218
              </Text>
              <Text style={styles.smallText}>Expires 08/27</Text>
            </View>

            <Text style={styles.activeText}>✓ Active</Text>
          </View>

          <Text style={styles.secureText}>
            🔒 Secure checkout with card protection
          </Text>
        </PaymentOption>

        {/* AquaWallet */}
        <PaymentOption
          selected={paymentMethod === "wallet"}
          onPress={() => setPaymentMethod("wallet")}
          icon="👛"
          title="AquaWallet"
          subtitle="Pay directly from your wallet"
          badge="+2% CASHBACK"
        >
          <View style={styles.walletRow}>
            <View>
              <Text style={styles.smallText}>Available balance</Text>
              <Text style={styles.balance}>
                {naira(WALLET_BALANCE)}
              </Text>
            </View>

            <View
              style={[
                styles.balanceBadge,
                !walletOk && styles.insufficientBadge,
              ]}
            >
              <Text
                style={[
                  styles.balanceBadgeText,
                  !walletOk && styles.insufficientText,
                ]}
              >
                {walletOk ? "Sufficient" : "Insufficient"}
              </Text>
            </View>
          </View>

          {!walletOk && (
            <Text style={styles.warningText}>
              Your wallet balance is lower than your order total.
              Please choose another payment method.
            </Text>
          )}
        </PaymentOption>

        {/* POS */}
        <PaymentOption
          selected={paymentMethod === "pos"}
          onPress={() => setPaymentMethod("pos")}
          icon="🏧"
          title="POS Payment"
          subtitle="Pay through a POS terminal"
        >
          <Text style={styles.detailText}>
            A delivery representative can assist with POS payment
            when your order arrives.
          </Text>
        </PaymentOption>

        {/* USSD */}
        <PaymentOption
          selected={paymentMethod === "ussd"}
          onPress={() => setPaymentMethod("ussd")}
          icon="📱"
          title="USSD Transfer"
          subtitle="Pay using your bank USSD code"
        >
          <Text style={styles.detailText}>
            Follow the payment instructions provided at checkout
            to complete your bank transfer.
          </Text>
        </PaymentOption>

        {/* Order summary */}
        <View style={styles.summary}>
          <Text style={styles.summaryTitle}>Order Summary</Text>

          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Payment method</Text>
            <Text style={styles.summaryValue}>
              {paymentLabels[paymentMethod]}
            </Text>
          </View>

          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Amount to pay</Text>
            <Text style={styles.summaryTotal}>{naira(total)}</Text>
          </View>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <PrimaryButton
          label={buttonLabel}
          onPress={goNext}
          disabled={paymentMethod === "wallet" && !walletOk}
        />

        <Text style={styles.footerNote}>
          🔒 Your payment information is protected.
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: "#F7F9FB",
  },
  content: {
    padding: 20,
    paddingBottom: 30,
  },
  intro: {
    fontSize: 25,
    lineHeight: 33,
    fontWeight: "800",
    color: "#172B3A",
    marginBottom: 24,
  },
  sectionLabel: {
    fontSize: 10,
    fontWeight: "800",
    color: "#89939D",
    letterSpacing: 1,
    marginBottom: 12,
  },
  option: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E9EEF2",
    borderRadius: 15,
    padding: 15,
    marginBottom: 13,
  },
  optionSelected: {
    borderColor: "#08749E",
    borderWidth: 1.5,
    backgroundColor: "#FBFEFF",
  },
  optionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  optionIcon: {
    width: 48,
    height: 48,
    borderRadius: 13,
    backgroundColor: "#EAF5F9",
    alignItems: "center",
    justifyContent: "center",
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 7,
  },
  optionTitle: {
    fontSize: 14,
    fontWeight: "800",
    color: "#172B3A",
  },
  optionSubtitle: {
    fontSize: 11,
    color: "#89939D",
    marginTop: 5,
  },
  badge: {
    backgroundColor: "#E8F6EF",
    paddingHorizontal: 7,
    paddingVertical: 4,
    borderRadius: 20,
  },
  badgeText: {
    fontSize: 8,
    fontWeight: "800",
    color: "#168653",
  },
  radio: {
    width: 21,
    height: 21,
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: "#C6D0D7",
    alignItems: "center",
    justifyContent: "center",
  },
  radioSelected: {
    borderColor: "#08749E",
  },
  radioInner: {
    width: 11,
    height: 11,
    borderRadius: 6,
    backgroundColor: "#08749E",
  },
  optionDetails: {
    borderTopWidth: 1,
    borderTopColor: "#EEF1F4",
    marginTop: 15,
    paddingTop: 14,
  },
  savedCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
  },
  mastercard: {
    width: 40,
    height: 30,
    borderRadius: 6,
    backgroundColor: "#202C40",
    alignItems: "center",
    justifyContent: "center",
  },
  mastercardText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "800",
  },
  savedCardNumber: {
    fontSize: 12,
    fontWeight: "700",
    color: "#172B3A",
  },
  smallText: {
    fontSize: 10,
    color: "#89939D",
    marginTop: 5,
  },
  activeText: {
    color: "#168653",
    fontSize: 11,
    fontWeight: "700",
  },
  secureText: {
    fontSize: 10,
    color: "#89939D",
    marginTop: 14,
  },
  walletRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  balance: {
    fontSize: 19,
    fontWeight: "800",
    color: "#172B3A",
    marginTop: 5,
  },
  balanceBadge: {
    backgroundColor: "#E8F6EF",
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 20,
  },
  balanceBadgeText: {
    color: "#168653",
    fontSize: 10,
    fontWeight: "800",
  },
  insufficientBadge: {
    backgroundColor: "#FCECEC",
  },
  insufficientText: {
    color: "#C0392B",
  },
  warningText: {
    color: "#C0392B",
    fontSize: 11,
    lineHeight: 17,
    marginTop: 12,
  },
  detailText: {
    fontSize: 12,
    color: "#687E89",
    lineHeight: 19,
  },
  summary: {
    backgroundColor: "#FFFFFF",
    padding: 16,
    borderRadius: 15,
    marginTop: 7,
    borderWidth: 1,
    borderColor: "#E9EEF2",
  },
  summaryTitle: {
    fontSize: 14,
    fontWeight: "800",
    color: "#172B3A",
    marginBottom: 12,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 10,
    gap: 10,
  },
  summaryLabel: {
    fontSize: 11,
    color: "#89939D",
  },
  summaryValue: {
    fontSize: 11,
    fontWeight: "700",
    color: "#172B3A",
    flexShrink: 1,
    textAlign: "right",
  },
  summaryTotal: {
    fontSize: 16,
    fontWeight: "800",
    color: "#08749E",
  },
  footer: {
    backgroundColor: "#FFFFFF",
    padding: 18,
    borderTopWidth: 1,
    borderTopColor: "#E9EEF2",
  },
  footerNote: {
    fontSize: 10,
    color: "#89939D",
    textAlign: "center",
    marginTop: 12,
  },
});
