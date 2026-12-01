
import React from "react";
import {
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
import { useOrder } from "../../../lib/orderStore";

export default function OrderStatus() {
  const router = useRouter();

  const {
    reset,
    supplier,
    total,
    paymentMethod,
    unitCount,
  } = useOrder();

  const paymentLabels = {
    card: "Debit / Credit Card",
    wallet: "AquaWallet",
    pos: "POS Payment",
    ussd: "USSD Transfer",
  };

  const viewOrder = () => {
    reset();
    router.replace("/(tabs)/orders");
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScreenHeader
        title="Order status"
        divider={false}
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={true}
        keyboardShouldPersistTaps="handled"
      >
        {/* Success illustration */}
        <View style={styles.hero}>
          <View style={styles.check}>
            <Text style={styles.checkText}>✓</Text>
          </View>
        </View>

        {/* Confirmation */}
        <View style={styles.confirmRow}>
          <Text style={styles.confirmText}>
            Order Confirmed!
          </Text>

          <View style={styles.badge}>
            <Text style={styles.badgeText}>✓</Text>
          </View>
        </View>

        <Text style={styles.description}>
          Your order has been received successfully.
          Your supplier will prepare your water for delivery.
        </Text>

        {/* Order details */}
        <View style={styles.orderCard}>
          <Text style={styles.cardTitle}>Order Details</Text>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Supplier</Text>
            <Text style={styles.detailValue}>
              {supplier.name}
            </Text>
          </View>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Items</Text>
            <Text style={styles.detailValue}>
              {unitCount} units
            </Text>
          </View>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>
              Payment method
            </Text>
            <Text style={styles.detailValue}>
              {paymentLabels[paymentMethod]}
            </Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.detailRow}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalValue}>
              {naira(total)}
            </Text>
          </View>
        </View>

        {/* What's next */}
        <View style={styles.deliveryNote}>
          <Text style={styles.deliveryIcon}>🚚</Text>

          <View style={{ flex: 1 }}>
            <Text style={styles.deliveryTitle}>
              What's next?
            </Text>

            <Text style={styles.deliveryText}>
              Your order is being prepared. You can check
              your recent orders from the Orders home screen.
            </Text>
          </View>
        </View>

        <View style={styles.bottomSpace} />
      </ScrollView>

      {/* Fixed bottom button */}
      <View style={styles.footer}>
        <PrimaryButton
          label="View Orders"
          onPress={viewOrder}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: "#F7F9FB",
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 20,
  },
  hero: {
    width: "100%",
    aspectRatio: 1,
    maxHeight: 260,
    borderRadius: 24,
    borderWidth: 3,
    borderColor: "#0B2A78",
    backgroundColor: "#E4F0FD",
    alignItems: "center",
    justifyContent: "center",
  },
  check: {
    width: 130,
    height: 130,
    borderRadius: 65,
    backgroundColor: "#22A832",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#0B5D1E",
    shadowOpacity: 0.35,
    shadowRadius: 14,
    shadowOffset: {
      width: 0,
      height: 8,
    },
    elevation: 8,
  },
  checkText: {
    color: "#FFFFFF",
    fontSize: 72,
    fontWeight: "800",
  },
  confirmRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    marginTop: 24,
  },
  confirmText: {
    fontSize: 24,
    fontWeight: "800",
    color: "#172B3A",
  },
  badge: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "#22A832",
    alignItems: "center",
    justifyContent: "center",
  },
  badgeText: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "800",
  },
  description: {
    fontSize: 13,
    color: "#7A8791",
    textAlign: "center",
    lineHeight: 21,
    marginTop: 12,
    marginBottom: 22,
  },
  orderCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 17,
    borderWidth: 1,
    borderColor: "#E9EEF2",
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: "#172B3A",
    marginBottom: 12,
  },
  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 13,
    gap: 12,
  },
  detailLabel: {
    fontSize: 11,
    color: "#89939D",
  },
  detailValue: {
    fontSize: 11,
    fontWeight: "700",
    color: "#172B3A",
    flexShrink: 1,
    textAlign: "right",
  },
  divider: {
    height: 1,
    backgroundColor: "#EEF1F4",
    marginTop: 16,
  },
  totalLabel: {
    fontSize: 13,
    fontWeight: "800",
    color: "#172B3A",
  },
  totalValue: {
    fontSize: 17,
    fontWeight: "800",
    color: "#08749E",
  },
  deliveryNote: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: "#EAF5F9",
    borderRadius: 14,
    padding: 15,
    marginTop: 18,
  },
  deliveryIcon: {
    fontSize: 25,
  },
  deliveryTitle: {
    fontSize: 13,
    fontWeight: "800",
    color: "#08749E",
    marginBottom: 5,
  },
  deliveryText: {
    fontSize: 11,
    color: "#536B78",
    lineHeight: 17,
  },
  bottomSpace: {
    height: 15,
  },
  footer: {
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 16,
    borderTopWidth: 1,
    borderTopColor: "#E9EEF2",
  },
});
