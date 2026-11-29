import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";

import { ThemedText } from "@/components/themed-text";
import { Button, ErrorText, Field, Placeholder, Screen, TextButton } from "@/components/ui/kit";
import { useSubmit } from "@/hooks/use-submit";
import * as api from "@/lib/api";

// 8. Additional welcome / registration (delivery details). Also reused for "Add a new address".
export default function Setup() {
  const router = useRouter();
  const { from } = useLocalSearchParams<{ from?: string }>();
  const [f, setF] = useState({ address: "", directions: "" });
  const done = () => (from === "address" ? router.back() : router.replace("/login"));
  const [save, loading, error] = useSubmit(async () => {
    await api.saveAddress(f);
    done();
  });

  return (
    <Screen
      footer={
        <>
          <Button title={loading ? "Saving..." : "Save and continue"} onPress={save} disabled={loading || !f.address} />
          <TextButton title="Skip for now" onPress={done} />
        </>
      }
    >
      <Placeholder label="Illustration" height={220} />
      <ThemedText type="subtitle">Where should we deliver?</ThemedText>
      <Field label="Delivery address" value={f.address} onChangeText={(v) => setF({ ...f, address: v })} autoComplete="street-address" />
      <Field label="Directions or landmark" value={f.directions} onChangeText={(v) => setF({ ...f, directions: v })} autoCapitalize="sentences" />
      <ErrorText>{error}</ErrorText>
    </Screen>
  );
}
