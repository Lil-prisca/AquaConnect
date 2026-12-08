import React, { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import type { TextInputProps } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { C } from "../../constants/palette";

// Small building blocks shared by the supplier sub-screens.

/** Screen wrapper: background colour plus the Android status-bar offset. */
export function Screen({ children }: { children: React.ReactNode }) {
  return (
    <SafeAreaView
      style={{
        flex: 1,
        backgroundColor: C.bg,
        paddingTop: Platform.OS === "android" ? StatusBar.currentHeight ?? 0 : 0,
      }}
    >
      {children}
    </SafeAreaView>
  );
}

/** Back button, centred title, and an optional action on the right. */
export function SubHeader({
  title,
  onBack,
  right,
}: {
  title: string;
  onBack: () => void;
  right?: React.ReactNode;
}) {
  return (
    <View style={styles.header}>
      <Pressable
        onPress={onBack}
        hitSlop={8}
        accessibilityRole="button"
        accessibilityLabel="Go back"
        style={({ pressed }) => [styles.headerBtn, pressed && styles.pressed]}
      >
        <Ionicons name="chevron-back" size={24} color={C.ink} />
      </Pressable>
      <Text style={styles.headerTitle} numberOfLines={1}>
        {title}
      </Text>
      <View style={styles.headerBtn}>{right}</View>
    </View>
  );
}

/** Text input with a label above it and an error line below it. */
export function Field({
  label,
  error,
  hint,
  ...input
}: TextInputProps & { label: string; error?: string; hint?: string }) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        {...input}
        accessibilityLabel={label}
        placeholderTextColor={C.faint}
        onFocus={(e) => {
          setFocused(true);
          input.onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          input.onBlur?.(e);
        }}
        style={[styles.input, focused && styles.inputFocused, !!error && styles.inputError]}
      />
      {!!error ? (
        <Text style={styles.error} accessibilityLiveRegion="polite">
          {error}
        </Text>
      ) : !!hint ? (
        <Text style={styles.hint}>{hint}</Text>
      ) : null}
    </View>
  );
}

export function Btn({
  label,
  onPress,
  tone = "primary",
  disabled,
  loading,
  icon,
}: {
  label: string;
  onPress: () => void;
  tone?: "primary" | "outline" | "danger";
  disabled?: boolean;
  loading?: boolean;
  icon?: keyof typeof Ionicons.glyphMap;
}) {
  const off = disabled || loading;
  const color = tone === "primary" ? "#FFFFFF" : tone === "danger" ? C.danger : C.primary;
  return (
    <Pressable
      onPress={onPress}
      disabled={off}
      accessibilityRole="button"
      accessibilityState={{ disabled: !!off, busy: !!loading }}
      style={({ pressed }) => [
        styles.btn,
        tone === "primary" && styles.btnPrimary,
        tone === "outline" && styles.btnOutline,
        tone === "danger" && styles.btnDanger,
        off && styles.btnOff,
        pressed && styles.btnPressed,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={color} />
      ) : (
        <>
          {icon && <Ionicons name={icon} size={19} color={color} />}
          <Text style={[styles.btnText, { color }]}>{label}</Text>
        </>
      )}
    </Pressable>
  );
}

export function BottomSheet({
  visible,
  onClose,
  title,
  children,
}: {
  visible: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={styles.backdrop}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <Pressable style={styles.scrim} onPress={onClose} accessibilityLabel="Close" />
        <View style={styles.sheet}>
          <View style={styles.grab} />
          <Text style={styles.sheetTitle}>{title}</Text>
          <ScrollView
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.sheetBody}
          >
            {children}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

export const initialsOf = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");

const styles = StyleSheet.create({
  pressed: { opacity: 0.6 },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: C.line,
  },
  headerBtn: { width: 44, height: 44, alignItems: "center", justifyContent: "center" },
  headerTitle: { flex: 1, textAlign: "center", fontSize: 17, fontWeight: "700", color: C.ink },

  field: { marginTop: 16 },
  label: { fontSize: 13, fontWeight: "600", color: "#334155", marginBottom: 8 },
  input: {
    height: 54,
    paddingHorizontal: 16,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: C.line,
    backgroundColor: C.card,
    fontSize: 16,
    color: C.ink,
  },
  inputFocused: { borderColor: C.primary },
  inputError: { borderColor: C.danger },
  error: { fontSize: 12.5, color: C.danger, marginTop: 6 },
  hint: { fontSize: 12.5, color: C.muted, marginTop: 6 },

  btn: {
    height: 54,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderRadius: 999,
    paddingHorizontal: 20,
  },
  btnPrimary: { backgroundColor: C.primary },
  btnOutline: { backgroundColor: C.card, borderWidth: 1.5, borderColor: "#BFD9E5" },
  btnDanger: { backgroundColor: C.card, borderWidth: 1.5, borderColor: "#F1C7C2" },
  btnOff: { opacity: 0.45 },
  btnPressed: { opacity: 0.85, transform: [{ scale: 0.98 }] },
  btnText: { fontSize: 16, fontWeight: "700" },

  backdrop: { flex: 1, justifyContent: "flex-end" },
  scrim: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "rgba(11,31,77,0.45)" },
  sheet: {
    maxHeight: "90%",
    paddingTop: 12,
    paddingHorizontal: 20,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    backgroundColor: C.card,
  },
  grab: { alignSelf: "center", width: 40, height: 4, borderRadius: 2, backgroundColor: "#D5DEE4", marginBottom: 14 },
  sheetTitle: { fontSize: 21, fontWeight: "800", letterSpacing: -0.4, color: C.ink },
  sheetBody: { paddingBottom: 28 },
});
