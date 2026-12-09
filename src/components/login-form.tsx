import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { useState } from "react";
import { StyleSheet, View } from "react-native";

import { ThemedText } from "@/components/themed-text";
import { BrandHeader, Button, ErrorText, Field, Screen, SocialButtons, SwitchLine, TextButton, Title } from "@/components/ui/kit";
import { Spacing } from "@/constants/theme";
import { useSubmit } from "@/hooks/use-submit";
import { useTheme } from "@/hooks/use-theme";
import * as api from "@/lib/api";

// Shared by login.tsx (plain) and setup.tsx (with the welcome banner). Both are in the Figma.
export function LoginForm({ banner }: { banner?: boolean }) {
  const router = useRouter();
  const t = useTheme();
  const [f, setF] = useState({ email: "", password: "" });

  const [submit, loading, error] = useSubmit(async () => {
    await api.login(f); // Supabase sign in (session is saved on the phone automatically)
    router.replace("/(tabs)"); // hands over to the Home tab
  });

  return (
    <Screen
      footer={
        <>
          <SwitchLine text="Don't have an account?" action="Sign up" onPress={() => router.push("/register")} />
          {/* TODO(API): Google / Apple sign-in */}
          <SocialButtons />
        </>
      }
    >
      <BrandHeader />
      {banner ? (
        <View style={[styles.banner, { backgroundColor: t.tint }]}>
          <Image source={require("../../assets/images/aqua/banner.png")} style={styles.bannerImg} contentFit="cover" />
          <ThemedText style={styles.bannerText}>Get clean &amp; affordable water to your doorstep with ease</ThemedText>
        </View>
      ) : null}
      <Title sub={banner ? "log into your account and see clean water at affordable price.." : "log into your account"}>Log-in</Title>
      <Field placeholder="Email" value={f.email} onChangeText={(v) => setF({ ...f, email: v })} keyboardType="email-address" autoComplete="email" />
      <Field placeholder="Password" secure value={f.password} onChangeText={(v) => setF({ ...f, password: v })} autoComplete="current-password" />
      {/* TODO(API): forgot password flow (api.forgotPassword) + its screen */}
      <TextButton title="Forgot password?" align="flex-end" onPress={() => {}} />
      <ErrorText>{error}</ErrorText>
      <Button title={loading ? "Logging in..." : "Log-in"} onPress={submit} disabled={loading || !f.email || !f.password} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  banner: { flexDirection: "row", alignItems: "center", gap: Spacing.three, padding: Spacing.three, borderRadius: 16 },
  bannerImg: { width: 56, height: 56, borderRadius: 12 },
  bannerText: { flex: 1, fontSize: 18, lineHeight: 24, fontWeight: "600" },
});
