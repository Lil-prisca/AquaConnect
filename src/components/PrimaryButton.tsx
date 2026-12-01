import React from "react";
import { Pressable, StyleSheet, Text, ViewStyle } from "react-native";
import { COLORS } from "../constants/theme";

type Props = {
  label: string;
  onPress?: () => void;
  style?: ViewStyle;
  disabled?: boolean;
};

// Full-width pill button used for "Next", "View order" and similar actions.
export default function PrimaryButton({ label, onPress, style, disabled }: Props) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.btn,
        pressed && { opacity: 0.85 },
        disabled && { opacity: 0.5 },
        style,
      ]}
    >
      <Text style={styles.text}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: {
    backgroundColor: COLORS.primary,
    borderRadius: 999,
    height: 52,
    alignItems: "center",
    justifyContent: "center",
  },
  text: { color: "#fff", fontSize: 18, fontWeight: "800", letterSpacing: 0.5 },
});