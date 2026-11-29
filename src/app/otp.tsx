import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { StyleSheet, TextInput, View } from "react-native";

import { ThemedText } from "@/components/themed-text";
import { Button, ErrorText, FIELD_HEIGHT, RADIUS, Screen, TextButton } from "@/components/ui/kit";
import { Spacing } from "@/constants/theme";
import { useSubmit } from "@/hooks/use-submit";
import { useTheme } from "@/hooks/use-theme";
import * as api from "@/lib/api";

// 4. OTP verification
export default function Otp() {
  const router = useRouter();
  const t = useTheme();
  const { email, phone } = useLocalSearchParams<{ email?: string; phone?: string }>();
  const [code, setCode] = useState<string[]>(Array(6).fill(""));
  const [secs, setSecs] = useState(60);
  const refs = useRef<(TextInput | null)[]>([]);

  useEffect(() => {
    if (secs <= 0) return;
    const id = setTimeout(() => setSecs(secs - 1), 1000);
    return () => clearTimeout(id);
  }, [secs]);

  const change = (i: number, v: string) => {
    if (!/^\d?$/.test(v)) return;
    const next = [...code];
    next[i] = v;
    setCode(next);
    if (v && i < 5) refs.current[i + 1]?.focus();
  };

  const [verify, loading, error] = useSubmit(async () => {
    await api.verifyOtp({ email, phone, otp: code.join("") });
    router.replace("/setup");
  });
  const [resend] = useSubmit(async () => {
    await api.resendOtp({ email, phone });
    setSecs(60);
  });

  return (
    <Screen footer={<Button title={loading ? "Verifying..." : "Verify"} onPress={verify} disabled={loading || code.some((d) => !d)} />}>
      <ThemedText type="subtitle">Verify your account</ThemedText>
      <ThemedText themeColor="textSecondary">Enter the 6-digit code we sent to {phone || email || "you"}.</ThemedText>
      <View style={styles.row}>
        {code.map((d, i) => (
          <TextInput
            key={i}
            ref={(el) => { refs.current[i] = el; }}
            value={d}
            keyboardType="number-pad"
            maxLength={1}
            accessibilityLabel={`Digit ${i + 1}`}
            onChangeText={(v) => change(i, v)}
            onKeyPress={({ nativeEvent }) => {
              if (nativeEvent.key === "Backspace" && !code[i] && i > 0) refs.current[i - 1]?.focus();
            }}
            style={[styles.box, { borderColor: t.backgroundSelected, color: t.text }]}
          />
        ))}
      </View>
      {secs > 0 ? (
        <ThemedText type="small" themeColor="textSecondary" style={styles.center}>
          Resend code in 0:{String(secs).padStart(2, "0")}
        </ThemedText>
      ) : (
        <TextButton title="Resend code" onPress={resend} />
      )}
      <ErrorText>{error}</ErrorText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", gap: Spacing.two, justifyContent: "space-between" },
  box: { flex: 1, height: FIELD_HEIGHT + 4, borderWidth: 1, borderRadius: RADIUS, textAlign: "center", fontSize: 18, fontWeight: "600" },
  center: { textAlign: "center" },
});
