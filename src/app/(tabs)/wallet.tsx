// Wallet  tab: add the product catalog and product-management UI for this screen.

import { useMemo, useRef, useState } from "react";
import type { ElementRef } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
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
import { Ionicons } from "@expo/vector-icons";

// Payment method: add a card. Same palette as HomeScreen.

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
  danger: "#DC2626",
};

/* ----------------------------- helpers ----------------------------- */

type Brand = "visa" | "mastercard" | "amex" | "verve" | "unknown";

const BRAND_LABEL: Record<Brand, string> = {
  visa: "Visa",
  mastercard: "Mastercard",
  amex: "American Express",
  verve: "Verve",
  unknown: "",
};

const detectBrand = (n: string): Brand => {
  if (/^4/.test(n)) return "visa";
  if (/^(5[1-5]|222[1-9]|22[3-9]|2[3-6]|27[01]|2720)/.test(n)) return "mastercard";
  if (/^3[47]/.test(n)) return "amex";
  if (/^(5061|6500|6501|6502|5078|5079)/.test(n)) return "verve";
  return "unknown";
};

const maxDigits = (brand: Brand) => (brand === "amex" ? 15 : 19);

const formatNumber = (digits: string, brand: Brand) => {
  const groups = brand === "amex" ? [4, 6, 5] : [4, 4, 4, 4, 3];
  const out: string[] = [];
  let i = 0;
  for (const g of groups) {
    if (i >= digits.length) break;
    out.push(digits.slice(i, i + g));
    i += g;
  }
  return out.join(" ");
};

// Same grouping, with unfilled positions shown as dots (card preview)
const previewNumber = (digits: string, brand: Brand) => {
  if (digits.length > 16) return formatNumber(digits, brand);
  const groups = brand === "amex" ? [4, 6, 5] : [4, 4, 4, 4];
  let i = 0;
  return groups
    .map((g) => {
      const part = digits.slice(i, i + g).padEnd(g, "•");
      i += g;
      return part;
    })
    .join("  ");
};

const luhn = (d: string) => {
  let sum = 0;
  let alt = false;
  for (let i = d.length - 1; i >= 0; i--) {
    let n = Number(d[i]);
    if (alt) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
    alt = !alt;
  }
  return sum % 10 === 0;
};

const formatExpiry = (raw: string) => {
  let d = raw.replace(/\D/g, "").slice(0, 4);
  if (d.length === 1 && Number(d) > 1) d = `0${d}`; // 5 -> 05
  return d.length >= 3 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
};

const expiryValid = (v: string) => {
  const m = /^(\d{2})\/(\d{2})$/.exec(v);
  if (!m) return false;
  const month = Number(m[1]);
  const year = 2000 + Number(m[2]);
  if (month < 1 || month > 12) return false;
  return new Date(year, month, 0, 23, 59, 59) >= new Date(); // end of that month
};

/* ------------------------------ types ------------------------------ */

export type NewCard = {
  number: string; // digits only
  name: string;
  expiry: string; // MM/YY
  cvv: string;
};

type FieldKey = "number" | "name" | "expiry" | "cvv";
type InputRef = ElementRef<typeof TextInput>;
const ORDER: FieldKey[] = ["number", "name", "expiry", "cvv"];

type Props = {
  onBack?: () => void;
  /**
   * Called with the entered card. Never store or log raw card details:
   * send them straight to your payment provider (Paystack, Flutterwave,
   * Stripe...) and keep only the token it returns.
   */
  onAdd?: (card: NewCard) => Promise<void> | void;
};

/* --------------------------- card preview --------------------------- */

function CardPreview({
  brand,
  digits,
  name,
  expiry,
}: {
  brand: Brand;
  digits: string;
  name: string;
  expiry: string;
}) {
  return (
    <View
      style={styles.card}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      {/* Water ripples */}
      <View style={[styles.ripple, { width: 120, height: 120, borderRadius: 60 }]} />
      <View style={[styles.ripple, { width: 200, height: 200, borderRadius: 100 }]} />
      <View style={[styles.ripple, { width: 290, height: 290, borderRadius: 145 }]} />
      <View style={[styles.ripple, { width: 390, height: 390, borderRadius: 195 }]} />

      <View style={styles.cardTop}>
        <View style={styles.chip} />
        <Text style={styles.cardBrand}>{BRAND_LABEL[brand]}</Text>
      </View>

      <View>
        <Text style={styles.cardNumber} numberOfLines={1} adjustsFontSizeToFit>
          {previewNumber(digits, brand)}
        </Text>
        <View style={styles.cardBottom}>
          <Text style={styles.cardName} numberOfLines={1}>
            {(name || "Cardholder name").toUpperCase()}
          </Text>
          <Text style={styles.cardExpiry}>{expiry || "MM/YY"}</Text>
        </View>
      </View>
    </View>
  );
}

/* ------------------------------ screen ------------------------------ */

