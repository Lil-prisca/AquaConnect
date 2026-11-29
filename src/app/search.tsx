import { useRouter } from "expo-router";
import { useState } from "react";

import { ThemedText } from "@/components/themed-text";
import { Button, Dropdown, ErrorText, Field, Placeholder, Screen } from "@/components/ui/kit";
import { useSubmit } from "@/hooks/use-submit";
import * as api from "@/lib/api";
import { session } from "@/lib/session";

// 6. Search / browse
const WATER_TYPES = ["Tanker water", "Treated tanker water", "Borehole tanker water", "25-litre jerrycan", "Bottled water", "Sachet water"];

export default function Search() {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [location, setLocation] = useState("");
  const [type, setType] = useState(WATER_TYPES[0]);

  const [find, loading, error] = useSubmit(async () => {
    const data = await api.getSuppliers({ location, available: "true", q, waterType: type });
    session.suppliers = data.suppliers;
    session.waterType = type;
    router.push("/address");
  });

  return (
    <Screen footer={<Button title={loading ? "Searching..." : "Find suppliers"} onPress={find} disabled={loading} />}>
      <ThemedText type="subtitle">Find water</ThemedText>
      <Field label="Search suppliers" value={q} onChangeText={setQ} returnKeyType="search" />
      <Placeholder label="Map" height={240} />
      <Field label="Delivery location" value={location} onChangeText={setLocation} autoCapitalize="words" />
      <Dropdown label="Water type" value={type} options={WATER_TYPES} onChange={setType} />
      <ErrorText>{error}</ErrorText>
    </Screen>
  );
}
