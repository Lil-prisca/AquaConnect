import React from "react";
import { Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import ScreenHeader from "../../../components/ScreenHeader";
import PrimaryButton from "../../../components/PrimaryButton";
import { COLORS, naira } from "../../../constants/theme";
import { PRODUCTS, useOrder } from "../../../lib/orderStore";

// Select Water: pick quantities, then go and compare suppliers.
export default function SelectWater() {
  const router = useRouter();
  const { quantities, setQty, unitCount, itemsSubtotal } = useOrder();

  return (
    <SafeAreaView style={styles.safe}>
      <ScreenHeader title="Select Water" right="bag" bagDot={unitCount > 0} divider={false} onBack={() => router.back()} />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Delivery location */}
        <View style={styles.location}>
          <Text style={styles.pin}>📍</Text>
          <View style={{ flex: 1 }}>
            <Text style={styles.locLabel}>DELIVERING TO</Text>
            <Text style={styles.locValue}>Lekki Phase 1, Lagos</Text>
          </View>
          <Pressable>
            <Text style={styles.link}>Change ›</Text>
          </Pressable>
        </View>

        {/* Products */}
        {PRODUCTS.map((p) => {
          const qty = quantities[p.id] ?? 0;
          return (
            <View key={p.id} style={styles.card}>
              <View style={styles.cardTop}>
                <View style={styles.iconBox}>
                  <Text style={{ fontSize: 26 }}>{p.icon}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <View style={styles.titleRow}>
                    <Text style={styles.cardTitle}>{p.title}</Text>
                    <View style={styles.badge}>
                      <Text style={styles.badgeText}>{p.badge}</Text>
                    </View>
                  </View>
                  <Text style={styles.desc}>{p.description}</Text>
                  <Text style={styles.price}>
                    {p.fromPrice ? "From " : ""}
                    {naira(p.price)} <Text style={styles.unit}>{p.unit}</Text>
                  </Text>
                </View>
              </View>

              {!p.fromPrice && (
                <View style={styles.cardBottom}>
                  <Text style={styles.subtotal}>
                    Subtotal: <Text style={styles.subtotalBold}>{naira(p.price * qty)}</Text>
                  </Text>
                  <View style={styles.stepper}>
                    <Pressable style={styles.stepBtn} onPress={() => setQty(p.id, qty - 1)}>
                      <Text style={styles.stepMinus}>–</Text>
                    </Pressable>
                    <Text style={styles.qty}>{qty}</Text>
                    <Pressable style={[styles.stepBtn, styles.stepPlus]} onPress={() => setQty(p.id, qty + 1)}>
                      <Text style={styles.stepPlusText}>+</Text>
                    </Pressable>
                  </View>
                </View>
              )}
            </View>
          );
        })}

              {/* Tip */}
        <View style={styles.tip}>
          <Text style={styles.tipIcon}>💧</Text>
          <View style={{ flex: 1 }}>
            <Text style={styles.tipTitle}>Choose what you need</Text>
            <Text style={styles.tipText}>
              Select the quantity of water you want. You can compare suppliers
              and their prices in the next step.
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* Bottom summary */}
      <View style={styles.footer}>
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Estimated subtotal</Text>
          <Text style={styles.totalAmount}>{naira(itemsSubtotal)}</Text>
        </View>

        <Pressable
          style={[
            styles.continueButton,
            unitCount === 0 && styles.disabledButton,
          ]}
          disabled={unitCount === 0}
          onPress={() => router.push("/(tabs)/orders/review")}
        >
          <Text style={styles.continueText}>
            Compare Suppliers →
          </Text>
        </Pressable>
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
  location: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    padding: 15,
    borderRadius: 14,
    marginBottom: 20,
    gap: 12,
  },
  pin: {
    fontSize: 22,
  },
  locLabel: {
    fontSize: 10,
    fontWeight: "700",
    color: "#89939D",
    letterSpacing: 1,
    marginBottom: 4,
  },
  locValue: {
    fontSize: 14,
    fontWeight: "600",
    color: "#172B3A",
  },
  link: {
    color: "#08749E",
    fontSize: 13,
    fontWeight: "700",
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "#E9EEF2",
  },
  cardTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  iconBox: {
    width: 58,
    height: 58,
    borderRadius: 14,
    backgroundColor: "#EAF5F9",
    alignItems: "center",
    justifyContent: "center",
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 6,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#172B3A",
    flexShrink: 1,
  },
  badge: {
    backgroundColor: "#E8F5F8",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 20,
  },
  badgeText: {
    fontSize: 10,
    color: "#08749E",
    fontWeight: "700",
  },
  desc: {
    fontSize: 12,
    color: "#7A8791",
    marginTop: 5,
    lineHeight: 18,
  },
  price: {
    fontSize: 15,
    fontWeight: "700",
    color: "#08749E",
    marginTop: 8,
  },
  unit: {
    fontSize: 11,
    fontWeight: "400",
    color: "#89939D",
  },
  cardBottom: {
    borderTopWidth: 1,
    borderTopColor: "#EEF1F4",
    marginTop: 16,
    paddingTop: 13,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  subtotal: {
    fontSize: 12,
    color: "#7A8791",
  },
  subtotalBold: {
    color: "#172B3A",
    fontWeight: "700",
  },
  stepper: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  stepBtn: {
    width: 32,
    height: 32,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#DCE4E9",
    alignItems: "center",
    justifyContent: "center",
  },
  stepMinus: {
    fontSize: 20,
    color: "#172B3A",
  },
  stepPlus: {
    backgroundColor: "#08749E",
    borderColor: "#08749E",
  },
  stepPlusText: {
    fontSize: 20,
    color: "#FFFFFF",
  },
  qty: {
    fontSize: 15,
    fontWeight: "700",
    color: "#172B3A",
    minWidth: 15,
    textAlign: "center",
  },
  tip: {
    flexDirection: "row",
    gap: 12,
    backgroundColor: "#EAF5F9",
    padding: 16,
    borderRadius: 14,
    marginTop: 5,
  },
  tipIcon: {
    fontSize: 22,
  },
  tipTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: "#08749E",
    marginBottom: 5,
  },
  tipText: {
    fontSize: 12,
    color: "#536B78",
    lineHeight: 18,
  },
  footer: {
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 20,
    paddingTop: 15,
    paddingBottom: 20,
    borderTopWidth: 1,
    borderTopColor: "#E9EEF2",
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },
  totalLabel: {
    fontSize: 13,
    color: "#7A8791",
  },
  totalAmount: {
    fontSize: 19,
    fontWeight: "800",
    color: "#172B3A",
  },
  continueButton: {
    height: 54,
    backgroundColor: "#08749E",
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
  },
  disabledButton: {
    backgroundColor: "#A9C5D0",
  },
  continueText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
  },
});