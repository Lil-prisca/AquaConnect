import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { useState } from "react";
import { StyleSheet, View } from "react-native";

import { ThemedText } from "@/components/themed-text";
import { Button, Dots, Screen } from "@/components/ui/kit";
import { Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";

// 2. Welcome / introduction (3 slides with Next and Skip)
const SLIDES = [
  { h: "Compare water suppliers", d: "Scroll through different verified suppliers and pick the one with the price that best fits you.", img: require("../../assets/images/aqua/slide1.png") },
  { h: "Book water Delivery", d: "Schedule your water delivery to a time that works for you.", img: require("../../assets/images/aqua/slide2.png") },
  { h: "Track your Delivery", d: "Know where your water is and when it will arrive.", img: require("../../assets/images/aqua/slide3.png") },
];

export default function Welcome() {
  const router = useRouter();
  const t = useTheme();
  const [i, setI] = useState(0);
  const last = i === SLIDES.length - 1;
  const finish = () => router.replace("/setup"); // goes to the banner login screen

  return (
    <Screen
      footer={
        <>
          <Button title="Next" onPress={() => (last ? finish() : setI(i + 1))} />
          <Button title="Skip" variant="outline" onPress={finish} />
        </>
      }
    >
      <View style={[styles.card, { backgroundColor: "#EDF5FE" }]}>
        <ThemedText style={[styles.h, { color: "#131B2E" }]}>{SLIDES[i].h}</ThemedText>
        <ThemedText type="small" style={{ color: t.textSecondary }}>{SLIDES[i].d}</ThemedText>
        <Image source={SLIDES[i].img} style={styles.img} contentFit="cover" />
        <View style={styles.dots}><Dots count={SLIDES.length} active={i} /></View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { flex: 1, borderRadius: 28, overflow: "hidden", padding: Spacing.four, gap: Spacing.three, minHeight: 520 },
  h: { fontSize: 34, lineHeight: 38, fontWeight: "800" },
  img: { position: "absolute", left: 0, right: 0, bottom: 0, height: 360 },
  dots: { position: "absolute", left: 0, right: 0, bottom: Spacing.three },
});
