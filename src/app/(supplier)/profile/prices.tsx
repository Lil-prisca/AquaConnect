import React, { useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, Switch, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { BottomSheet, Btn, Field, Screen, SubHeader } from "../../../components/supplier/ui";
import { naira } from "../../../constants/theme";
import { C, softShadow } from "../../../constants/palette";
import { useSupplier, type PriceItem } from "../../../lib/supplierStore";

// Prices: what you charge for each product. Customers see these when they compare suppliers.

type Sheet =
  | { kind: "product"; id: string | null } // id null = a new product
  | { kind: "fee" }
  | null;

export default function Prices() {
  const router = useRouter();
  const s = useSupplier();

  const [sheet, setSheet] = useState<Sheet>(null);
  const [name, setName] = useState("");
  const [unit, setUnit] = useState("");
  const [price, setPrice] = useState("");
  const [active, setActive] = useState(true);
  const [tried, setTried] = useState(false);

  const editing: PriceItem | undefined =
    sheet?.kind === "product" && sheet.id ? s.products.find((p) => p.id === sheet.id) : undefined;
  const isNew = sheet?.kind === "product" && !sheet.id;
  const nameEditable = isNew || !!editing?.custom;

  const amount = Number(price.replace(/\D/g, "")) || 0;
  const errors = {
    name: nameEditable && name.trim().length < 2 ? "Enter a product name." : "",
    unit: nameEditable && unit.trim().length < 2 ? "Say how it’s sold, for example per bottle." : "",
    price: amount <= 0 ? "Enter a price above ₦0." : "",
  };
  const valid = sheet?.kind === "fee" ? amount >= 0 : !errors.name && !errors.unit && !errors.price;

  const openProduct = (p: PriceItem | null) => {
    setTried(false);
    setName(p?.name ?? "");
    setUnit(p?.unit ?? "");
    setPrice(p ? String(p.price) : "");
    setActive(p?.active ?? true);
    setSheet({ kind: "product", id: p?.id ?? null });
  };
  const openFee = () => {
    setTried(false);
    setPrice(String(s.deliveryFee));
    setSheet({ kind: "fee" });
  };

  const save = () => {
    setTried(true);
    if (!valid || !sheet) return;
    if (sheet.kind === "fee") {
      s.setDeliveryFee(amount);
    } else if (sheet.id) {
      s.setProduct(sheet.id, {
        price: amount,
        active,
        ...(nameEditable ? { name: name.trim(), unit: unit.trim() } : {}),
      });
    } else {
      s.addProduct({ name: name.trim(), unit: unit.trim(), price: amount });
    }
    setSheet(null);
  };

  const remove = () => {
    if (!editing?.custom) return;
    Alert.alert(`Remove ${editing.name}?`, "Customers will no longer see it.", [
      { text: "Keep product", style: "cancel" },
      {
        text: "Remove product",
        style: "destructive",
        onPress: () => {
          s.removeProduct(editing.id);
          setSheet(null);
        },
      },
    ]);
  };

  return (
    <Screen>
      <SubHeader title="Prices" onBack={() => router.back()} />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.lead}>Customers see these prices when they compare suppliers.</Text>

        <View style={styles.list}>
          {s.products.map((p) => (
            <Pressable
              key={p.id}
              onPress={() => openProduct(p)}
              accessibilityRole="button"
              accessibilityLabel={`${p.name}, ${naira(p.price)} ${p.unit}${p.active ? "" : ", hidden from customers"}. Edit`}
              style={({ pressed }) => [styles.card, !p.active && styles.cardOff, pressed && styles.pressed]}
            >
              <View style={styles.flex}>
                <Text style={styles.name}>{p.name}</Text>
                <Text style={styles.unit}>{p.unit}</Text>
                {!p.active && (
                  <View style={styles.hidden}>
                    <Text style={styles.hiddenText}>Hidden from customers</Text>
                  </View>
                )}
              </View>
              <Text style={styles.price}>{naira(p.price)}</Text>
              <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
            </Pressable>
          ))}
        </View>

        <Pressable
          onPress={() => openProduct(null)}
          accessibilityRole="button"
          style={({ pressed }) => [styles.addRow, pressed && styles.pressed]}
        >
          <Ionicons name="add-circle-outline" size={22} color={C.primary} />
          <Text style={styles.addText}>Add a product</Text>
        </Pressable>

        {/* Delivery fee */}
        <Text style={styles.section}>Delivery</Text>
        <Pressable
          onPress={openFee}
          accessibilityRole="button"
          accessibilityLabel={`Delivery fee ${naira(s.deliveryFee)}. Edit`}
          style={({ pressed }) => [styles.card, pressed && styles.pressed]}
        >
          <View style={styles.flex}>
            <Text style={styles.name}>Delivery fee</Text>
            <Text style={styles.unit}>Added to every order</Text>
          </View>
          <Text style={styles.price}>{naira(s.deliveryFee)}</Text>
          <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
        </Pressable>
      </ScrollView>

      <BottomSheet
        visible={!!sheet}
        onClose={() => setSheet(null)}
        title={sheet?.kind === "fee" ? "Delivery fee" : isNew ? "Add a product" : editing?.name ?? "Edit price"}
      >
        {sheet?.kind === "product" && nameEditable && (
          <>
            <Field
              label="Product name"
              value={name}
              onChangeText={setName}
              error={tried ? errors.name : ""}
              placeholder="e.g. 10L Water Gallon"
              maxLength={50}
            />
            <Field
              label="Sold per"
              value={unit}
              onChangeText={setUnit}
              error={tried ? errors.unit : ""}
              placeholder="e.g. per gallon"
              maxLength={40}
            />
          </>
        )}

        {sheet?.kind === "product" && !nameEditable && !!editing && (
          <Text style={styles.sheetUnit}>{editing.unit}</Text>
        )}

        <Field
          label={sheet?.kind === "fee" ? "Fee (₦)" : "Price (₦)"}
          value={price}
          onChangeText={(t) => setPrice(t.replace(/\D/g, ""))}
          error={tried && sheet?.kind === "product" ? errors.price : ""}
          placeholder="0"
          keyboardType="number-pad"
          maxLength={9}
        />

        {sheet?.kind === "product" && !isNew && (
          <View style={styles.switchRow}>
            <View style={styles.flex}>
              <Text style={styles.switchTitle}>Show to customers</Text>
              <Text style={styles.switchSub}>
                {active ? "Customers can order this product." : "Hidden until you turn it back on."}
              </Text>
            </View>
            <Switch
              value={active}
              onValueChange={setActive}
              trackColor={{ false: "#CBD5DD", true: "#16A34A" }}
              thumbColor="#FFFFFF"
              ios_backgroundColor="#CBD5DD"
              accessibilityLabel="Show to customers"
            />
          </View>
        )}

        <View style={styles.sheetActions}>
          <Btn label={isNew ? "Add product" : "Save changes"} onPress={save} />
          {!!editing?.custom && <Btn label="Remove product" tone="danger" onPress={remove} />}
        </View>
      </BottomSheet>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  pressed: { opacity: 0.85, transform: [{ scale: 0.99 }] },
  content: { padding: 20, paddingBottom: 36 },
  lead: { fontSize: 14, lineHeight: 21, color: C.muted },
  list: { gap: 12, marginTop: 14 },

  card: { flexDirection: "row", alignItems: "center", gap: 12, padding: 16, borderRadius: 20, backgroundColor: C.card, ...softShadow },
  cardOff: { opacity: 0.7 },
  name: { fontSize: 15.5, fontWeight: "700", color: C.ink },
  unit: { fontSize: 13, color: C.muted, marginTop: 3 },
  price: { fontSize: 18, fontWeight: "800", letterSpacing: -0.3, color: C.ink, fontVariant: ["tabular-nums"] },
  hidden: { alignSelf: "flex-start", marginTop: 8, paddingHorizontal: 9, paddingVertical: 3, borderRadius: 999, backgroundColor: "#EEF1F4" },
  hiddenText: { fontSize: 11.5, fontWeight: "700", color: C.muted },

  addRow: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, minHeight: 56, marginTop: 12, borderRadius: 18, borderWidth: 1.5, borderStyle: "dashed", borderColor: "#B9D6E4" },
  addText: { fontSize: 15, fontWeight: "700", color: C.primary },
  section: { fontSize: 18, fontWeight: "800", letterSpacing: -0.3, color: C.ink, marginTop: 30, marginBottom: 12 },

  sheetUnit: { fontSize: 14, color: C.muted, marginTop: 6 },
  switchRow: { flexDirection: "row", alignItems: "center", gap: 12, marginTop: 20, padding: 14, borderRadius: 16, backgroundColor: C.bg },
  switchTitle: { fontSize: 15, fontWeight: "700", color: C.ink },
  switchSub: { fontSize: 12.5, color: C.muted, marginTop: 2 },
  sheetActions: { gap: 10, marginTop: 22 },
});
