import {
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

// Home tab: the main dashboard/landing page for AquaConnect.

const COLORS = {
  primary: "#1E5EFF",
  primaryDark: "#1546C4",
  bg: "#F5F7FB",
  card: "#FFFFFF",
  text: "#0F172A",
  muted: "#64748B",
  border: "#E2E8F0",
  success: "#16A34A",
  successBg: "#DCFCE7",
  accent: "#E0EAFF",
};

type Quick = { id: string; title: string; subtitle: string; icon: string };

const QUICK_STATS = [
  { id: "urgent", icon: "⚡", title: "Urgent Dispatch", sub: "~30 mins" },
  { id: "schedule", icon: "🗓️", title: "Schedule Order", sub: "Pick a time" },
  { id: "refill", icon: "💧", title: "Avg. Refill", sub: "₦ 1,500" },
];

const CATEGORIES: Quick[] = [
  {
    id: "dispenser",
    title: "20L Dispenser",
    subtitle: "From ₦1,500",
    icon: "🚰",
  },
  {
    id: "tanker",
    title: "Clean Tanker Meal",
    subtitle: "₦40,000+",
    icon: "🚚",
  },
  {
    id: "nurture",
    title: "Pure Water Nurture",
    subtitle: "Sachet packs",
    icon: "💦",
  },
  { id: "bottled", title: "Bottled Packs", subtitle: "Bulk deals", icon: "🧴" },
];

const SERVICES = [
  {
    id: "residential",
    icon: "🏠",
    title: "Residential & Estates",
    sub: "Homes, estates and apartments",
  },
  {
    id: "corporate",
    icon: "🏢",
    title: "Companies & Offices",
    sub: "Recurring supply for workplaces",
  },
  {
    id: "construction",
    icon: "🏗️",
    title: "Construction & Sites",
    sub: "Bulk tanker delivery to sites",
  },
];

export default function HomeScreen() {
  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.headerRow}>
          <View style={styles.headerLeft}>
            <Text style={styles.welcome}>WELCOME Ola</Text>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>Verified Level</Text>
            </View>
          </View>
          <View style={styles.wallet}>
            <Text style={styles.walletText}>₦24,500</Text>
          </View>
        </View>

        {/* Delivery location */}
        <Pressable style={styles.location}>
          <Text style={styles.locationLabel}>DELIVERING TO</Text>
          <Text style={styles.locationValue}>Lekki Phase 1, Lagos ▾</Text>
        </Pressable>

        {/* Hero */}
        <View style={styles.hero}>
          <Text style={styles.heroTag}>FAST • TRUSTED SUPPLY</Text>
          <Text style={styles.heroTitle}>
            Clean, Lab-Tested Water Delivered in Minutes
          </Text>
          <Text style={styles.heroSub}>
            We dispatch within 30 minutes. Licensed and certified water at your
            doorstep.
          </Text>
          <Pressable
            style={({ pressed }) => [
              styles.heroBtn,
              pressed && { opacity: 0.85 },
            ]}
          >
            <Text style={styles.heroBtnText}>Order Urgent Water</Text>
          </Pressable>
        </View>

        {/* Quick stats */}
        <View style={styles.statsRow}>
          {QUICK_STATS.map((s) => (
            <Pressable key={s.id} style={styles.statCard}>
              <Text style={styles.statIcon}>{s.icon}</Text>
              <Text style={styles.statTitle}>{s.title}</Text>
              <Text style={styles.statSub}>{s.sub}</Text>
            </Pressable>
          ))}
        </View>

        {/* Quick-Service Categories */}
        <Text style={styles.sectionTitle}>Quick-Service Categories</Text>
        <View style={styles.grid}>
          {CATEGORIES.map((c) => (
            <Pressable key={c.id} style={styles.catCard}>
              <View style={styles.catImage}>
                <Text style={styles.catIcon}>{c.icon}</Text>
              </View>
              <Text style={styles.catTitle} numberOfLines={1}>
                {c.title}
              </Text>
              <Text style={styles.catSub}>{c.subtitle}</Text>
            </Pressable>
          ))}
        </View>

        {/* Our Services */}
        <Text style={styles.sectionTitle}>Our Services</Text>
        {SERVICES.map((s) => (
          <Pressable key={s.id} style={styles.serviceRow}>
            <View style={styles.serviceIcon}>
              <Text style={styles.serviceIconText}>{s.icon}</Text>
            </View>
            <View style={styles.serviceBody}>
              <Text style={styles.serviceTitle}>{s.title}</Text>
              <Text style={styles.serviceSub}>{s.sub}</Text>
            </View>
            <Text style={styles.chevron}>›</Text>
          </Pressable>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  content: { padding: 16, paddingBottom: 32 },

  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  headerLeft: { flexDirection: "row", alignItems: "center", gap: 8 },
  welcome: { fontSize: 15, fontWeight: "700", color: COLORS.text },
  badge: {
    backgroundColor: COLORS.successBg,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  badgeText: { fontSize: 10, fontWeight: "600", color: COLORS.success },
  wallet: {
    backgroundColor: COLORS.accent,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  walletText: { fontSize: 12, fontWeight: "700", color: COLORS.primary },

  location: {
    backgroundColor: COLORS.card,
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 14,
  },
  locationLabel: { fontSize: 10, color: COLORS.muted, letterSpacing: 0.6 },
  locationValue: {
    fontSize: 14,
    fontWeight: "600",
    color: COLORS.text,
    marginTop: 2,
  },

  hero: {
    backgroundColor: COLORS.primary,
    borderRadius: 18,
    padding: 18,
    marginBottom: 14,
  },
  heroTag: {
    fontSize: 10,
    fontWeight: "700",
    color: "#BFD3FF",
    letterSpacing: 0.8,
    marginBottom: 8,
  },
  heroTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: "#FFFFFF",
    lineHeight: 28,
  },
  heroSub: {
    fontSize: 12,
    color: "#DCE7FF",
    marginTop: 8,
    lineHeight: 17,
  },
  heroBtn: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: "center",
    marginTop: 16,
  },
  heroBtnText: { color: COLORS.primaryDark, fontWeight: "700", fontSize: 14 },

  statsRow: { flexDirection: "row", gap: 8, marginBottom: 20 },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.card,
    borderRadius: 12,
    padding: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  statIcon: { fontSize: 18, marginBottom: 4 },
  statTitle: { fontSize: 11, fontWeight: "700", color: COLORS.text },
  statSub: { fontSize: 10, color: COLORS.muted, marginTop: 2 },

  sectionTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: COLORS.text,
    marginBottom: 10,
  },

  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 20,
  },
  catCard: {
    width: "48%",
    backgroundColor: COLORS.card,
    borderRadius: 14,
    padding: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  catImage: {
    height: 80,
    borderRadius: 10,
    backgroundColor: COLORS.accent,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  catIcon: { fontSize: 34 },
  catTitle: { fontSize: 13, fontWeight: "700", color: COLORS.text },
  catSub: { fontSize: 11, color: COLORS.muted, marginTop: 2 },

  serviceRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.card,
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 10,
  },
  serviceIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: COLORS.accent,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  serviceIconText: { fontSize: 20 },
  serviceBody: { flex: 1 },
  serviceTitle: { fontSize: 14, fontWeight: "700", color: COLORS.text },
  serviceSub: { fontSize: 11, color: COLORS.muted, marginTop: 2 },
  chevron: { fontSize: 22, color: COLORS.muted },
});
