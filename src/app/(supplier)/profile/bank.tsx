import React, { useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Btn, Field, Screen, SubHeader } from "../../../components/supplier/ui";
import { C } from "../../../constants/palette";
import { useSupplier } from "../../../lib/supplierStore";

// Bank account: where withdrawals from Earnings are sent.

export default function Bank() {
  const router = useRouter();
  const s = useSupplier();

  const [bank, setBank] = useState(s.bank.name);
  const [number, setNumber] = useState("");
  const [tried, setTried] = useState(false);

  const errors = {
    bank: bank.trim().length < 2 ? "Enter your bank’s name." : "",
    number: number.length !== 10 ? "A Nigerian account number has 10 digits." : "",
  };
  const valid = !errors.bank && !errors.number;

  const save = () => {
    setTried(true);
    if (!valid) return;
    // TODO: verify the account with your payout provider and show the account name before saving
    s.saveBank(bank.trim(), number);
    router.back();
  };

  return (
    <Screen>
      <SubHeader title="Bank account" onBack={() => router.back()} />

      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <View style={styles.current}>
            <View style={styles.icon}>
              <Ionicons name="business-outline" size={22} color={C.primary} />
            </View>
            <View style={styles.flex}>
              <Text style={styles.currentLabel}>Current account</Text>
              <Text style={styles.currentValue}>
                {s.bank.name}, ending {s.bank.last4}
              </Text>
            </View>
          </View>

          <Text style={styles.lead}>Withdrawals from your earnings are sent to this account.</Text>

          <Field
            label="Bank name"
            value={bank}
            onChangeText={setBank}
            error={tried ? errors.bank : ""}
            placeholder="e.g. Guaranty Trust Bank"
            autoCapitalize="words"
            maxLength={50}
          />
          <Field
            label="Account number"
            value={number}
            onChangeText={(t) => setNumber(t.replace(/\D/g, "").slice(0, 10))}
            error={tried ? errors.number : ""}
            placeholder="0123456789"
            keyboardType="number-pad"
            maxLength={10}
          />
        </ScrollView>

        <View style={styles.footer}>
          <Btn label="Save account" onPress={save} />
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { padding: 20, paddingBottom: 28 },
  current: { flexDirection: "row", alignItems: "center", gap: 12, padding: 14, borderRadius: 18, backgroundColor: C.card },
  icon: { width: 46, height: 46, borderRadius: 15, backgroundColor: C.tint, alignItems: "center", justifyContent: "center" },
  currentLabel: { fontSize: 12.5, color: C.muted },
  currentValue: { fontSize: 15, fontWeight: "700", color: C.ink, marginTop: 2 },
  lead: { fontSize: 14, lineHeight: 21, color: C.muted, marginTop: 18 },
  footer: { padding: 16, paddingBottom: 20, backgroundColor: C.card, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: C.line },
});
