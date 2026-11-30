import { useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet } from "react-native";

import { ThemedText } from "@/components/themed-text";
import { Button, RADIUS, Screen } from "@/components/ui/kit";
import { Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { session } from "@/lib/session";

// 7. Address selection
const DEMO_ADDRESSES = [ // TODO: replace with the saved addresses from the backend
  { id: "a1", label: "Home", line: "12 Admiralty Way, Lekki, Lagos" },
  { id: "a2", label: "Work", line: "5 Broad Street, Lagos Island" },
  { id: "a3", label: "Other", line: "Another saved location" },
];

export default function Address() {
  const router = useRouter();
  const t = useTheme();
  const [sel, setSel] = useState(DEMO_ADDRESSES[0].id);
  const chosen = DEMO_ADDRESSES.find((a) => a.id === sel)!;

  return (
    <Screen
      footer={
        <Button
          title="Deliver here"
          onPress={() => {
            session.address = chosen;
            router.replace("/(tabs)"); // hands over to the Home tab
          }}
        />
      }
    >
      <ThemedText type="small" themeColor="textSecondary">Deliver to</ThemedText>
      <ThemedText type="subtitle">{chosen.label}</ThemedText>
      <ThemedText themeColor="textSecondary">{chosen.line}</ThemedText>

      {DEMO_ADDRESSES.map((a) => (
        <Pressable
          key={a.id}
          accessibilityRole="button"
          accessibilityState={{ selected: sel === a.id }}
          onPress={() => setSel(a.id)}
          style={[styles.card, { backgroundColor: t.backgroundElement, borderColor: sel === a.id ? t.text : t.backgroundSelected, borderWidth: sel === a.id ? 2 : 1 }]}
        >
          <ThemedText type="smallBold">{a.label}</ThemedText>
          <ThemedText type="small" themeColor="textSecondary">{a.line}</ThemedText>
        </Pressable>
      ))}

      <Pressable
        accessibilityRole="button"
        onPress={() => router.push({ pathname: "/setup", params: { from: "address" } })}
        style={[styles.card, { borderColor: t.backgroundSelected, borderWidth: 1, borderStyle: "dashed" }]}
      >
        <ThemedText type="smallBold">Add a new address</ThemedText>
        <ThemedText type="small" themeColor="textSecondary">Save a home or business location</ThemedText>
      </Pressable>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { padding: Spacing.three, borderRadius: RADIUS, gap: Spacing.one },
});
