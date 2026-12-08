import React from "react";
import { Linking, Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { naira } from "../../constants/theme";
import { C, softShadow } from "../../constants/palette";
import { agoLabel, type OrderStatus, type SupplierOrder } from "../../lib/supplierStore";

// One incoming order. Used on Home (just "Review order") and on Orders (full actions).

const STATUS: Record<OrderStatus, { label: string; bg: string; fg: string }> = {
  new: { label: "New", bg: C.tint, fg: C.primary },
  preparing: { label: "Preparing", bg: C.warnBg, fg: C.warn },
  onTheWay: { label: "On the way", bg: "#E0ECFF", fg: "#1D4ED8" },
  done: { label: "Delivered", bg: C.successBg, fg: C.success },
};

export function ActionButton({
  label,
  onPress,
  tone = "primary",
}: {
  label: string;
  onPress: () => void;
  tone?: "primary" | "outline" | "danger";
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.btn,
        tone === "primary" && styles.btnPrimary,
        tone === "outline" && styles.btnOutline,
        tone === "danger" && styles.btnDanger,
        pressed && styles.btnPressed,
      ]}
    >
      <Text
        style={[
          styles.btnText,
          tone === "primary" && { color: "#FFFFFF" },
          tone === "outline" && { color: C.primary },
          tone === "danger" && { color: C.danger },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

export default function OrderCard({
  order,
  expanded,
  onToggle,
  highlight,
  showStatus,
  children,
}: {
  order: SupplierOrder;
  expanded?: boolean;
  onToggle?: () => void;
  highlight?: boolean;
  showStatus?: boolean;
  children?: React.ReactNode;
}) {
  const st = STATUS[order.status];

  return (
    <View style={[styles.card, highlight && styles.cardHighlight]}>
      <Pressable
        onPress={onToggle}
        disabled={!onToggle}
        accessibilityRole={onToggle ? "button" : undefined}
        accessibilityLabel={`Order ${order.id}, ${order.summary}, ${naira(order.total)}`}
        accessibilityState={onToggle ? { expanded: !!expanded } : undefined}
      >
        <View style={styles.head}>
          <Text style={styles.id}>#{order.id}</Text>
          {showStatus ? (
            <View style={[styles.chip, { backgroundColor: st.bg }]}>
              <Text style={[styles.chipText, { color: st.fg }]}>{st.label}</Text>
            </View>
          ) : (
            <Text style={styles.ago}>{agoLabel(order.minutesAgo)}</Text>
          )}
        </View>

        <View style={styles.whereRow}>
          <Ionicons name="location-outline" size={15} color={C.muted} />
          <Text style={styles.where}>{order.area}, Lagos</Text>
          {showStatus && <Text style={styles.agoInline}>{agoLabel(order.minutesAgo)}</Text>}
        </View>

        <View style={styles.bodyRow}>
          <Text style={styles.summary} numberOfLines={2}>
            {order.summary}
          </Text>
          <Text style={styles.total}>{naira(order.total)}</Text>
        </View>

        {onToggle && (
          <View style={styles.more}>
            <Text style={styles.moreText}>{expanded ? "Hide details" : "Show details"}</Text>
            <Ionicons name={expanded ? "chevron-up" : "chevron-down"} size={16} color={C.primary} />
          </View>
        )}
      </Pressable>

      {expanded && (
        <View style={styles.details}>
          <Detail label="Customer" value={order.customer} />
          <Detail label="Address" value={order.address} />
          <Detail label="Delivery" value={order.deliveryWhen} />
          <Detail label="Payment" value={order.payment} />
          <Pressable
            onPress={() => Linking.openURL(`tel:${order.phone}`)}
            accessibilityRole="button"
            accessibilityLabel={`Call ${order.customer}`}
            style={({ pressed }) => [styles.call, pressed && styles.btnPressed]}
          >
            <Ionicons name="call-outline" size={17} color={C.primary} />
            <Text style={styles.callText}>Call customer</Text>
          </Pressable>
        </View>
      )}

      {!!children && <View style={styles.actions}>{children}</View>}
    </View>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.detailRow}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { padding: 16, borderRadius: 20, backgroundColor: C.card, borderWidth: 1.5, borderColor: "transparent", ...softShadow },
  cardHighlight: { borderColor: C.primary },
  head: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  id: { fontSize: 16, fontWeight: "800", letterSpacing: -0.2, color: C.ink, fontVariant: ["tabular-nums"] },
  ago: { fontSize: 12.5, color: C.muted },
  chip: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  chipText: { fontSize: 12, fontWeight: "700" },
  whereRow: { flexDirection: "row", alignItems: "center", gap: 5, marginTop: 6 },
  where: { fontSize: 13, color: C.body },
  agoInline: { marginLeft: "auto", fontSize: 12.5, color: C.muted },
  bodyRow: { flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between", gap: 12, marginTop: 12 },
  summary: { flex: 1, fontSize: 15, fontWeight: "600", lineHeight: 21, color: C.ink },
  total: { fontSize: 20, fontWeight: "800", letterSpacing: -0.3, color: C.ink, fontVariant: ["tabular-nums"] },
  more: { flexDirection: "row", alignItems: "center", gap: 4, marginTop: 12, minHeight: 28 },
  moreText: { fontSize: 13, fontWeight: "700", color: C.primary },
  details: { marginTop: 8, paddingTop: 12, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: C.line, gap: 10 },
  detailRow: { flexDirection: "row", justifyContent: "space-between", gap: 16 },
  detailLabel: { fontSize: 13, color: C.muted },
  detailValue: { flex: 1, fontSize: 13, fontWeight: "600", color: C.ink, textAlign: "right" },
  call: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, minHeight: 46, borderRadius: 999, backgroundColor: C.tint, marginTop: 4 },
  callText: { fontSize: 14, fontWeight: "700", color: C.primary },
  actions: { flexDirection: "row", gap: 10, marginTop: 14 },
  btn: { flex: 1, minHeight: 50, alignItems: "center", justifyContent: "center", borderRadius: 999, paddingHorizontal: 14 },
  btnPrimary: { backgroundColor: C.primary },
  btnOutline: { backgroundColor: C.card, borderWidth: 1.5, borderColor: "#BFD9E5" },
  btnDanger: { backgroundColor: C.card, borderWidth: 1.5, borderColor: "#F1C7C2" },
  btnPressed: { opacity: 0.8, transform: [{ scale: 0.98 }] },
  btnText: { fontSize: 15, fontWeight: "700" },
});