export default function WalletScreen({ onBack, onAdd }: Props) {
  const [number, setNumber] = useState(""); // digits only
  const [name, setName] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvv, setCvv] = useState("");
  const [focused, setFocused] = useState<FieldKey | null>(null);
  const [touched, setTouched] = useState<Record<FieldKey, boolean>>({
    number: false,
    name: false,
    expiry: false,
    cvv: false,
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const inputs = useRef<Partial<Record<FieldKey, InputRef | null>>>({});

  const brand = detectBrand(number);
  const cvvLength = brand === "amex" ? 4 : 3;

  const errors = useMemo(() => {
    const e: Partial<Record<FieldKey, string>> = {};
    const lenOk = brand === "amex" ? number.length === 15 : number.length >= 16;
    if (!lenOk || !luhn(number)) e.number = "Enter a valid card number.";
    if (name.trim().length < 2) e.name = "Enter the name on the card.";
    if (!expiryValid(expiry)) e.expiry = "Enter a valid expiry date.";
    if (cvv.length !== cvvLength) e.cvv = `Enter the ${cvvLength}-digit security code.`;
    return e;
  }, [number, name, expiry, cvv, brand, cvvLength]);

  const showError = (k: FieldKey) => (touched[k] ? errors[k] : undefined);
  const touch = (k: FieldKey) => setTouched((t) => ({ ...t, [k]: true }));

  const inputStyle = (k: FieldKey) => [
    styles.input,
    focused === k && styles.inputFocused,
    !!showError(k) && styles.inputError,
  ];

  const bind = (k: FieldKey) => ({
    onFocus: () => setFocused(k),
    onBlur: () => {
      setFocused((f) => (f === k ? null : f));
      touch(k);
    },
    ref: (el: InputRef | null) => {
      inputs.current[k] = el;
    },
  });

  const handleAdd = async () => {
    setTouched({ number: true, name: true, expiry: true, cvv: true });

    const firstBad = ORDER.find((k) => errors[k]);
    if (firstBad) {
      inputs.current[firstBad]?.focus();
      return;
    }

    setSubmitting(true);
    setSubmitError("");
    try {
      await onAdd?.({ number, name: name.trim(), expiry, cvv });
    } catch {
      setSubmitError("We couldn’t add this card. Check the details and try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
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
          <Text style={styles.headerTitle}>Payment method</Text>
          <View style={styles.backBtn} />
        </View>

        <ScrollView
          style={styles.flex}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.title}>Add a payment card</Text>
          <Text style={styles.subtitle}>Save a card to pay faster next time.</Text>

          <CardPreview brand={brand} digits={number} name={name} expiry={expiry} />

          {/* Card number */}
          <View style={styles.field}>
            <Text style={styles.label}>Card number</Text>
            <View>
              <TextInput
                {...bind("number")}
                value={formatNumber(number, brand)}
                onChangeText={(t) => {
                  const d = t.replace(/\D/g, "");
                  setNumber(d.slice(0, maxDigits(detectBrand(d))));
                  setSubmitError("");
                }}
                placeholder="0000 0000 0000 0000"
                placeholderTextColor="#94A3B8"
                keyboardType="number-pad"
                autoComplete="cc-number"
                textContentType="creditCardNumber"
                returnKeyType="next"
                onSubmitEditing={() => inputs.current.name?.focus()}
                accessibilityLabel="Card number"
                style={[inputStyle("number"), styles.inputWithIcon]}
              />
              <Ionicons
                name="card-outline"
                size={22}
                color={COLORS.muted}
                style={styles.inputIcon}
              />
            </View>
            <Text style={styles.error} accessibilityLiveRegion="polite">
              {showError("number")}
            </Text>
          </View>

          {/* Name */}
          <View style={styles.field}>
            <Text style={styles.label}>Name on card</Text>
            <TextInput
              {...bind("name")}
              value={name}
              onChangeText={setName}
              placeholder="As shown on your card"
              placeholderTextColor="#94A3B8"
              autoCapitalize="words"
              autoComplete="name"
              textContentType="name"
              maxLength={60}
              returnKeyType="next"
              onSubmitEditing={() => inputs.current.expiry?.focus()}
              accessibilityLabel="Name on card"
              style={inputStyle("name")}
            />
            <Text style={styles.error} accessibilityLiveRegion="polite">
              {showError("name")}
            </Text>
          </View>

          {/* Expiry + CVV */}
          <View style={styles.row}>
            <View style={[styles.field, styles.flex]}>
              <Text style={styles.label}>Expiry date</Text>
              <TextInput
                {...bind("expiry")}
                value={expiry}
                onChangeText={(t) => setExpiry(formatExpiry(t))}
                placeholder="MM/YY"
                placeholderTextColor="#94A3B8"
                keyboardType="number-pad"
                autoComplete="cc-exp"
                maxLength={5}
                returnKeyType="next"
                onSubmitEditing={() => inputs.current.cvv?.focus()}
                accessibilityLabel="Expiry date"
                style={inputStyle("expiry")}
              />
              <Text style={styles.error} accessibilityLiveRegion="polite">
                {showError("expiry")}
              </Text>
            </View>

            <View style={[styles.field, styles.flex]}>
              <Text style={styles.label}>Security code</Text>
              <TextInput
                {...bind("cvv")}
                value={cvv}
                onChangeText={(t) => setCvv(t.replace(/\D/g, "").slice(0, cvvLength))}
                placeholder={brand === "amex" ? "••••" : "•••"}
                placeholderTextColor="#94A3B8"
                keyboardType="number-pad"
                secureTextEntry
                autoComplete="cc-csc"
                maxLength={cvvLength}
                returnKeyType="done"
                onSubmitEditing={handleAdd}
                accessibilityLabel="Security code"
                style={inputStyle("cvv")}
              />
              <Text style={styles.error} accessibilityLiveRegion="polite">
                {showError("cvv")}
              </Text>
            </View>
          </View>
        </ScrollView>

        {/* Pinned action */}
        <View style={styles.footer}>
          {!!submitError && (
            <Text style={[styles.error, styles.footerError]} accessibilityLiveRegion="polite">
              {submitError}
            </Text>
          )}
          <Pressable
            onPress={handleAdd}
            disabled={submitting}
            accessibilityRole="button"
            accessibilityLabel="Add card"
            accessibilityState={{ disabled: submitting, busy: submitting }}
            style={({ pressed }) => [
              styles.primaryBtn,
              pressed && styles.primaryBtnPressed,
              submitting && styles.primaryBtnBusy,
            ]}
          >
            {submitting ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.primaryBtnText}>Add card</Text>
            )}
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const shadow = Platform.select({
  ios: {
    shadowColor: COLORS.navy,
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 0.28,
    shadowRadius: 22,
  },
  android: { elevation: 8 },
});

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLORS.bg,
    paddingTop: Platform.OS === "android" ? StatusBar.currentHeight ?? 0 : 0,
  },
  flex: { flex: 1 },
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

  // Content
  content: { padding: 20, paddingBottom: 24 },
  title: {
    fontSize: 28,
    fontWeight: "800",
    letterSpacing: -0.5,
    color: COLORS.text,
  },
  subtitle: { fontSize: 15, color: COLORS.muted, marginTop: 6, marginBottom: 22 },

  // Card preview
  card: {
    height: 196,
    borderRadius: 24,
    backgroundColor: COLORS.navy,
    padding: 22,
    justifyContent: "space-between",
    overflow: "hidden",
    marginBottom: 28,
    ...shadow,
  },
  ripple: {
    position: "absolute",
    right: -70,
    top: -70,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.14)",
  },
  cardTop: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
  },
  chip: {
    width: 44,
    height: 33,
    borderRadius: 7,
    backgroundColor: "#D9BF73",
  },
  cardBrand: {
    fontSize: 14,
    fontWeight: "600",
    color: "rgba(255,255,255,0.85)",
    letterSpacing: 0.3,
  },
  cardNumber: {
    fontSize: 21,
    fontWeight: "600",
    color: "#FFFFFF",
    letterSpacing: 1.2,
    fontVariant: ["tabular-nums"],
  },
  cardBottom: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    marginTop: 14,
    gap: 12,
  },
  cardName: {
    flex: 1,
    fontSize: 13,
    fontWeight: "600",
    color: "rgba(255,255,255,0.92)",
    letterSpacing: 1,
  },
  cardExpiry: {
    fontSize: 13,
    fontWeight: "600",
    color: "rgba(255,255,255,0.92)",
    fontVariant: ["tabular-nums"],
  },

  // Fields
  field: { marginBottom: 4 },
  row: { flexDirection: "row", gap: 12 },
  label: { fontSize: 13, fontWeight: "600", color: "#334155", marginBottom: 8 },
  input: {
    height: 56,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    backgroundColor: COLORS.card,
    paddingHorizontal: 16,
    fontSize: 16,
    color: COLORS.text,
    fontVariant: ["tabular-nums"],
  },
  inputWithIcon: { paddingRight: 48 },
  inputIcon: { position: "absolute", right: 16, top: 17 },
  inputFocused: { borderColor: COLORS.primary },
  inputError: { borderColor: COLORS.danger },
  error: { minHeight: 20, fontSize: 12.5, color: COLORS.danger, marginTop: 6 },

  // Footer
  footer: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: Platform.OS === "ios" ? 8 : 16,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: COLORS.border,
    backgroundColor: COLORS.bg,
  },
  footerError: { textAlign: "center", marginTop: 0, marginBottom: 8 },
  primaryBtn: {
    height: 56,
    borderRadius: 999,
    backgroundColor: COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
    ...Platform.select({
      ios: {
        shadowColor: COLORS.primary,
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.35,
        shadowRadius: 16,
      },
      android: { elevation: 4 },
    }),
  },
  primaryBtnPressed: { backgroundColor: COLORS.primaryDark, transform: [{ scale: 0.98 }] },
  primaryBtnBusy: { opacity: 0.75 },
  primaryBtnText: { color: "#FFFFFF", fontSize: 16, fontWeight: "700" },
});