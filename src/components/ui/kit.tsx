import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { ReactNode, useState } from "react";
import {
  KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, TextInput, TextInputProps, View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";

// Shared building blocks for every screen (matches the high-fidelity Figma).
export const FIELD_HEIGHT = 48;
export const RADIUS = 12; // inputs and cards
// TODO(fonts): the design uses a display font for headings. Load it with expo-font / @expo-google-fonts
// and set it in `heading` below (and `body` for the text font).
const heading = { fontWeight: "700" as const };

export function Screen({ children, footer, center }: { children: ReactNode; footer?: ReactNode; center?: boolean }) {
  return (
    <ThemedView style={s.flex}>
      <SafeAreaView style={s.flex}>
        <KeyboardAvoidingView style={s.flex} behavior={Platform.OS === "ios" ? "padding" : undefined}>
          <ScrollView
            contentContainerStyle={[s.body, center && s.center]}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {children}
          </ScrollView>
          {footer ? <View style={s.footer}>{footer}</View> : null}
        </KeyboardAvoidingView>
      </SafeAreaView>
    </ThemedView>
  );
}

export const BrandHeader = () => (
  <Image source={require("../../../assets/images/aqua/logo-mark.png")} style={s.brand} contentFit="contain" accessibilityLabel="Aquaconnect" />
);

export function Title({ children, sub }: { children: string; sub?: string }) {
  return (
    <View style={s.titleWrap}>
      <ThemedText style={[s.title, heading]}>{children}</ThemedText>
      {sub ? <ThemedText type="small" themeColor="textSecondary" style={s.center}>{sub}</ThemedText> : null}
    </View>
  );
}

export function Button({ title, onPress, disabled, variant = "solid", icon }: {
  title: string; onPress: () => void; disabled?: boolean; variant?: "solid" | "outline"; icon?: keyof typeof Ionicons.glyphMap;
}) {
  const t = useTheme();
  const solid = variant === "solid";
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={[s.button, {
        backgroundColor: solid ? (disabled ? t.tintBlue : t.primary) : t.background,
        borderColor: solid ? "transparent" : t.textSecondary,
      }]}
    >
      {icon ? <Ionicons name={icon} size={16} color={solid ? t.onPrimary : t.text} /> : null}
      <ThemedText type="smallBold" style={{ color: solid ? t.onPrimary : t.text }}>{title}</ThemedText>
    </Pressable>
  );
}

export function TextButton({ title, onPress, align = "center" }: { title: string; onPress: () => void; align?: "center" | "flex-end" }) {
  const t = useTheme();
  return (
    <Pressable accessibilityRole="link" onPress={onPress} style={[s.textButton, { alignSelf: align }]}>
      <ThemedText type="smallBold" style={{ color: t.primary }}>{title}</ThemedText>
    </Pressable>
  );
}

// "Don't have an account? Sign up"
export function SwitchLine({ text, action, onPress }: { text: string; action: string; onPress: () => void }) {
  return (
    <View style={s.switchLine}>
      <ThemedText type="small" themeColor="textSecondary">{text} </ThemedText>
      <TextButton title={action} onPress={onPress} />
    </View>
  );
}

