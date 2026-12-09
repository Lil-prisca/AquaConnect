import React, { useState } from "react";
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Switch, Text, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Btn, Field, Screen, SubHeader } from "../../../components/supplier/ui";
import { C } from "../../../constants/palette";
import { VEHICLES, useSupplier } from "../../../lib/supplierStore";

// Add a driver, or edit one: /profile/driver-form  or  /profile/driver-form?id=d1

export default function DriverForm() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const s = useSupplier();
  const existing = id ? s.drivers.find((d) => d.id === id) : undefined;

  const [name, setName] = useState(existing?.name ?? "");
  const [phone, setPhone] = useState(existing?.phone ?? "");
  const [vehicle, setVehicle] = useState(existing?.vehicle ?? VEHICLES[0]);
  const [plate, setPlate] = useState(existing?.plate ?? "");
  const [active, setActive] = useState(existing?.active ?? true);
  const [tried, setTried] = useState(false);

  const errors = {
    name: name.trim().length < 2 ? "Enter the driver’s full name." : "",
    phone: phone.replace(/\D/g, "").length < 10 ? "Enter a phone number your customers can call." : "",
    plate: plate.trim().length < 3 ? "Enter the vehicle’s plate number." : "",
  };
  const valid = !errors.name && !errors.phone && !errors.plate;
  const show = (k: keyof typeof errors) => (tried ? errors[k] : "");

  const save = () => {
    setTried(true);
    if (!valid) return;
    const data = {
      name: name.trim(),
      phone: phone.trim(),
      vehicle,
      plate: plate.trim().toUpperCase(),
      active,
    };
    if (existing) s.updateDriver(existing.id, data);
    else s.addDriver(data);
    router.back();
  };

  const remove = () => {
    if (!existing) return;
    Alert.alert(`Remove ${existing.name}?`, "You can add them again later.", [
      { text: "Keep driver", style: "cancel" },
      {
        text: "Remove driver",
        style: "destructive",
        onPress: () => {
          if (s.removeDriver(existing.id)) router.back();
          else Alert.alert("Can’t remove yet", `${existing.name} is on a delivery right now. Try again once it’s done.`);
        },
      },
    ]);
  };

  return (
    <Screen>
      <SubHeader title={existing ? "Edit driver" : "Add a driver"} onBack={() => router.back()} />

      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <Field
            label="Full name"
            value={name}
            onChangeText={setName}
            error={show("name")}
            placeholder="e.g. Tunde Adeyemi"
            autoCapitalize="words"
            autoComplete="name"
            maxLength={60}
          />

          <Field
            label="Phone number"
            value={phone}
            onChangeText={setPhone}
            error={show("phone")}
            hint="Customers see this number so they can reach their driver."
            placeholder="08012345678"
            keyboardType="phone-pad"
            autoComplete="tel"
            maxLength={16}
          />

          <Text style={styles.label}>Vehicle</Text>
          <View style={styles.chips} accessibilityRole="radiogroup">
            {VEHICLES.map((v) => {
              const on = v === vehicle;
              return (
                <Pressable
                  key={v}
                  onPress={() => setVehicle(v)}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: on }}
                  style={[styles.chip, on && styles.chipOn]}
                >
                  <Text style={[styles.chipText, on && styles.chipTextOn]}>{v}</Text>
                </Pressable>
              );
            })}
          </View>

          <Field
            label="Plate number"
            value={plate}
            onChangeText={setPlate}
            error={show("plate")}
            placeholder="e.g. LND 482 XY"
            autoCapitalize="characters"
            autoCorrect={false}
            maxLength={12}
          />

          <View style={styles.switchRow}>
            <View style={styles.flex}>
              <Text style={styles.switchTitle}>Available for deliveries</Text>
              <Text style={styles.switchSub}>
                {active ? "You can choose this driver for new deliveries." : "Hidden when you choose a driver."}
              </Text>
            </View>
            <Switch
              value={active}
              onValueChange={setActive}
              trackColor={{ false: "#CBD5DD", true: "#16A34A" }}
              thumbColor="#FFFFFF"
              ios_backgroundColor="#CBD5DD"
              accessibilityLabel="Available for deliveries"
            />
          </View>

          {!!existing && (
            <View style={styles.removeWrap}>
              <Btn label="Remove driver" tone="danger" onPress={remove} />
            </View>
          )}
        </ScrollView>

        <View style={styles.footer}>
          <Btn label={existing ? "Save changes" : "Add driver"} onPress={save} />
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { padding: 20, paddingBottom: 28 },
  label: { fontSize: 13, fontWeight: "600", color: "#334155", marginTop: 16, marginBottom: 8 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: { minHeight: 44, paddingHorizontal: 16, alignItems: "center", justifyContent: "center", borderRadius: 999, borderWidth: 1.5, borderColor: C.line, backgroundColor: C.card },
  chipOn: { backgroundColor: C.primary, borderColor: C.primary },
  chipText: { fontSize: 14.5, fontWeight: "600", color: C.ink },
  chipTextOn: { color: "#FFFFFF" },
  switchRow: { flexDirection: "row", alignItems: "center", gap: 12, marginTop: 22, padding: 16, borderRadius: 18, backgroundColor: C.card },
  switchTitle: { fontSize: 15, fontWeight: "700", color: C.ink },
  switchSub: { fontSize: 12.5, color: C.muted, marginTop: 2 },
  removeWrap: { marginTop: 24 },
  footer: { padding: 16, paddingBottom: 20, backgroundColor: C.card, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: C.line },
});
