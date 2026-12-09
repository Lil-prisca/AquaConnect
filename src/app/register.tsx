import { useRouter } from "expo-router";
import { useState } from "react";

import { BrandHeader, Button, ErrorText, Field, Screen, SocialButtons, SwitchLine, Title } from "@/components/ui/kit";
import { useSubmit } from "@/hooks/use-submit";
import * as api from "@/lib/api";

// 3. Create account
export default function Register() {
  const router = useRouter();
  const [f, setF] = useState({ email: "", phone: "", password: "", confirm: "" });
  const [mismatch, setMismatch] = useState(false);
  const set = (k: keyof typeof f) => (v: string) => setF({ ...f, [k]: v });

  const [submit, loading, error] = useSubmit(async () => {
    if (f.password !== f.confirm) return setMismatch(true);
    setMismatch(false);
    // Supabase sign up. The design has no name field, so the email prefix is saved as the name for now.
    const data: any = await api.register({ fullName: f.email.split("@")[0], email: f.email, phone: `+234${f.phone}`, password: f.password, role: "customer" });
    // If "Confirm email" is OFF in Supabase, the user is already signed in, so skip the code screen
    if (data?.session) return router.replace("/search");
    router.push({ pathname: "/otp", params: { email: f.email, phone: `+234${f.phone}` } });
  });

  return (
    <Screen
      footer={
        <>
          <SocialButtons />
          <SwitchLine text="Already have an account?" action="Log in" onPress={() => router.push("/login")} />
        </>
      }
    >
      <BrandHeader />
      <Title sub="Join in and let's solve your water problem with just one click.">Create Account</Title>
      <Field label="Email" icon="mail-outline" placeholder="you@example.com" value={f.email} onChangeText={set("email")} keyboardType="email-address" autoComplete="email" />
      <Field label="Phone" prefix="+234" placeholder="80******78" value={f.phone} onChangeText={set("phone")} keyboardType="phone-pad" autoComplete="tel" />
      <Field label="Password" icon="lock-closed-outline" secure placeholder="Create a strong password" value={f.password} onChangeText={set("password")} autoComplete="new-password" />
      <Field label="Confirm password" icon="lock-closed-outline" secure placeholder="Re-enter your password" value={f.confirm} onChangeText={set("confirm")} autoComplete="new-password" />
      <ErrorText>{mismatch ? "Passwords do not match." : error}</ErrorText>
      <Button title={loading ? "Creating account..." : "Create Account"} onPress={submit} disabled={loading || !f.email || !f.phone || !f.password} />
    </Screen>
  );
}
