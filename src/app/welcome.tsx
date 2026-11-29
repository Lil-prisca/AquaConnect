import { useRouter } from "expo-router";
import { useState } from "react";

import { ThemedText } from "@/components/themed-text";
import { Button, Dots, Placeholder, Screen } from "@/components/ui/kit";

// 2. Welcome / introduction
const SLIDES = [
  { h: "Find verified water suppliers", d: "See who delivers to your address, with prices and ratings." },
  { h: "Order in a few taps", d: "Pick the water type and quantity, then deliver now or schedule ahead." },
  { h: "Track every delivery", d: "Follow your order from supplier to your door, then rate the service." },
];

export default function Welcome() {
  const router = useRouter();
  const [i, setI] = useState(0);
  const last = i === SLIDES.length - 1;
  return (
    <Screen footer={<Button title={last ? "Get started" : "Next"} onPress={() => (last ? router.push("/register") : setI(i + 1))} />}>
      <Placeholder label="Illustration" height={280} />
      <ThemedText type="subtitle">{SLIDES[i].h}</ThemedText>
      <ThemedText themeColor="textSecondary">{SLIDES[i].d}</ThemedText>
      <Dots count={SLIDES.length} active={i} />
    </Screen>
  );
}
