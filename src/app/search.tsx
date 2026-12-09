import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";

import { ThemedText } from "@/components/themed-text";
import { Button, Chip, ErrorText, Field, RADIUS, Screen } from "@/components/ui/kit";
import { Spacing } from "@/constants/theme";
import { useSubmit } from "@/hooks/use-submit";
import { useTheme } from "@/hooks/use-theme";
import * as api from "@/lib/api";
import { session } from "@/lib/session";

// 6. Address Manager (map + delivery address details)
const LABELS = [
  { label: "Home", icon: "home-outline" },
  { label: "Office", icon: "business-outline" },
  { label: "Site / Factory", icon: "construct-outline" },
] as const;

export default function Search() {
  const router = useRouter();
  const t = useTheme();
  const [label, setLabel] = useState<(typeof LABELS)[number]["label"]>("Home");
  const [f, setF] = useState({ houseNumber: "", street: "", landmark: "" });

  const [save, loading, error] = useSubmit(async () => {
    const body = { label, ...f /* TODO(API): add latitude / longitude from the map pin */ };
    await api.saveAddress(body); // TODO(API): POST address endpoint
    session.address = body;
    router.replace("/(tabs)"); // next: Home tab (Need Water? lives in the Orders tab)
  });

  return (
    <Screen footer={<Button title={loading ? "Saving..." : "Save Address"} icon="save-outline" onPress={save} disabled={loading || !f.street} />}>
      <View style={styles.header}>
        <Pressable accessibilityLabel="Back" onPress={() => router.back()} hitSlop={12}>
          <Ionicons name="chevron-back" size={24} color={t.text} />
        </Pressable>
        <ThemedText style={styles.title}>Address Manager</ThemedText>
        <View style={{ width: 24 }} />
      </View>

      {/* TODO(MAP): swap this placeholder for a real map, e.g. `npx expo install react-native-maps`,
          with a draggable marker. Save its latitude/longitude into the address body above. */}
      <View style={[styles.map, { backgroundColor: t.tintBlue }]}>
        <View style={[styles.pill, styles.pillTop, { backgroundColor: t.background }]}>
          <ThemedText type="smallBold" style={styles.pillText}>GPS Accurately Locked</ThemedText>
        </View>
        <Ionicons name="location" size={44} color={t.accent} />
        <View style={[styles.pill, styles.pillBottom, { backgroundColor: t.background }]}>
          <ThemedText type="small" style={styles.pillText}>Drag map to readjust delivery pin  </ThemedText>
          <ThemedText type="smallBold" style={[styles.pillText, { color: t.primary }]}>Recentralize</ThemedText>
        </View>
      </View>

      <View style={styles.labelRow}>
        <ThemedText type="small" themeColor="textSecondary">Label as:</ThemedText>
        {LABELS.map((l) => <Chip key={l.label} label={l.label} icon={l.icon} selected={label === l.label} onPress={() => setLabel(l.label)} />)}
      </View>

      <View style={[styles.card, { borderColor: t.border }]}>
        <ThemedText type="smallBold">Delivery Address Details</ThemedText>
        <Field label="House / Flat / Block Number" placeholder="e.g. Flat 4B, Block 2" value={f.houseNumber} onChangeText={(v) => setF({ ...f, houseNumber: v })} />
        <Field label="Street / Estate Name" placeholder="e.g. Ocean Palm Estate, Lekki Phase 1" autoCapitalize="words" value={f.street} onChangeText={(v) => setF({ ...f, street: v })} />
        <Field label="Landmark & Delivery Notes" placeholder="e.g. Opposite green gate, call security at gate" autoCapitalize="sentences" value={f.landmark} onChangeText={(v) => setF({ ...f, landmark: v })} />
      </View>
      <ErrorText>{error}</ErrorText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  title: { fontSize: 22, fontWeight: "700" },
  map: { height: 200, borderRadius: RADIUS, alignItems: "center", justifyContent: "center", overflow: "hidden" },
  pill: { position: "absolute", flexDirection: "row", paddingHorizontal: Spacing.three, paddingVertical: 6, borderRadius: 16 },
  pillTop: { top: Spacing.two, left: Spacing.two },
  pillBottom: { bottom: Spacing.two },
  pillText: { fontSize: 11 },
  labelRow: { flexDirection: "row", alignItems: "center", gap: Spacing.two, flexWrap: "wrap" },
  card: { borderWidth: 1, borderRadius: RADIUS, padding: Spacing.three, gap: Spacing.three },
});
