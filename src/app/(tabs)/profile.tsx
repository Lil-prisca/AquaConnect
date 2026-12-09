import type { ComponentProps } from "react";
import {
  Alert,
  Image,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import type { Href } from "expo-router";

// Profile tab. Same palette as HomeScreen.

const COLORS = {
  primary: "#1E5EFF",
  primaryDark: "#1546C4",
  bg: "#F5F7FB",
  card: "#FFFFFF",
  text: "#0F172A",
  muted: "#64748B",
  border: "#E2E8F0",
  accent: "#E0EAFF",
  navy: "#0B1F4D",
  danger: "#B42318",
  dangerBorder: "#F5C2BD",
};

// Where logging out sends the user. Change this to your real login screen,
// for example "/(auth)/login".
const LOGIN_ROUTE = "/login";

type IconName = ComponentProps<typeof Ionicons>["name"];
export type MenuKey = "password" | "settings" | "cards" | "favourites";

const MENU: { key: MenuKey; label: string; sub: string; icon: IconName }[] = [
  { key: "password", label: "Password Manager", sub: "Update your password", icon: "key-outline" },
  { key: "settings", label: "Settings", sub: "Notifications and preferences", icon: "settings-outline" },
  { key: "cards", label: "Saved Cards", sub: "Manage your payment cards", icon: "card-outline" },
  { key: "favourites", label: "Favourites", sub: "Your saved places and services", icon: "heart-outline" },
];

type Props = {
  name?: string;
  avatarUrl?: string | null;
  onBack?: () => void;
  onEditProfile?: () => void;
  onChangePhoto?: () => void;
  onNavigate?: (key: MenuKey) => void;
  // Clear the session here (tokens, user state). Runs before the redirect to login.
  onLogout?: () => void | Promise<void>;
};

const initialsOf = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");

export default function ProfileScreen({
  name = "Treasure Manny",
  avatarUrl = null,
  onBack,
  onEditProfile,
  onChangePhoto,
  onNavigate,
  onLogout,
}: Props) {
  const router = useRouter();

  const doLogout = async () => {
    try {
      // TODO: sign out of your auth provider and delete the stored token, e.g.
      // await SecureStore.deleteItemAsync("token");
      await onLogout?.();
    } finally {
      // replace, not push: Back must not return to a signed-in screen
      router.replace(LOGIN_ROUTE as Href);
    }
  };

  const confirmLogout = () => {
    // Alert.alert does nothing on web, so use the browser's confirm there
    if (Platform.OS === "web") {
      if (window.confirm("Log out of AquaConnect?")) void doLogout();
      return;
    }
    Alert.alert("Log out?", "You’ll need to sign in again to place orders.", [
      { text: "Cancel", style: "cancel" },
      { text: "Log out", style: "destructive", onPress: () => void doLogout() },
    ]);
  };

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable
          onPress={onBack}
          accessibilityRole="button"
          accessibilityLabel="Go back"
          hitSlop={8}
          style={({ pressed }) => [styles.backBtn, pressed && styles.pressed]}
        >
          <Ionicons name="chevron-back" size={24} color={COLORS.text} />
        </Pressable>
        <Text style={styles.headerTitle}>Profile</Text>
        <View style={styles.backBtn} />
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Identity */}
        <View style={styles.identity}>
          <View style={styles.avatarWrap}>
            <View style={styles.avatarRing}>
              <View style={styles.avatar}>
                {avatarUrl ? (
                  <Image
                    source={{ uri: avatarUrl }}
                    style={styles.avatarImg}
                    accessibilityLabel={`${name}’s profile photo`}
                  />
                ) : (
                  <Text style={styles.avatarInitials}>{initialsOf(name)}</Text>
                )}
              </View>
            </View>

            <Pressable
              onPress={onChangePhoto}
              accessibilityRole="button"
              accessibilityLabel="Change profile photo"
              hitSlop={6}
              style={({ pressed }) => [styles.cameraBtn, pressed && styles.cameraBtnPressed]}
            >
              <Ionicons name="camera" size={18} color="#FFFFFF" />
            </Pressable>
          </View>

          <Text style={styles.name}>{name}</Text>

          <Pressable
            onPress={onEditProfile}
            accessibilityRole="button"
            accessibilityLabel="Edit profile"
            style={({ pressed }) => [styles.editBtn, pressed && styles.editBtnPressed]}
          >
            <Ionicons name="pencil" size={15} color={COLORS.text} />
            <Text style={styles.editText}>Edit profile</Text>
          </Pressable>
        </View>

        {/* Menu: one grouped list */}
        <View style={styles.menu}>
          {MENU.map((item, i) => (
            <Pressable
              key={item.key}
              onPress={() => onNavigate?.(item.key)}
              accessibilityRole="button"
              accessibilityLabel={`${item.label}. ${item.sub}`}
              android_ripple={{ color: "#E8EEFC" }}
              style={({ pressed }) => [
                styles.row,
                i < MENU.length - 1 && styles.rowDivider,
                pressed && Platform.OS === "ios" && styles.rowPressed,
              ]}
            >
              <View style={styles.rowIcon}>
                <Ionicons name={item.icon} size={22} color={COLORS.primary} />
              </View>
              <View style={styles.rowBody}>
                <Text style={styles.rowTitle}>{item.label}</Text>
                <Text style={styles.rowSub}>{item.sub}</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#94A3B8" />
            </Pressable>
          ))}
        </View>

        {/* Log out: kept apart from the menu so it isn't tapped by accident */}
        <Pressable
          onPress={confirmLogout}
          accessibilityRole="button"
          accessibilityLabel="Log out"
          style={({ pressed }) => [styles.logout, pressed && styles.logoutPressed]}
        >
          <Ionicons name="log-out-outline" size={22} color={COLORS.danger} />
          <Text style={styles.logoutText}>Log out</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLORS.bg,
    paddingTop: Platform.OS === "android" ? StatusBar.currentHeight ?? 0 : 0,
  },
  pressed: { opacity: 0.6 },

  // Header
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: COLORS.border,
  },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: { fontSize: 17, fontWeight: "700", color: COLORS.text },

  content: { padding: 20, paddingTop: 32, paddingBottom: 40 },

  // Identity
  identity: { alignItems: "center" },
  avatarWrap: { width: 128, height: 128 },
  avatarRing: {
    width: 128,
    height: 128,
    borderRadius: 64,
    borderWidth: 3,
    borderColor: COLORS.accent,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.card,
  },
  avatar: {
    width: 114,
    height: 114,
    borderRadius: 57,
    overflow: "hidden",
    backgroundColor: COLORS.navy,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarImg: { width: "100%", height: "100%" },
  avatarInitials: { fontSize: 38, fontWeight: "700", color: "#FFFFFF", letterSpacing: 1 },
  cameraBtn: {
    position: "absolute",
    right: 0,
    bottom: 0,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 3,
    borderColor: COLORS.bg,
  },
  cameraBtnPressed: { backgroundColor: COLORS.primaryDark },

  name: {
    fontSize: 26,
    fontWeight: "800",
    letterSpacing: -0.4,
    color: COLORS.text,
    marginTop: 18,
  },
  editBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    minHeight: 44,
    paddingHorizontal: 20,
    marginTop: 12,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "#CBD5E1",
    backgroundColor: COLORS.card,
  },
  editBtnPressed: { backgroundColor: COLORS.accent },
  editText: { fontSize: 14, fontWeight: "600", color: COLORS.text },

  // Menu
  menu: {
    marginTop: 36,
    borderRadius: 24,
    backgroundColor: COLORS.card,
    overflow: "hidden",
    ...Platform.select({
      ios: {
        shadowColor: COLORS.navy,
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.08,
        shadowRadius: 20,
      },
      android: { elevation: 2 },
    }),
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 76,
    paddingHorizontal: 18,
    gap: 14,
    backgroundColor: COLORS.card,
  },
  rowDivider: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: COLORS.border,
  },
  rowPressed: { backgroundColor: "#F3F6FD" },
  rowIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: COLORS.accent,
    alignItems: "center",
    justifyContent: "center",
  },
  rowBody: { flex: 1 },
  rowTitle: { fontSize: 16, fontWeight: "700", color: COLORS.text },
  rowSub: { fontSize: 13, color: COLORS.muted, marginTop: 2 },

  // Log out
  logout: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    minHeight: 56,
    marginTop: 20,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.dangerBorder,
    backgroundColor: COLORS.card,
  },
  logoutPressed: { backgroundColor: "#FDECEA" },
  logoutText: { fontSize: 16, fontWeight: "700", color: COLORS.danger },
});