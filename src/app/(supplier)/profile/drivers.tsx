import React from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import type { Href } from "expo-router";
import { Btn, Screen, SubHeader, initialsOf } from "../../../components/supplier/ui";
import { C, softShadow } from "../../../constants/palette";
import { SUPPLIER_ROUTES } from "../../../constants/supplierRoutes";
import { useSupplier } from "../../../lib/supplierStore";

// My drivers: the people you can assign when you send an order out.

export default function Drivers() {
  const router = useRouter();
  const s = useSupplier();

  const add = () => router.push(SUPPLIER_ROUTES.driverForm as Href);
  const edit = (id: string) =>
    router.push({ pathname: SUPPLIER_ROUTES.driverForm, params: { id } } as Href);

  return (
    <Screen>
      <SubHeader title="My drivers" onBack={() => router.back()} />

      {s.drivers.length === 0 ? (
        <View style={styles.empty}>
          <View style={styles.emptyIcon}>
            <Ionicons name="car-outline" size={32} color={C.primary} />
          </View>
          <Text style={styles.emptyTitle}>No drivers yet</Text>
          <Text style={styles.emptyText}>
            Add the people who deliver for you. You’ll choose one each time you send an order out.
          </Text>
          <View style={styles.emptyBtn}>
            <Btn label="Add your first driver" icon="add" onPress={add} />
          </View>
        </View>
      ) : (
        <>
          <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
            <Text style={styles.lead}>Tap a driver to change their details.</Text>

            <View style={styles.list}>
              {s.drivers.map((d) => {
                const busy = s.isDriverBusy(d.id);
                const status = busy
                  ? { label: "On a delivery", bg: C.warnBg, fg: C.warn }
                  : d.active
                    ? { label: "Available", bg: C.successBg, fg: C.success }
                    : { label: "Not available", bg: "#EEF1F4", fg: C.muted };

                return (
                  <Pressable
                    key={d.id}
                    onPress={() => edit(d.id)}
                    accessibilityRole="button"
                    accessibilityLabel={`${d.name}, ${d.vehicle}, ${d.plate}, ${status.label}. Edit`}
                    style={({ pressed }) => [styles.card, pressed && styles.pressed]}
                  >
                    <View style={[styles.avatar, !d.active && styles.avatarOff]}>
                      <Text style={styles.avatarText}>{initialsOf(d.name)}</Text>
                    </View>

                    <View style={styles.flex}>
                      <Text style={styles.name} numberOfLines={1}>
                        {d.name}
                      </Text>
                      <Text style={styles.meta} numberOfLines={1}>
                        {d.vehicle}, {d.plate}
                      </Text>
                      <Text style={styles.meta}>{d.phone}</Text>
                    </View>

                    <View style={[styles.chip, { backgroundColor: status.bg }]}>
                      <Text style={[styles.chipText, { color: status.fg }]}>{status.label}</Text>
                    </View>
                  </Pressable>
                );
              })}
            </View>
          </ScrollView>

          <View style={styles.footer}>
            <Btn label="Add a driver" icon="add" onPress={add} />
          </View>
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  pressed: { opacity: 0.85, transform: [{ scale: 0.99 }] },
  content: { padding: 20, paddingBottom: 24 },
  lead: { fontSize: 14, color: C.muted },
  list: { gap: 12, marginTop: 14 },

  card: { flexDirection: "row", alignItems: "center", gap: 14, padding: 14, borderRadius: 20, backgroundColor: C.card, ...softShadow },
  avatar: { width: 52, height: 52, borderRadius: 26, backgroundColor: C.primary, alignItems: "center", justifyContent: "center" },
  avatarOff: { backgroundColor: "#94A3B8" },
  avatarText: { fontSize: 17, fontWeight: "800", color: "#FFFFFF" },
  name: { fontSize: 16, fontWeight: "700", color: C.ink },
  meta: { fontSize: 13, color: C.muted, marginTop: 2 },
  chip: { alignSelf: "flex-start", paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  chipText: { fontSize: 11.5, fontWeight: "700" },

  footer: { padding: 16, paddingBottom: 20, backgroundColor: C.card, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: C.line },

  empty: { flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 32 },
  emptyIcon: { width: 72, height: 72, borderRadius: 36, backgroundColor: C.tint, alignItems: "center", justifyContent: "center" },
  emptyTitle: { fontSize: 20, fontWeight: "800", color: C.ink, marginTop: 18 },
  emptyText: { fontSize: 14.5, lineHeight: 22, color: C.muted, textAlign: "center", marginTop: 8, maxWidth: 300 },
  emptyBtn: { alignSelf: "stretch", marginTop: 24 },
});
