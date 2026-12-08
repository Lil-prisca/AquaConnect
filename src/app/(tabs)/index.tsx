


import type { ComponentProps } from "react";
import {
  Image,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import type { ImageSourcePropType } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import type { Href } from "expo-router";

// Home tab: the main dashboard for AquaConnect.
// Needs: npx expo install expo-linear-gradient   (@expo/vector-icons ships with Expo)

const COLORS = {
  primary: "#1E5EFF",
  primaryDark: "#1546C4",
  brand: "#0A5C99", // Urgent Dispatch tile
  bg: "#F5F7FB",
  card: "#FFFFFF",
  text: "#0F172A",
  muted: "#64748B",
  border: "#E2E8F0",
  success: "#16A34A",
  successBg: "#DCFCE7",
  accent: "#E0EAFF",
  navy: "#0B1F4D",
};

type IconName = ComponentProps<typeof Ionicons>["name"];

/* ------------------------------ content ------------------------------ */
// Replace the hrefs with your real expo-router paths.

const USER = {
  firstName: "Ola",
  verified: true,
  balance: "₦24,500",
  location: "Lekki Phase 1, Lagos",
};

const ROUTES = {
  wallet: "/wallet",
  location: "/location",
  urgent: "/orders/supplier?mode=urgent",
  schedule: "/orders/supplier?mode=scheduled",
  autoRefill: "/auto-refill",
};

const ACTIONS: {
  id: string;
  icon: IconName;
  title: string;
  sub: string;
  href: string;
  tone: "brand" | "blue" | "green";
}[] = [
  { id: "urgent", icon: "flash", title: "Urgent Dispatch", sub: "Fastest, 20–45m", href: ROUTES.urgent, tone: "brand" },
  { id: "schedule", icon: "calendar-outline", title: "Schedule Order", sub: "Flexible slot", href: ROUTES.schedule, tone: "blue" },
  { id: "refill", icon: "repeat", title: "Auto-Refill", sub: "Save 10%", href: ROUTES.autoRefill, tone: "green" },
];

// Add photos with: image: require("@/assets/images/dispenser.jpg")
type Category = {
  id: string;
  title: string;
  detail: string;
  price: string;
  icon: IconName;
  image: ImageSourcePropType | null;
  href: string;
};

const CATEGORIES: Category[] = [
  { id: "dispenser", title: "20L Dispenser", detail: "Per refill", price: "From ₦1,200", icon: "water-outline", image: require("@/assets/images/categories/dispenser.png"), href: "/order?type=dispenser" },
  { id: "tanker", title: "Clean Tanker Haul", detail: "5,000L–10,000L", price: "₦18,000+", icon: "bus-outline", image: require("@/assets/images/categories/tanker.png"), href: "/order?type=tanker" },
  { id: "sachets", title: "Pure Water Sachets", detail: "20-bag bundle", price: "₦450/bag", icon: "cube-outline", image: require("@/assets/images/categories/sachet.png"), href: "/order?type=sachets" },
  { id: "bottled", title: "Bottled Packs", detail: "12× 75cl", price: "₦2,800", icon: "flask-outline", image: require("@/assets/images/categories/bottled.png"), href: "/order?type=bottled" },
];

const SERVICES: {
  id: string;
  icon: IconName;
  title: string;
  sub: string;
  href: string;
  tone: "blue" | "green";
}[] = [
  { id: "residential", icon: "home-outline", title: "Residential & Estates", sub: "Scheduled 20L & sachet deliveries", href: "/services/residential", tone: "blue" },
  { id: "corporate", icon: "business-outline", title: "Corporate & Offices", sub: "Bulk dispenser & bottled water plans", href: "/services/corporate", tone: "blue" },
  { id: "construction", icon: "construct-outline", title: "Construction & Sites", sub: "High-capacity 10,000L potable tanker pumping", href: "/services/construction", tone: "green" },
];

const PAD = 20;
const GAP = 12;

/* ------------------------------ screen ------------------------------ */

export default function HomeScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const go = (href: string) => router.push(href as Href);

  const cardWidth = (width - PAD * 2 - GAP) / 2;

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Top bar */}
        <View style={styles.topBar}>
          <View style={styles.brand}>
            <Ionicons name="water" size={22} color={COLORS.primary} />
            <Text style={styles.brandText}>Aquaconnect</Text>
          </View>

          <Pressable
            onPress={() => go(ROUTES.wallet)}
            accessibilityRole="button"
            accessibilityLabel={`Wallet balance ${USER.balance}`}
            style={({ pressed }) => [styles.walletPill, pressed && styles.pressed]}
          >
            <Ionicons name="wallet-outline" size={17} color={COLORS.primary} />
            <Text style={styles.walletText}>{USER.balance}</Text>
          </Pressable>
        </View>

        {/* Greeting */}
        <View style={styles.greetingRow}>
          <Text style={styles.greeting}>Welcome, {USER.firstName}</Text>
          {USER.verified && (
            <View style={styles.verified}>
              <Ionicons name="checkmark-circle" size={14} color={COLORS.success} />
              <Text style={styles.verifiedText}>Verified Safe</Text>
            </View>
          )}
        </View>

        {/* Delivery location */}
        <Pressable
          onPress={() => go(ROUTES.location)}
          accessibilityRole="button"
          accessibilityLabel={`Deliver to ${USER.location}. Change location`}
          style={({ pressed }) => [styles.location, pressed && styles.pressed]}
        >
          <View style={styles.pin}>
            <Ionicons name="location" size={18} color={COLORS.primary} />
          </View>
          <View style={styles.flex}>
            <Text style={styles.locationLabel}>Deliver to</Text>
            <Text style={styles.locationValue} numberOfLines={1}>
              {USER.location}
            </Text>
          </View>
          <Ionicons name="chevron-down" size={20} color={COLORS.muted} />
        </Pressable>

        {/* Hero */}
        <LinearGradient
          colors={[COLORS.primaryDark, COLORS.primary, "#4D86FF"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.hero}
        >
          <View style={[styles.wave, styles.waveA]} />
          <View style={[styles.wave, styles.waveB]} />

          <View style={styles.heroTag}>
            <Ionicons name="water" size={13} color="#FFFFFF" />
            <Text style={styles.heroTagText}>Pure Cold-Chain • NAFDAC Certified</Text>
          </View>

          <Text style={styles.heroTitle}>Clean, Lab-Tested Water Delivered in Minutes</Text>
          <Text style={styles.heroSub}>
            From 20L dispenser refills to 10,000L commercial tankers across Lagos.
          </Text>

          <Pressable
            onPress={() => go(ROUTES.urgent)}
            accessibilityRole="button"
            accessibilityLabel="Order urgent water"
            style={({ pressed }) => [styles.heroBtn, pressed && styles.heroBtnPressed]}
          >
            <Text style={styles.heroBtnText}>Order Urgent Water</Text>
            <Ionicons name="arrow-forward" size={18} color={COLORS.primaryDark} />
          </Pressable>
        </LinearGradient>

        {/* Quick actions */}
        <View style={styles.actions}>
          {ACTIONS.map((a) => {
            const filled = a.tone === "brand";
            return (
              <Pressable
                key={a.id}
                onPress={() => go(a.href)}
                accessibilityRole="button"
                accessibilityLabel={`${a.title}. ${a.sub}`}
                style={({ pressed }) => [
                  styles.action,
                  filled && styles.actionFilled,
                  pressed && styles.pressedScale,
                ]}
              >
                <View
                  style={[
                    styles.actionIcon,
                    a.tone === "brand" && { backgroundColor: "rgba(255,255,255,0.18)" },
                    a.tone === "blue" && { backgroundColor: COLORS.accent },
                    a.tone === "green" && { backgroundColor: COLORS.successBg },
                  ]}
                >
                  <Ionicons
                    name={a.icon}
                    size={19}
                    color={
                      a.tone === "brand" ? "#FFFFFF" : a.tone === "green" ? COLORS.success : COLORS.primary
                    }
                  />
                </View>
                <View>
                  <Text style={[styles.actionTitle, filled && styles.onDark]}>{a.title}</Text>
                  <Text
                    style={[
                      styles.actionSub,
                      filled && styles.onDarkMuted,
                      a.tone === "green" && styles.actionSubGreen,
                    ]}
                  >
                    {a.sub}
                  </Text>
                </View>
              </Pressable>
            );
          })}
        </View>

        {/* Quick-Service Categories */}
        <Text style={styles.sectionTitle}>Quick-Service Categories</Text>
        <View style={styles.grid}>
          {CATEGORIES.map((c) => (
            <Pressable
              key={c.id}
              onPress={() => go(c.href)}
              accessibilityRole="button"
              accessibilityLabel={`${c.title}, ${c.detail}, ${c.price}`}
              style={({ pressed }) => [styles.catCard, { width: cardWidth }, pressed && styles.pressedScale]}
            >
              <View style={[styles.catImage, { height: cardWidth * 0.62 }]}>
                {c.image ? (
                  <Image source={c.image} style={styles.catPhoto} resizeMode="cover" />
                ) : (
                  <Ionicons name={c.icon} size={38} color={COLORS.primary} />
                )}
              </View>
              <Text style={styles.catTitle} numberOfLines={1}>
                {c.title}
              </Text>
              <Text style={styles.catDetail} numberOfLines={1}>
                {c.detail}
              </Text>
              <Text style={styles.catPrice}>{c.price}</Text>
            </Pressable>
          ))}
        </View>

        {/* Our Services */}
        <Text style={styles.sectionTitle}>Our Services</Text>
        <View style={styles.services}>
          {SERVICES.map((s, i) => (
            <Pressable
              key={s.id}
              onPress={() => go(s.href)}
              accessibilityRole="button"
              accessibilityLabel={`${s.title}. ${s.sub}`}
              android_ripple={{ color: "#E8EEFC" }}
              style={({ pressed }) => [
                styles.serviceRow,
                i < SERVICES.length - 1 && styles.serviceDivider,
                pressed && Platform.OS === "ios" && styles.serviceRowPressed,
              ]}
            >
              <View
                style={[
                  styles.serviceIcon,
                  { backgroundColor: s.tone === "green" ? COLORS.successBg : COLORS.accent },
                ]}
              >
                <Ionicons
                  name={s.icon}
                  size={22}
                  color={s.tone === "green" ? COLORS.success : COLORS.primary}
                />
              </View>
              <View style={styles.flex}>
                <Text style={styles.serviceTitle}>{s.title}</Text>
                <Text style={styles.serviceSub}>{s.sub}</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#94A3B8" />
            </Pressable>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const cardShadow = Platform.select({
  ios: {
    shadowColor: COLORS.navy,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.07,
    shadowRadius: 14,
  },
  android: { elevation: 2 },
});

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLORS.bg,
    paddingTop: Platform.OS === "android" ? StatusBar.currentHeight ?? 0 : 0,
  },
  flex: { flex: 1 },
  content: { paddingHorizontal: PAD, paddingTop: 12, paddingBottom: 32 },
  pressed: { opacity: 0.7 },
  pressedScale: { transform: [{ scale: 0.98 }] },

  // Top bar
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  brand: { flexDirection: "row", alignItems: "center", gap: 6 },
  brandText: { fontSize: 20, fontWeight: "800", letterSpacing: -0.4, color: COLORS.navy },
  walletPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    minHeight: 40,
    paddingHorizontal: 14,
    borderRadius: 999,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  walletText: { fontSize: 14, fontWeight: "700", color: COLORS.primary, fontVariant: ["tabular-nums"] },

  // Greeting
  greetingRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 10,
    marginTop: 22,
  },
  greeting: { fontSize: 26, fontWeight: "800", letterSpacing: -0.5, color: COLORS.text },
  verified: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: COLORS.successBg,
  },
  verifiedText: { fontSize: 12, fontWeight: "700", color: "#166534" },

  // Location
  location: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginTop: 16,
    padding: 12,
    borderRadius: 16,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  pin: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: COLORS.accent,
    alignItems: "center",
    justifyContent: "center",
  },
  locationLabel: { fontSize: 12, color: COLORS.muted },
  locationValue: { fontSize: 15, fontWeight: "700", color: COLORS.text, marginTop: 1 },

  // Hero
  hero: {
    marginTop: 20,
    borderRadius: 24,
    padding: 22,
    overflow: "hidden",
  },
  wave: { position: "absolute", borderRadius: 999, backgroundColor: "rgba(255,255,255,0.08)" },
  waveA: { width: 300, height: 300, right: -110, bottom: -150 },
  waveB: { width: 210, height: 210, right: -40, bottom: -130, backgroundColor: "rgba(255,255,255,0.07)" },
  heroTag: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: "rgba(255,255,255,0.18)",
  },
  heroTagText: { fontSize: 12, fontWeight: "600", color: "#FFFFFF" },
  heroTitle: {
    fontSize: 27,
    fontWeight: "800",
    lineHeight: 33,
    letterSpacing: -0.5,
    color: "#FFFFFF",
    marginTop: 16,
  },
  heroSub: {
    fontSize: 14.5,
    lineHeight: 21,
    color: "rgba(255,255,255,0.86)",
    marginTop: 10,
    maxWidth: 300,
  },
  heroBtn: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 8,
    minHeight: 50,
    paddingHorizontal: 22,
    marginTop: 20,
    borderRadius: 999,
    backgroundColor: "#FFFFFF",
  },
  heroBtnPressed: { backgroundColor: "#EEF3FF", transform: [{ scale: 0.98 }] },
  heroBtnText: { fontSize: 15, fontWeight: "700", color: COLORS.primaryDark },

  // Quick actions: equal height, text always on the bottom edge
  actions: { flexDirection: "row", gap: 10, marginTop: 16 },
  action: {
    flex: 1,
    minHeight: 116,
    justifyContent: "space-between",
    padding: 12,
    borderRadius: 18,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  actionFilled: { backgroundColor: COLORS.brand, borderColor: COLORS.brand },
  actionIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  actionTitle: { fontSize: 13.5, fontWeight: "700", color: COLORS.text, lineHeight: 17 },
  actionSub: { fontSize: 12, color: COLORS.muted, marginTop: 2 },
  actionSubGreen: { color: COLORS.success, fontWeight: "700" },
  onDark: { color: "#FFFFFF" },
  onDarkMuted: { color: "rgba(255,255,255,0.8)" },

  // Sections
  sectionTitle: {
    fontSize: 20,
    fontWeight: "800",
    letterSpacing: -0.3,
    color: COLORS.text,
    marginTop: 30,
    marginBottom: 14,
  },

  // Categories
  grid: { flexDirection: "row", flexWrap: "wrap", gap: GAP },
  catCard: {
    padding: 10,
    borderRadius: 20,
    backgroundColor: COLORS.card,
    ...cardShadow,
  },
  catImage: {
    borderRadius: 14,
    backgroundColor: COLORS.accent,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    marginBottom: 10,
  },
  catPhoto: { width: "100%", height: "100%" },
  catTitle: { fontSize: 15, fontWeight: "700", color: COLORS.text },
  catDetail: { fontSize: 12.5, color: COLORS.muted, marginTop: 2 },
  catPrice: { fontSize: 14, fontWeight: "700", color: COLORS.primary, marginTop: 4, marginBottom: 2 },

  // Services: one grouped list
  services: {
    borderRadius: 22,
    backgroundColor: COLORS.card,
    overflow: "hidden",
    ...cardShadow,
  },
  serviceRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    minHeight: 80,
    paddingVertical: 14,
    paddingHorizontal: 16,
    backgroundColor: COLORS.card,
  },
  serviceDivider: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: COLORS.border,
  },
  serviceRowPressed: { backgroundColor: "#F3F6FD" },
  serviceIcon: {
    width: 46,
    height: 46,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
  },
  serviceTitle: { fontSize: 15.5, fontWeight: "700", color: COLORS.text },
  serviceSub: { fontSize: 13, lineHeight: 18, color: COLORS.muted, marginTop: 2 },
});