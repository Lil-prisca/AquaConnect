
import React from "react";
import {
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import ScreenHeader from "../../../components/ScreenHeader";
import PrimaryButton from "../../../components/PrimaryButton";
import { naira } from "../../../constants/theme";
import {
  DELIVERY_FEE,
  PRODUCTS,
  useOrder,
} from "../../../lib/orderStore";

export default function ReviewDelivery() {
  const router = useRouter();

  const {
    supplier,
    quantities,
    typeCount,
    unitCount,
    itemsSubtotal,
    total,
    address,
    setAddress,
  } = useOrder();

  const lines = PRODUCTS.filter(
    (p) => !p.fromPrice && (quantities[p.id] ?? 0) > 0
  );

  const canContinue = unitCount > 0 && address.trim().length > 0;

  return (
    <SafeAreaView style={styles.safe}>
      <ScreenHeader
        title="Review Delivery"
        onBack={() => router.back()}
      />

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Priority fleet banner */}
        <View style={styles.fleet}>
          <View style={styles.fleetIcon}>
            <Text style={{ fontSize: 22 }}>🛵</Text>
            <View style={styles.greenDot} />
          </View>

          <View style={{ flex: 1 }}>
            <Text style={styles.fleetTitle}>Urgent Priority Fleet</Text>
            <Text style={styles.fleetSub}>
              Fast and reliable water delivery
            </Text>
          </View>

          <View style={styles.eta}>
            <Text style={styles.etaLabel}>ETA WINDOW</Text>
            <Text style={styles.etaValue}>25-40 mins</Text>
          </View>
        </View>

        {/* Supplier */}
        <Text style={styles.sectionTitle}>Your Supplier</Text>

        <View style={styles.supplier}>
          <View style={styles.logo}>
            <Text style={styles.logoText}>{supplier.initials}</Text>
          </View>

          <View style={{ flex: 1 }}>
            <Text style={styles.supplierName}>{supplier.name}</Text>

            <Text style={styles.supplierMeta}>
              🏪 {supplier.area}
            </Text>

            <Text style={styles.supplierMeta}>
              {supplier.distanceKm} km from destination
            </Text>

            <View style={styles.ratingRow}>
              <Text style={styles.ratingText}>
                <Text style={{ color: "#E9A23B" }}>★</Text>{" "}
                {supplier.rating}{" "}
                <Text style={styles.muted}>
                  ({supplier.reviews} reviews)
                </Text>
              </Text>

              <View style={styles.sterile}>
                <Text style={styles.sterileText}>VERIFIED HUB</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Delivery address */}
        <Text style={styles.sectionTitle}>Delivery Address</Text>

        <View style={styles.addressCard}>
          <View style={styles.addressHeading}>
            <Text style={styles.addressIcon}>📍</Text>
            <Text style={styles.addressLabel}>DELIVERING TO</Text>
          </View>

          <TextInput
            value={address}
            onChangeText={setAddress}
            placeholder="Enter your full delivery address"
            placeholderTextColor="#9AA5AE"
            multiline
            style={styles.addressInput}
          />

          <Text style={styles.addressHint}>
            Include your street, house number and any useful directions.
          </Text>
        </View>

        {/* Basket */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={{ flex: 1 }}>
              <Text style={styles.cardTitle}>Hydration Basket</Text>
              <Text style={styles.cardSubtitle}>
                {typeCount} product types · {unitCount} units
              </Text>
            </View>

            <Pressable onPress={() => router.back()}>
              <Text style={styles.link}>Edit Items</Text>
            </Pressable>
          </View>

          {lines.length === 0 ? (
            <Text style={styles.emptyText}>
              Your basket is empty. Go back and select your water.
            </Text>
          ) : (
            lines.map((p) => {
              const qty = quantities[p.id] ?? 0;

              return (
                <View key={p.id} style={styles.line}>
                  <View style={styles.productIcon}>
                    <Text style={{ fontSize: 22 }}>{p.icon}</Text>
                  </View>

                  <View style={{ flex: 1 }}>
                    <Text style={styles.productName}>{p.title}</Text>
                    <Text style={styles.productQty}>
                      {qty} × {naira(p.price)}
                    </Text>
                  </View>

                  <Text style={styles.lineTotal}>
                    {naira(p.price * qty)}
                  </Text>
                </View>
              );
            })
          )}
        </View>

        {/* Payment summary */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Payment Summary</Text>

          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Items subtotal</Text>
            <Text style={styles.summaryValue}>
              {naira(itemsSubtotal)}
            </Text>
          </View>

          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Delivery fee</Text>
            <Text style={styles.summaryValue}>
              {naira(DELIVERY_FEE)}
            </Text>
          </View>

          <View style={styles.summaryDivider} />

          <View style={styles.summaryRow}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalValue}>{naira(total)}</Text>
          </View>
        </View>

        <View style={styles.note}>
          <Text style={styles.noteIcon}>🔒</Text>
          <Text style={styles.noteText}>
            Your order details and delivery information are kept secure.
          </Text>
        </View>
      </ScrollView>

      {/* Bottom button */}
      <View style={styles.footer}>
        <View style={styles.footerTotal}>
          <Text style={styles.footerLabel}>Total to pay</Text>
          <Text style={styles.footerAmount}>{naira(total)}</Text>
        </View>

        <PrimaryButton
          label="Continue to Payment →"
          onPress={() => router.push("/(tabs)/orders/payment")}
          disabled={!canContinue}
        />

        {!address.trim() && (
          <Text style={styles.validation}>
            Enter your delivery address to continue.
          </Text>
        )}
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
  fleet: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#EAF5F9",
    padding: 15,
    borderRadius: 15,
    marginBottom: 24,
    gap: 12,
  },
  fleetIcon: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },
  greenDot: {
    position: "absolute",
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: "#20B26B",
    right: 3,
    top: 3,
  },
  fleetTitle: {
    fontSize: 13,
    fontWeight: "800",
    color: "#08749E",
  },
  fleetSub: {
    fontSize: 11,
    color: "#687E89",
    marginTop: 4,
  },
  eta: {
    alignItems: "flex-end",
  },
  etaLabel: {
    fontSize: 9,
    color: "#7A8791",
    fontWeight: "700",
  },
  etaValue: {
    fontSize: 12,
    fontWeight: "800",
    color: "#08749E",
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: "#172B3A",
    marginBottom: 12,
  },
  supplier: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 15,
    padding: 16,
    marginBottom: 22,
    gap: 13,
    borderWidth: 1,
    borderColor: "#E9EEF2",
  },
  logo: {
    width: 52,
    height: 52,
    borderRadius: 14,
    backgroundColor: "#EAF5F9",
    alignItems: "center",
    justifyContent: "center",
  },
  logoText: {
    fontSize: 17,
    fontWeight: "800",
    color: "#08749E",
  },
  supplierName: {
    fontSize: 14,
    fontWeight: "800",
    color: "#172B3A",
  },
  supplierMeta: {
    fontSize: 11,
    color: "#7A8791",
    marginTop: 4,
  },
  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 8,
  },
  ratingText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#172B3A",
  },
  muted: {
    color: "#89939D",
    fontWeight: "400",
  },
  sterile: {
    backgroundColor: "#E8F6EF",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 20,
  },
  sterileText: {
    fontSize: 9,
    color: "#168653",
    fontWeight: "800",
  },
  addressCard: {
    backgroundColor: "#FFFFFF",
    padding: 16,
    borderRadius: 15,
    marginBottom: 22,
    borderWidth: 1,
    borderColor: "#E9EEF2",
  },
  addressHeading: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  addressIcon: {
    fontSize: 18,
  },
  addressLabel: {
    fontSize: 10,
    fontWeight: "800",
    color: "#7A8791",
    letterSpacing: 1,
  },
  addressInput: {
    fontSize: 14,
    color: "#172B3A",
    minHeight: 48,
    textAlignVertical: "top",
    paddingTop: 12,
  },
  addressHint: {
    fontSize: 11,
    color: "#89939D",
    lineHeight: 17,
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 15,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#E9EEF2",
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
    gap: 8,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: "#172B3A",
  },
  cardSubtitle: {
    fontSize: 11,
    color: "#89939D",
    marginTop: 4,
  },
  link: {
    color: "#08749E",
    fontSize: 12,
    fontWeight: "700",
  },
  emptyText: {
    fontSize: 12,
    color: "#89939D",
    paddingVertical: 12,
  },
  line: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 13,
    borderTopWidth: 1,
    borderTopColor: "#EEF1F4",
    gap: 12,
  },
  productIcon: {
    width: 42,
    height: 42,
    borderRadius: 11,
    backgroundColor: "#F1F7F9",
    alignItems: "center",
    justifyContent: "center",
  },
  productName: {
    fontSize: 12,
    fontWeight: "700",
    color: "#172B3A",
  },
  productQty: {
    fontSize: 11,
    color: "#89939D",
    marginTop: 5,
  },
  lineTotal: {
    fontSize: 13,
    fontWeight: "800",
    color: "#172B3A",
  },
  summaryRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 14,
  },
  summaryLabel: {
    fontSize: 12,
    color: "#7A8791",
  },
  summaryValue: {
    fontSize: 12,
    fontWeight: "600",
    color: "#172B3A",
  },
  summaryDivider: {
    height: 1,
    backgroundColor: "#EEF1F4",
    marginTop: 16,
  },
  totalLabel: {
    fontSize: 14,
    fontWeight: "800",
    color: "#172B3A",
  },
  totalValue: {
    fontSize: 17,
    fontWeight: "800",
    color: "#08749E",
  },
  note: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 13,
    backgroundColor: "#EAF5F9",
    borderRadius: 12,
  },
  noteIcon: {
    fontSize: 17,
  },
  noteText: {
    flex: 1,
    fontSize: 11,
    color: "#536B78",
    lineHeight: 17,
  },
  footer: {
    backgroundColor: "#FFFFFF",
    padding: 18,
    borderTopWidth: 1,
    borderTopColor: "#E9EEF2",
  },
  footerTotal: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 13,
  },
  footerLabel: {
    fontSize: 12,
    color: "#7A8791",
  },
  footerAmount: {
    fontSize: 19,
    fontWeight: "800",
    color: "#172B3A",
  },
  validation: {
    fontSize: 11,
    color: "#C05A43",
    textAlign: "center",
    marginTop: 8,
  },
});
