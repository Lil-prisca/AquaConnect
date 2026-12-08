import { useRouter } from "expo-router";
import { useState } from "react";

import { ThemedText } from "@/components/themed-text";
import {
  Button,
  ErrorText,
  Field,
  Screen,
  TextButton,
} from "@/components/ui/kit";
import { useSubmit } from "@/hooks/use-submit";
import * as api from "@/lib/api";

// 5. Login
export default function Login() {
  const router = useRouter();
  const [f, setF] = useState({ email: "", password: "" });
  const [submit, loading, error] = useSubmit(async () => {
  //   await api.login(f);
    router.replace("/(tabs)/");
  });
  // const [submit, loading, error]=  useeSubmit(router.replace("/search");)

  return (
    <Screen
      footer={
        <>
          <Button
            title={loading ? "Logging in..." : "Log in"}
            onPress={submit}
            disabled={loading || !f.email || !f.password}
          />
          <TextButton
            title="Create an account"
            onPress={() => router.push("/register")}
          />
        </>
      }
    >
      <ThemedText type="subtitle">Welcome back</ThemedText>
      <Field
        label="Email"
        value={f.email}
        onChangeText={(v) => setF({ ...f, email: v })}
        keyboardType="email-address"
        autoComplete="email"
      />
      <Field
        label="Password"
        value={f.password}
        onChangeText={(v) => setF({ ...f, password: v })}
        secureTextEntry
        autoComplete="current-password"
      />
      <ErrorText>{error}</ErrorText>
    </Screen>
  );
}
