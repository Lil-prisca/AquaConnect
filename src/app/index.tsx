import { useRouter } from "expo-router";
import { useEffect } from "react";

import { Placeholder, Screen } from "@/components/ui/kit";
import { ThemedText } from "@/components/themed-text";

// 1. Splash
export default function SplashScreenPage() {
  const router = useRouter();
  useEffect(() => {
    const t = setTimeout(() => router.replace("/welcome"), 2000);
    return () => clearTimeout(t);
  }, [router]);

  return (
    <Screen center>
      <Placeholder label="Logo" height={72} />
      <ThemedText type="subtitle">AquaConnect</ThemedText>
      <ThemedText themeColor="textSecondary">Water, delivered by suppliers you can trust</ThemedText>
    </Screen>
  );
}
