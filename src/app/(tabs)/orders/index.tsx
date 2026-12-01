import React from "react";
import { Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import ScreenHeader from "../../../components/ScreenHeader";
import { COLORS, naira } from "../../../constants/theme";
import { RecentOrder, SUPPLIERS } from "../../../lib/orderStore";

// Main order page ("Need Water?"): categories, top suppliers and recent orders.

const CATEGORIES = [
  { id: "refill20", icon: "🥤", tint: "#CFE6FF", title: "20L Dispenser", sub: "Standard Cway bottle swap", price: "₦1,200" },
  { id: "tanker", icon: "🚚", tint: "#CFE6FF", title: "Clean Tanker Haul", sub: "5,000L - 10,000L storage", price: "₦18,000+" },
  { id: "sachet", icon: "🗄️", tint: "#E1E3FF", title: "Pure Water Sachets", sub: "20-bag bulk bundle packs", price: "₦450/bag" },
  { id: "bottled", icon: "🍾", tint: "#86F5C4", title: "Bottled Packs", sub: "12x 75cl shrink-wrapped", price: "₦2,800" },
];

const RECENT: RecentOrder[] = [
  {
    id: "AQ-94822",
    when: "Today, 14:10",
    summary: "1x Potable Tanker Haul (5,000L)",
    status: "dispatching",
    eta: "ETA: 18m",
  },
  {
    id: "AQ-94821",
    when: "Yesterday",
    summary: "2x 20L Treated Refill (Exchange)",
    status: "delivered",
    total: 2400,
  },
];

export default function OrdersHome() {
  const router = useRouter();
  const supplier = SUPPLIERS[0];

  return (
    <SafeAreaView style={styles.safe}>
      <ScreenHeader title="Need Water ?" right="bell" />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Water categories */}
        <View style={styles.sectionRow}>
          <Text style={styles.sectionTitle}>Water Categories</Text>
          <Pressable onPress={() => router.push("/orders/select")}>
            <Text style={styles.link}>View Catalog</Text>
          </Pressable>
        </View>
        <View style={styles.grid}>
          {CATEGORIES.map((c) => (
            <Pressable key={c.id} style={styles.catCard} onPress={() => router.push("/orders/select")}>
              <View style={styles.catTop}>
                <View style={[styles.catIcon, { backgroundColor: c.tint }]}>
                  <Text style={styles.catIconText}>{c.icon}</Text>
                </View>
                <View style={styles.pricePill}>
                  <Text style={styles.priceText}>{c.price}</Text>
                </View>
              </View>
              <Text style={styles.catTitle}>{c.title}</Text>
              <Text style={styles.catSub}>{c.sub}</Text>
            </Pressable>
          ))}
        </View>

        {/* Suppliers */}
        <View style={[styles.sectionRow, { marginTop: 28 }]}>
          <View style={{ flex: 1 }}>
            <Text style={styles.sectionTitle}>Compare Top Suppliers</Text>
            <Text style={styles.sectionSub}>NAFDAC approved & verified purity ratings</Text>
          </View>
          <Pressable>
            <Text style={styles.link}>See All ›</Text>
          </Pressable>
        </View>

        <View style={styles.supplierCard}>
              <View style={styles.supplierTop}>
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>SH</Text>
                </View>

                <View style={styles.supplierInfo}>
                  <View style={styles.supplierNameRow}>
                    <Text style={styles.supplierName}>
                      Seyi Hydro clean & co.
                    </Text>
                    <Text style={styles.verified}>✿</Text>
                  </View>

                  <View style={styles.ratingPill}>
                    <Text style={styles.ratingText}>⭐ 4.8 (560+)</Text>
                  </View>

                  <Text style={styles.location}>
                    ♧ Lekki Phase 1, Lagos • 1.8km
                  </Text>
                </View>
              </View>

              {/* Supplier statistics */}
              <View style={styles.stats}>
                <View style={styles.statItem}>
                  <Text style={styles.statLabel}>Est. Speed</Text>
                  <Text style={styles.statBlue}>25 mins</Text>
                </View>

                <View style={styles.statItem}>
                  <Text style={styles.statLabel}>Purity Standard</Text>
                  <Text style={styles.statGreen}>UV & RO 99.9%</Text>
                </View>

                <View style={styles.statItem}>
                  <Text style={styles.statLabel}>Deliveries</Text>
                  <Text style={styles.statValue}>1,420+</Text>
                </View>
              </View>

              {/* Supplier actions */}
              <View style={styles.supplierActions}>
                <Pressable
                  style={styles.orderButton}
                  onPress={() => router.push("/orders/select")}
                >
                  <Text style={styles.orderButtonText}>
                    Order From Seyi →
                  </Text>
                </Pressable>

                <Pressable
                  style={styles.infoButton}
                  onPress={() => router.push("/orders/select")}
                >
                  <Text style={styles.infoText}>ⓘ</Text>
                </Pressable>
              </View>
            </View>

            {/* Recent Orders */}
            <View style={[styles.sectionRow, { marginTop: 48 }]}>
              <Text style={styles.recentTitle}>Recent Orders</Text>

              <Pressable onPress={() => router.push("/orders/status")}>
                <Text style={styles.link}>History</Text>
              </Pressable>
            </View>

            {RECENT.map((order) => (
              <Pressable
                key={order.id}
                style={styles.recentCard}
                onPress={() => router.push("/orders/status")}
              >
                <View style={styles.recentIcon}>
                  <Text style={styles.recentEmoji}>
                    {order.status === "dispatching" ? "🚚" : "✓"}
                  </Text>
                </View>

                <View style={styles.recentInfo}>
                  <Text style={styles.recentOrderId}>
                    #{order.id}
                    <Text style={styles.recentWhen}>
                      {" "}• {order.when}
                    </Text>
                  </Text>

                  <Text style={styles.recentSummary}>
                    {order.summary}
                  </Text>
                </View>

                <View style={styles.recentStatus}>
                  <Text
                    style={[
                      styles.statusBadge,
                      order.status === "dispatching"
                        ? styles.dispatching
                        : styles.delivered,
                    ]}
                  >
                    {order.status === "dispatching"
                      ? "Dispatching"
                      : "Delivered"}
                  </Text>

                  {order.status === "dispatching" ? (
                    <Text style={styles.eta}>{order.eta}</Text>
                  ) : (
                    <Text style={styles.orderTotal}>
                      ₦{order.total?.toLocaleString() ?? "0"}
                    </Text>
                  )}
                </View>
              </Pressable>
            ))}
          </ScrollView>
        </SafeAreaView>
      );
    }

    const styles = StyleSheet.create({
      safe: {
        flex: 1,
        backgroundColor: "#FFFFFF",
      },
      content: {
        paddingHorizontal: 22,
        paddingBottom: 30,
      },
      sectionRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginTop: 28,
        marginBottom: 14,
      },
      sectionTitle: {
        fontSize: 20,
        fontWeight: "600",
        color: "#172033",
      },
      sectionSub: {
        fontSize: 13,
        color: "#73777E",
        marginTop: 3,
      },
      link: {
        color: "#08749E",
        fontSize: 14,
        fontWeight: "700",
      },
      grid: {
        display:"flex",
        flexDirection: "row",
        flexWrap: "wrap",
        justifyContent: "space-between",
        gap: 10,
      
      },
      catCard: {
        width: "48%",
        minHeight: 190,
        padding: 14,
        backgroundColor: "#FFFFFF",
       
        borderRadius: 16,
        borderWidth: 1,
        borderColor: "#F0F1F4",
        justifyContent: "space-between",
      },
      catTop: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "flex-start",
      },
      catIcon: {
        width: 55,
        height: 55,
        borderRadius: 13,
        justifyContent: "center",
        alignItems: "center",
      },
      catIconText: {
        fontSize: 25,
      },
      pricePill: {
        backgroundColor: "#EFF0FF",
        borderRadius: 20,
        paddingHorizontal: 9,
        paddingVertical: 4,
      },
      priceText: {
        fontSize: 12,
        fontWeight: "700",
        color: "#202B42",
      },
      catTitle: {
        fontSize: 16,
        fontWeight: "700",
        color: "#172033",
        marginTop: 20,
      },
      catSub: {
        fontSize: 13,
        color: "#73777E",
        lineHeight: 19,
      },
      supplierCard: {
        backgroundColor: "#FFFFFF",
        borderRadius: 18,
        padding: 16,
        borderWidth: 1,
        borderColor: "#F0F1F4",
      },
      supplierTop: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
      },
      avatar: {
        width: 66,
        height: 66,
        borderRadius: 17,
        backgroundColor: "#08749E",
        justifyContent: "center",
        alignItems: "center",
      },
      avatarText: {
        fontSize: 23,
        color: "#FFFFFF",
        fontWeight: "700",
      },
      supplierInfo: {
        flex: 1,
      },
      supplierNameRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 5,
      },
      supplierName: {
        fontSize: 15,
        fontWeight: "700",
        color: "#172033",
        flexShrink: 1,
      },
      verified: {
        color: "#08749E",
        fontSize: 18,
      },
      ratingPill: {
        alignSelf: "flex-start",
        backgroundColor: "#EFF0FF",
        borderRadius: 20,
        paddingHorizontal: 9,
        paddingVertical: 4,
        marginTop: 5,
      },
      ratingText: {
        fontSize: 12,
        fontWeight: "700",
        color: "#202B42",
      },
      location: {
        fontSize: 12,
        color: "#73777E",
        marginTop: 5,
      },
      stats: {
        flexDirection: "row",
        justifyContent: "space-between",
        backgroundColor: "#F1F0FF",
        borderRadius: 12,
        paddingVertical: 13,
        paddingHorizontal: 7,
        marginTop: 22,
      },
      statItem: {
        flex: 1,
        alignItems: "center",
      },
      statLabel: {
        fontSize: 11,
        color: "#626779",
        textAlign: "center",
      },
      statBlue: {
        fontSize: 13,
        fontWeight: "700",
        color: "#08749E",
        marginTop: 5,
      },
      statGreen: {
        fontSize: 12,
        fontWeight: "700",
        color: "#087B5B",
        marginTop: 5,
      },
      statValue: {
        fontSize: 13,
        fontWeight: "700",
        color: "#172033",
        marginTop: 5,
      },
      supplierActions: {
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
        marginTop: 18,
      },
      orderButton: {
        flex: 1,
        height: 54,
        backgroundColor: "#0784B8",
        borderRadius: 30,
        justifyContent: "center",
        alignItems: "center",
      },
      orderButtonText: {
        fontSize: 15,
        color: "#FFFFFF",
        fontWeight: "700",
      },
      infoButton: {
        width: 54,
        height: 54,
        borderRadius: 30,
        backgroundColor: "#EFF0FF",
        justifyContent: "center",
        alignItems: "center",
      },
      infoText: {
        fontSize: 25,
        color: "#08749E",
      },
      recentTitle: {
        fontSize: 22,
        fontWeight: "700",
        color: "#172033",
      },
      recentCard: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#FFFFFF",
        borderRadius: 16,
        padding: 13,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: "#F0F1F4",
        gap: 10,
      },
      recentIcon: {
        width: 54,
        height: 54,
        borderRadius: 30,
        backgroundColor: "#E5F2FF",
        justifyContent: "center",
        alignItems: "center",
      },
      recentEmoji: {
        fontSize: 23,
        color: "#08749E",
      },
      recentInfo: {
        flex: 1,
      },
      recentOrderId: {
        fontSize: 13,
        fontWeight: "700",
        color: "#172033",
      },
      recentWhen: {
        fontWeight: "400",
        color: "#73777E",
      },
      recentSummary: {
        fontSize: 12,
        color: "#555D68",
        marginTop: 4,
        lineHeight: 17,
      },
      recentStatus: {
        alignItems: "flex-end",
        gap: 5,
      },
      statusBadge: {
        overflow: "hidden",
        borderRadius: 20,
        paddingHorizontal: 9,
        paddingVertical: 5,
        fontSize: 11,
        fontWeight: "700",
      },
      dispatching: {
        backgroundColor: "#D5EDFF",
        color: "#17415D",
      },
      delivered: {
        backgroundColor: "#E9E9FF",
        color: "#555D75",
      },
      eta: {
        fontSize: 12,
        fontWeight: "700",
        color: "#08749E",
      },
      orderTotal: {
        fontSize: 12,
        fontWeight: "700",
        color: "#555D68",
      },
    });