export function Field({ label, icon, prefix, secure, style, ...props }: TextInputProps & {
  label?: string; icon?: keyof typeof Ionicons.glyphMap; prefix?: string; secure?: boolean;
}) {
  const t = useTheme();
  const [hidden, setHidden] = useState(!!secure);
  return (
    <View style={s.field}>
      {label ? <ThemedText type="smallBold">{label}</ThemedText> : null}
      <View style={[s.input, { backgroundColor: t.backgroundElement }]}>
        {icon ? <Ionicons name={icon} size={18} color={t.textSecondary} /> : null}
        {prefix ? <ThemedText type="smallBold">{prefix}</ThemedText> : null}
        <TextInput
          accessibilityLabel={label ?? props.placeholder}
          placeholderTextColor={t.textSecondary}
          autoCapitalize="none"
          {...props}
          secureTextEntry={hidden}
          style={[s.inputText, { color: t.text }, style]}
        />
        {secure ? (
          <Pressable onPress={() => setHidden(!hidden)} accessibilityLabel={hidden ? "Show password" : "Hide password"}>
            <Ionicons name={hidden ? "eye-off-outline" : "eye-outline"} size={18} color={t.textSecondary} />
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

// "Or continue with  [Google] [Apple]"
// TODO(API): Google / Apple sign-in need backend support + setup (expo-auth-session / expo-apple-authentication)
export function SocialButtons({ onGoogle, onApple }: { onGoogle?: () => void; onApple?: () => void }) {
  const t = useTheme();
  const Btn = ({ name, label, onPress }: { name: keyof typeof Ionicons.glyphMap; label: string; onPress?: () => void }) => (
    <Pressable accessibilityRole="button" onPress={onPress} style={[s.social, { borderColor: t.border }]}>
      <Ionicons name={name} size={22} color={t.text} />
      <ThemedText style={s.socialText}>{label}</ThemedText>
    </Pressable>
  );
  return (
    <View style={s.socialWrap}>
      <View style={s.dividerRow}>
        <View style={[s.line, { backgroundColor: t.text }]} />
        <ThemedText style={s.socialText}>Or continue with</ThemedText>
        <View style={[s.line, { backgroundColor: t.text }]} />
      </View>
      <View style={s.socialRow}>
        <Btn name="logo-google" label="Google" onPress={onGoogle} />
        <Btn name="logo-apple" label="Apple" onPress={onApple} />
      </View>
    </View>
  );
}

export function Chip({ label, icon, selected, onPress }: {
  label: string; icon?: keyof typeof Ionicons.glyphMap; selected?: boolean; onPress: () => void;
}) {
  const t = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: !!selected }}
      onPress={onPress}
      style={[s.chip, { backgroundColor: selected ? t.accent : t.tint }]}
    >
      {icon ? <Ionicons name={icon} size={14} color={selected ? t.onPrimary : t.text} /> : null}
      <ThemedText type="smallBold" style={{ color: selected ? t.onPrimary : t.text, fontSize: 12 }}>{label}</ThemedText>
    </Pressable>
  );
}

export function Dots({ count, active }: { count: number; active: number }) {
  const t = useTheme();
  return (
    <View style={s.dots}>
      {Array.from({ length: count }, (_, i) => (
        <View key={i} style={[s.dot, { backgroundColor: i === active ? t.text : t.border }]} />
      ))}
    </View>
  );
}

export function ErrorText({ children }: { children?: string }) {
  if (!children) return null;
  return (
    <View accessibilityRole="alert" style={s.error}>
      <ThemedText type="small" style={{ color: "#B3261E" }}>{children}</ThemedText>
    </View>
  );
}

const s = StyleSheet.create({
  flex: { flex: 1 },
  body: { flexGrow: 1, padding: Spacing.four, gap: Spacing.three },
  center: { alignItems: "center", justifyContent: "center", textAlign: "center" },
  footer: { paddingHorizontal: Spacing.four, paddingBottom: Spacing.three, gap: Spacing.two },
  brand: { width: 150, height: 32, alignSelf: "flex-start" },
  titleWrap: { alignItems: "center", gap: Spacing.two },
  title: { fontSize: 26, lineHeight: 34, textAlign: "center" },
  button: {
    height: FIELD_HEIGHT, borderRadius: 999, borderWidth: 1, flexDirection: "row", gap: Spacing.two,
    alignItems: "center", justifyContent: "center",
  },
  textButton: { padding: Spacing.one },
  switchLine: { flexDirection: "row", alignItems: "center", justifyContent: "center", flexWrap: "wrap" },
  field: { gap: Spacing.two },
  input: { height: FIELD_HEIGHT, borderRadius: RADIUS, paddingHorizontal: Spacing.three, flexDirection: "row", alignItems: "center", gap: Spacing.two },
  inputText: { flex: 1, height: "100%", fontSize: 14 },
  socialWrap: { gap: Spacing.three },
  dividerRow: { flexDirection: "row", alignItems: "center", gap: Spacing.two },
  line: { flex: 1, height: StyleSheet.hairlineWidth },
  socialRow: { flexDirection: "row", justifyContent: "center", gap: Spacing.three },
  social: { width: 96, height: 56, borderRadius: RADIUS, borderWidth: 1, alignItems: "center", justifyContent: "center", gap: 2 },
  socialText: { fontSize: 11, fontWeight: "600" },
  chip: { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: Spacing.three, height: 32, borderRadius: 16 },
  dots: { flexDirection: "row", gap: 6, justifyContent: "center" },
  dot: { width: 8, height: 8, borderRadius: 4 },
  error: { backgroundColor: "#FDECEA", borderRadius: RADIUS, padding: Spacing.three },
});
