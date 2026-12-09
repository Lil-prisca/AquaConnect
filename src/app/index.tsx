import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { useEffect, useRef } from "react";
import { Animated, StyleSheet } from "react-native";

import { Screen } from "@/components/ui/kit";
import { ThemedText } from "@/components/themed-text";
import { Spacing } from "@/constants/theme";
import * as api from "@/lib/api";

// 1. Splash: logo fades and scales in, then goes to the welcome slides (or straight to Home if already signed in)
export default function SplashScreenPage() {
  const router = useRouter();
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(anim, { toValue: 1, duration: 900, useNativeDriver: true }).start();
    const t = setTimeout(async () => router.replace((await api.hasSession()) ? "/(tabs)" : "/welcome"), 2600);
    return () => clearTimeout(t);
  }, [anim, router]);

  return (
    <Screen center>
      <Animated.View style={[styles.logoWrap, { opacity: anim, transform: [{ scale: anim.interpolate({ inputRange: [0, 1], outputRange: [0.85, 1] }) }] }]}>
        <Image source={require("../../assets/images/aqua/logo.png")} style={styles.logo} contentFit="contain" accessibilityLabel="AquaConnect" />
        <ThemedText type="small" themeColor="textSecondary" style={styles.tagline}>
          Ultra-pure hydration logistics for homes, offices, and commercial reserves.
        </ThemedText>
      </Animated.View>
      <ThemedText type="small" themeColor="textSecondary" style={styles.bottom}>
        A space where your water needs meet quality.....
      </ThemedText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  logoWrap: { alignItems: "center", gap: Spacing.three },
  logo: { width: 190, height: 230 },
  tagline: { textAlign: "center", maxWidth: 260 },
  bottom: { position: "absolute", bottom: Spacing.four, textAlign: "center", fontSize: 12 },
});
