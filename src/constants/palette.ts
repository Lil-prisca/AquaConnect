import { Platform } from "react-native";

// One shared palette for every Aquaconnect screen.
// (Kept separate from constants/theme so it can't clash with what is already there.)
export const C = {
  primary: "#08749E",
  primaryPressed: "#065F82",
  ink: "#172B3A",
  body: "#536B78",
  muted: "#7A8791",
  faint: "#9AA7B2",
  line: "#E6ECF0",
  bg: "#F7F9FB",
  card: "#FFFFFF",
  tint: "#E6F2F8",
  success: "#087B5B",
  successBg: "#E3F6EE",
  danger: "#C0392B",
  dangerBg: "#FCECEC",
  warn: "#8A5A00",
  warnBg: "#FEF3DC",
  star: "#F59E0B",
};

export const softShadow = Platform.select({
  ios: {
    shadowColor: "#0B1F4D",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.06,
    shadowRadius: 14,
  },
  android: { elevation: 1 },
  default: {},
});