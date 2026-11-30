import { useRouter } from "expo-router";
import { useState } from "react";

import { ThemedText } from "@/components/themed-text";
import { Button, ErrorText, Field, Screen, Tabs, TextButton } from "@/components/ui/kit";
import { useSubmit } from "@/hooks/use-submit";
import * as api from "@/lib/api";

// 3. Registration
export default function Register() {
  const router = useRouter();
  const [role, setRole] = useState("customer");
  const [f, setF] = useState({ fullName: "", email: "", phone: "", password: "", confirm: "" });
  const [mismatch, setMismatch] = useState(false);
  const set = (k: keyof typeof f) => (v: string) => setF({ ...f, [k]: v });

  const [submit, loading, error] = useSubmit(async () => {
    if (f.password !== f.confirm) return setMismatch(true);
    setMismatch(false);
    await api.register({ fullName: f.fullName, email: f.email, phone: f.phone, password: f.password, role });
    router.push({ pathname: "/otp", params: { email: f.email, phone: f.phone } });
  });

  return (
    <Screen
      footer={
        <>
          <Button title={loading ? "Creating account..." : "Create account"} onPress={submit}
            disabled={loading || !f.fullName || !f.email || !f.password} />
          <TextButton title="I already have an account" onPress={() => router.push("/login")} />
        </>
      }
    >
      <ThemedText type="subtitle">Create account</ThemedText>
      <Tabs value={role} onChange={setRole} options={[{ value: "customer", label: "Customer" }, { value: "supplier", label: "Supplier" }]} />
      <Field label="Full name" value={f.fullName} onChangeText={set("fullName")} autoCapitalize="words" autoComplete="name" />
      <Field label="Email" value={f.email} onChangeText={set("email")} keyboardType="email-address" autoComplete="email" />
      <Field label="Phone number" value={f.phone} onChangeText={set("phone")} keyboardType="phone-pad" autoComplete="tel" />
      <Field label="Password" value={f.password} onChangeText={set("password")} secureTextEntry autoComplete="new-password" />
      <Field label="Confirm password" value={f.confirm} onChangeText={set("confirm")} secureTextEntry autoComplete="new-password" />
      <ErrorText>{mismatch ? "Passwords do not match." : error}</ErrorText>
    </Screen>
  );
}
