import React, { useMemo, useState } from "react";
import {
  Alert,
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
import { useLocalSearchParams, useRouter } from "expo-router";
import type { Href } from "expo-router";
import OrderCard, { ActionButton } from "../../components/supplier/OrderCard";
import DriverPicker from "../../components/supplier/DriverPicker";
import TopBar from "../../components/supplier/TopBar";
import { C } from "../../constants/palette";
import { SUPPLIER_ROUTES } from "../../constants/supplierRoutes";
import { useSupplier, type OrderStatus } from "../../lib/supplierStore";

// Supplier Orders: every order by stage, with the action that moves it forward.
// Open with: router.push({ pathname: "/(supplier)/supplierOrder", params: { tab: "new", id: "AQ-1043" } })

const TABS: { key: OrderStatus; label: string }[] = [
  { key: "new", label: "New" },
  { key: "preparing", label: "Preparing" },
  { key: "onTheWay", label: "On the way" },
  { key: "done", label: "Done" },
];

const EMPTY: Record<OrderStatus, { title: string; text: string }> = {
  new: { title: "No new orders", text: "New orders will appear here as they come in." },
  preparing: { title: "Nothing being prepared", text: "Accepted orders show up here until they go out for delivery." },
  onTheWay: { title: "Nothing on the road", text: "Orders you send out for delivery appear here." },
  done: { title: "No delivered orders yet", text: "Completed orders will be listed here." },
};

const isTab = (v?: string): v is OrderStatus => TABS.some((t) => t.key === v);

export default function SupplierOrders() {
  const router = useRouter();
  const { tab, id } = useLocalSearchParams<{ tab?: string; id?: string }>();
  const s = useSupplier();

  const [active, setActive] = useState<OrderStatus>(isTab(tab) ? tab : "new");
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState<string | null>(id ?? null);
  // The order waiting for a driver to be chosen
  const [assigning, setAssigning] = useState<string | null>(null);

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return s.orders
      .filter((o) => o.status === active)
      .filter(
        (o) =>
          !q ||
          o.id.toLowerCase().includes(q) ||
          o.area.toLowerCase().includes(q) ||
          o.summary.toLowerCase().includes(q) ||
          o.customer.toLowerCase().includes(q),
      )
      .sort((a, b) => a.minutesAgo - b.minutesAgo);
  }, [s.orders, active, query]);

  const sendOut = (driverId: string) => {
    if (!assigning) return;
    s.dispatch(assigning, driverId);
    // Show the order where it is now, with the driver's details open
    setActive("onTheWay");
    setOpen(assigning);
    setAssigning(null);
  };

  const confirmReject = (orderId: string) =>
    Alert.alert("Reject this order?", "This can’t be undone.", [
      { text: "Keep order", style: "cancel" },
      { text: "Reject order", style: "destructive", onPress: () => s.reject(orderId) },
    ]);

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <TopBar
          initials={s.business.initials}
          avatarUrl={s.business.avatarUrl}
          onAvatarPress={() => router.push(SUPPLIER_ROUTES.profile as Href)}
        />

        <Text style={styles.title}>Orders</Text>

        {/* Search */}
        <View style={styles.search}>
          <Ionicons name="search" size={20} color={C.muted} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search by order, area or customer"
            placeholderTextColor={C.faint}
            returnKeyType="search"
            autoCorrect={false}
            accessibilityLabel="Search orders"
            style={styles.searchInput}
          />
          {!!query && (
            <Pressable
              onPress={() => setQuery("")}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel="Clear search"
            >
              <Ionicons name="close-circle" size={19} color={C.faint} />
            </Pressable>
          )}
        </View>

        {/* Stage filter */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.tabsScroll}
          contentContainerStyle={styles.tabs}
        >
          {TABS.map((t) => {
            const on = active === t.key;
            const n = s.counts[t.key];
            return (
              <Pressable
                key={t.key}
                onPress={() => setActive(t.key)}
                accessibilityRole="button"
                accessibilityState={{ selected: on }}
                accessibilityLabel={`${t.label}, ${n}`}
                style={[styles.tab, on && styles.tabOn]}
              >
                <Text style={[styles.tabText, on && styles.tabTextOn]}>{t.label}</Text>
                <View style={[styles.count, on && styles.countOn]}>
                  <Text style={[styles.countText, on && styles.countTextOn]}>{n}</Text>
                </View>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Orders */}
        {list.length === 0 ? (
          <View style={styles.empty}>
            <Ionicons name={query ? "search-outline" : "file-tray-outline"} size={28} color={C.primary} />
            <Text style={styles.emptyTitle}>{query ? "No matching orders" : EMPTY[active].title}</Text>
            <Text style={styles.emptyText}>
              {query ? "Try a different order number, area or name." : EMPTY[active].text}
            </Text>
          </View>
        ) : (
          <View style={styles.list}>
            {list.map((o) => (
              <OrderCard
                key={o.id}
                order={o}
                highlight={id === o.id}
                expanded={open === o.id}
                onToggle={() => setOpen(open === o.id ? null : o.id)}
              >
                {o.status === "new" && (
                  <>
                    <ActionButton label="Reject" tone="danger" onPress={() => confirmReject(o.id)} />
                    <ActionButton label="Accept order" onPress={() => s.accept(o.id)} />
                  </>
                )}
                {o.status === "preparing" && (
                  <ActionButton label="Send out for delivery" onPress={() => setAssigning(o.id)} />
                )}
                {o.status === "onTheWay" && (
                  <ActionButton label="Mark as delivered" onPress={() => s.complete(o.id)} />
                )}
              </OrderCard>
            ))}
          </View>
        )}
      </ScrollView>

      <DriverPicker
        visible={!!assigning}
        onClose={() => setAssigning(null)}
        onAssign={sendOut}
        onAddDriver={() => {
          setAssigning(null);
          router.push(SUPPLIER_ROUTES.driverForm as Href);
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: C.bg,
    paddingTop: Platform.OS === "android" ? StatusBar.currentHeight ?? 0 : 0,
  },
  content: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 36 },
  title: { fontSize: 30, fontWeight: "800", letterSpacing: -0.7, color: C.ink, marginTop: 14 },

  search: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: 16,
    paddingHorizontal: 16,
    minHeight: 52,
    borderRadius: 16,
    backgroundColor: "#E9EEF2",
  },
  searchInput: { flex: 1, fontSize: 15.5, color: C.ink, paddingVertical: 12 },

  tabsScroll: { marginTop: 16, marginHorizontal: -20, flexGrow: 0 },
  tabs: { paddingHorizontal: 20, gap: 8 },
  tab: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    minHeight: 44,
    paddingLeft: 16,
    paddingRight: 8,
    borderRadius: 999,
    backgroundColor: C.card,
    borderWidth: 1,
    borderColor: "#DCE5EB",
  },
  tabOn: { backgroundColor: C.primary, borderColor: C.primary },
  tabText: { fontSize: 14.5, fontWeight: "600", color: C.ink },
  tabTextOn: { color: "#FFFFFF" },
  count: { minWidth: 26, height: 26, paddingHorizontal: 7, borderRadius: 13, alignItems: "center", justifyContent: "center", backgroundColor: C.tint },
  countOn: { backgroundColor: "rgba(255,255,255,0.22)" },
  countText: { fontSize: 12.5, fontWeight: "800", color: C.primary, fontVariant: ["tabular-nums"] },
  countTextOn: { color: "#FFFFFF" },

  list: { gap: 12, marginTop: 18 },
  empty: { alignItems: "center", gap: 6, marginTop: 18, paddingVertical: 40, paddingHorizontal: 28, borderRadius: 22, backgroundColor: C.card },
  emptyTitle: { fontSize: 16.5, fontWeight: "700", color: C.ink, marginTop: 6 },
  emptyText: { fontSize: 13.5, lineHeight: 20, color: C.muted, textAlign: "center" },
});
