import React, { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { C } from "../../constants/palette";
import { useSupplier } from "../../lib/supplierStore";
import { BottomSheet, Btn, initialsOf } from "./ui";

// "Send out for delivery": pick which driver takes the order.

export default function DriverPicker({
  visible,
  onClose,
  onAssign,
  onAddDriver,
}: {
  visible: boolean;
  onClose: () => void;
  onAssign: (driverId: string) => void;
  onAddDriver: () => void;
}) {
  const s = useSupplier();
  const drivers = s.drivers.filter((d) => d.active);
  const [picked, setPicked] = useState<string | null>(null);

  // Each time the sheet opens, start on the first driver who is free
  useEffect(() => {
    if (!visible) return;
    const free = drivers.find((d) => !s.isDriverBusy(d.id)) ?? drivers[0];
    setPicked(free ? free.id : null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  const chosen = drivers.find((d) => d.id === picked);

  return (
    <BottomSheet visible={visible} onClose={onClose} title="Choose a driver">
      {drivers.length === 0 ? (
        <View style={styles.empty}>
          <View style={styles.emptyIcon}>
            <Ionicons name="car-outline" size={28} color={C.primary} />
          </View>
          <Text style={styles.emptyTitle}>Add a driver first</Text>
          <Text style={styles.emptyText}>
            You need at least one driver before you can send an order out for delivery.
          </Text>
          <View style={styles.full}>
            <Btn label="Add a driver" icon="add" onPress={onAddDriver} />
          </View>
        </View>
      ) : (
        <>
          <Text style={styles.lead}>The customer will see their driver’s name, vehicle and phone number.</Text>

          <View style={styles.list} accessibilityRole="radiogroup">
            {drivers.map((d) => {
              const on = d.id === picked;
              const busy = s.isDriverBusy(d.id);
              return (
                <Pressable
                  key={d.id}
                  onPress={() => setPicked(d.id)}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: on }}
                  accessibilityLabel={`${d.name}, ${d.vehicle}, ${d.plate}${busy ? ", on a delivery" : ""}`}
                  style={[styles.row, on && styles.rowOn]}
                >
                  <View style={styles.avatar}>
                    <Text style={styles.avatarText}>{initialsOf(d.name)}</Text>
                  </View>

                  <View style={styles.flex}>
                    <Text style={styles.name}>{d.name}</Text>
                    <Text style={styles.meta}>
                      {d.vehicle}, {d.plate}
                    </Text>
                    {busy && (
                      <View style={styles.busy}>
                        <Text style={styles.busyText}>On a delivery</Text>
                      </View>
                    )}
                  </View>

                  <View style={[styles.radio, on && styles.radioOn]}>
                    {on && <View style={styles.radioDot} />}
                  </View>
                </Pressable>
              );
            })}
          </View>

          <Pressable
            onPress={onAddDriver}
            accessibilityRole="button"
            style={({ pressed }) => [styles.add, pressed && styles.pressed]}
          >
            <Ionicons name="add-circle-outline" size={20} color={C.primary} />
            <Text style={styles.addText}>Add another driver</Text>
          </Pressable>

          <Btn
            label={chosen ? `Send out with ${chosen.name.split(" ")[0]}` : "Choose a driver"}
            disabled={!chosen}
            onPress={() => chosen && onAssign(chosen.id)}
          />
        </>
      )}
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  full: { alignSelf: "stretch", marginTop: 20 },
  pressed: { opacity: 0.6 },
  lead: { fontSize: 14, lineHeight: 21, color: C.body, marginTop: 6 },
  list: { gap: 10, marginTop: 16 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: C.line,
    backgroundColor: C.card,
  },
  rowOn: { borderColor: C.primary, backgroundColor: "#F3FAFD" },
  avatar: { width: 48, height: 48, borderRadius: 24, backgroundColor: C.primary, alignItems: "center", justifyContent: "center" },
  avatarText: { fontSize: 16, fontWeight: "800", color: "#FFFFFF" },
  name: { fontSize: 15.5, fontWeight: "700", color: C.ink },
  meta: { fontSize: 13, color: C.muted, marginTop: 2 },
  busy: { alignSelf: "flex-start", marginTop: 6, paddingHorizontal: 9, paddingVertical: 3, borderRadius: 999, backgroundColor: C.warnBg },
  busyText: { fontSize: 11.5, fontWeight: "700", color: C.warn },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 1.5, borderColor: "#C6D0D7", alignItems: "center", justifyContent: "center" },
  radioOn: { borderColor: C.primary },
  radioDot: { width: 12, height: 12, borderRadius: 6, backgroundColor: C.primary },
  add: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, minHeight: 48, marginVertical: 6 },
  addText: { fontSize: 14.5, fontWeight: "700", color: C.primary },
  empty: { alignItems: "center", paddingTop: 24, paddingBottom: 4 },
  emptyIcon: { width: 64, height: 64, borderRadius: 32, backgroundColor: C.tint, alignItems: "center", justifyContent: "center" },
  emptyTitle: { fontSize: 18, fontWeight: "800", color: C.ink, marginTop: 14 },
  emptyText: { fontSize: 14, lineHeight: 21, color: C.muted, textAlign: "center", marginTop: 6, maxWidth: 290 },
});
