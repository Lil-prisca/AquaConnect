import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { StyleSheet, TextInput, View } from "react-native";

import { ThemedText } from "@/components/themed-text";
import { BrandHeader, Button, ErrorText, FIELD_HEIGHT, RADIUS, Screen, TextButton, Title } from "@/components/ui/kit";
import { Spacing } from "@/constants/theme";
import { useSubmit } from "@/hooks/use-submit";
import { useTheme } from "@/hooks/use-theme";
import * as api from "@/lib/api";

// 4. Verify your account (OTP)
const mask = (e?: string) => (e && e.includes("@") ? `${e.slice(0, 2)}***${e.slice(e.indexOf("@"))}` : "your email");

export default function Otp() {
  const router = useRouter();
  const t = useTheme();
  const { email, phone } = useLocalSearchParams<{ email?: string; phone?: string }>();
  const [code, setCode] = useState<string[]>(Array(6).fill(""));
  const [secs, setSecs] = useState(30);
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
    await api.verifyOtp({ email, phone, otp: code.join("") }); // Supabase: confirms the emailed code
    router.replace("/search"); // next: Address Manager
  });
  const [resend] = useSubmit(async () => {
    await api.resendOtp({ email, phone }); // Supabase: sends a new code
    setSecs(30);
  });

  return (
    <Screen>
      <BrandHeader />
      <Title>Verify Your Account</Title>
      <ThemedText type="small" themeColor="textSecondary">Enter the 6-digit code sent to {mask(email)}</ThemedText>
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
            style={[styles.box, { backgroundColor: t.backgroundSelected, color: t.text }]}
          />
        ))}
      </View>
      <View style={styles.resendRow}>
        <ThemedText type="small" themeColor="textSecondary">
          Resend code in <ThemedText type="smallBold" style={{ color: t.primary }}>00:{String(secs).padStart(2, "0")}</ThemedText>
        </ThemedText>
        {secs === 0 ? <TextButton title="Resend" onPress={resend} /> : <ThemedText type="small" style={{ color: t.tintBlue }}>Resend</ThemedText>}
      </View>
      <ErrorText>{error}</ErrorText>
      <Button title={loading ? "Verifying..." : "Verify"} onPress={verify} disabled={loading || code.some((x) => !x)} />
      <View style={styles.back}><Button title="Back" onPress={() => router.back()} /></View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", gap: Spacing.two, justifyContent: "space-between" },
  box: { flex: 1, height: FIELD_HEIGHT + 8, borderRadius: RADIUS, textAlign: "center", fontSize: 18, fontWeight: "700" },
  resendRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  back: { width: 90, marginTop: Spacing.five },
});
