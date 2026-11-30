import { ReactNode, useState } from "react";
import {
  KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, TextInput, TextInputProps, View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";

// Shared building blocks for every screen. Sizes come from constants/theme.ts (Spacing) plus these two:
export const FIELD_HEIGHT = 48;
export const RADIUS = 8;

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

export function Button({ title, onPress, disabled, variant = "solid" }: {
  title: string; onPress: () => void; disabled?: boolean; variant?: "solid" | "outline";
}) {
  const t = useTheme();
  const solid = variant === "solid" && !disabled;
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={[s.button, {
        backgroundColor: disabled ? t.backgroundSelected : solid ? t.text : t.background,
        borderColor: disabled ? t.backgroundSelected : t.text,
      }]}
    >
      <ThemedText type="smallBold" style={{ color: solid ? t.background : disabled ? t.textSecondary : t.text }}>
        {title}
      </ThemedText>
    </Pressable>
  );
}

export function TextButton({ title, onPress }: { title: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="link" onPress={onPress} style={s.textButton}>
      <ThemedText type="small" style={s.underline}>{title}</ThemedText>
    </Pressable>
  );
}

export function Field({ label, style, ...props }: TextInputProps & { label: string }) {
  const t = useTheme();
  return (
    <View style={s.field}>
      <ThemedText type="small" themeColor="textSecondary">{label}</ThemedText>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={t.textSecondary}
        autoCapitalize="none"
        {...props}
        style={[s.input, { borderColor: t.backgroundSelected, color: t.text }, style]}
      />
    </View>
  );
}

export function Dropdown({ label, value, options, onChange }: {
  label: string; value: string; options: string[]; onChange: (v: string) => void;
}) {
  const t = useTheme();
  const [open, setOpen] = useState(false);
  return (
    <View style={s.field}>
      <ThemedText type="small" themeColor="textSecondary">{label}</ThemedText>
      <Pressable
        accessibilityRole="button"
        onPress={() => setOpen(!open)}
        style={[s.input, s.row, { borderColor: t.backgroundSelected }]}
      >
        <ThemedText type="small">{value}</ThemedText>
        <ThemedText type="small">{open ? "▲" : "▼"}</ThemedText>
      </Pressable>
      {open && options.map((o) => (
        <Pressable
          key={o}
          onPress={() => { onChange(o); setOpen(false); }}
          style={[s.option, { backgroundColor: o === value ? t.backgroundSelected : t.backgroundElement }]}
        >
          <ThemedText type="small">{o}</ThemedText>
        </Pressable>
      ))}
    </View>
  );
}

export function Tabs({ options, value, onChange }: {
  options: { value: string; label: string }[]; value: string; onChange: (v: string) => void;
}) {
  const t = useTheme();
  return (
    <View style={s.tabs}>
      {options.map((o) => {
        const on = o.value === value;
        return (
          <Pressable
            key={o.value}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            onPress={() => onChange(o.value)}
            style={[s.tab, { backgroundColor: on ? t.text : t.background, borderColor: on ? t.text : t.backgroundSelected }]}
          >
            <ThemedText type="smallBold" style={{ color: on ? t.background : t.text }}>{o.label}</ThemedText>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Placeholder({ label, height = 160 }: { label: string; height?: number }) {
  const t = useTheme();
  return (
    <ThemedView type="backgroundElement" style={[s.placeholder, { height, borderColor: t.backgroundSelected }]}>
      <ThemedText type="small" themeColor="textSecondary">[{label}]</ThemedText>
    </ThemedView>
  );
}

export function Dots({ count, active }: { count: number; active: number }) {
  const t = useTheme();
  return (
    <View style={s.dots}>
      {Array.from({ length: count }, (_, i) => (
        <View key={i} style={[s.dot, { backgroundColor: i === active ? t.text : t.backgroundSelected }, i === active && s.dotOn]} />
      ))}
    </View>
  );
}

export function ErrorText({ children }: { children?: string }) {
  const t = useTheme();
  if (!children) return null;
  return (
    <View accessibilityRole="alert" style={[s.error, { borderColor: t.text }]}>
      <ThemedText type="small">{children}</ThemedText>
    </View>
  );
}

const s = StyleSheet.create({
  flex: { flex: 1 },
  body: { flexGrow: 1, padding: Spacing.four, gap: Spacing.three },
  center: { alignItems: "center", justifyContent: "center" },
  footer: { paddingHorizontal: Spacing.four, paddingBottom: Spacing.three, gap: Spacing.two },
  button: { height: FIELD_HEIGHT, borderRadius: RADIUS, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  textButton: { alignSelf: "center", padding: Spacing.two },
  underline: { textDecorationLine: "underline" },
  field: { gap: Spacing.one },
  input: { height: FIELD_HEIGHT, borderWidth: 1, borderRadius: RADIUS, paddingHorizontal: Spacing.three, fontSize: 14 },
  row: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  option: { height: 40, borderRadius: RADIUS, paddingHorizontal: Spacing.three, justifyContent: "center" },
  tabs: { flexDirection: "row", gap: Spacing.two },
  tab: { flex: 1, height: 40, borderRadius: RADIUS, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  placeholder: { borderRadius: RADIUS, borderWidth: 1, alignItems: "center", justifyContent: "center", alignSelf: "stretch" },
  dots: { flexDirection: "row", gap: 6, justifyContent: "center" },
  dot: { width: 8, height: 8, borderRadius: 4 },
  dotOn: { width: 20 },
  error: { borderWidth: 1, borderRadius: RADIUS, padding: Spacing.two + 2 },
});
