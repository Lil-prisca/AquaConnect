/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://unistyl.es/), etc.
 */

import '@/global.css';

import { Platform } from 'react-native';

// AquaConnect brand palette (from the high-fidelity Figma). The design only has a light mode,
// so dark uses the same values for now.
const brand = {
  text: '#0F2942', // headings / navy
  background: '#FFFFFF',
  backgroundElement: '#F8FAFC', // input fields
  backgroundSelected: '#E8ECF6', // OTP boxes, selected states
  textSecondary: '#64748B',
  primary: '#0177B6', // buttons, links
  onPrimary: '#FFFFFF',
  tint: '#EAEDFF', // chips, soft cards
  tintBlue: '#CCE5FF', // icon tiles
  accent: '#006194', // icons / small highlights
  border: '#E2E8F0',
} as const;

export const Colors = {
  light: {
    text: '#000000',
    background: '#ffffff',
    backgroundElement: '#F0F0F3',
    backgroundSelected: '#E0E1E6',
    textSecondary: '#60646C',
  },
  dark: {
    text: '#ffffff',
    background: '#000000',
    backgroundElement: '#212225',
    backgroundSelected: '#2E3135',
    textSecondary: '#B0B4BA',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;


// Shared colors and helpers for the AquaConnect order flow.

export const COLORS = {
  primary: "#0079B8",
  primaryDark: "#005B8C",
  navy: "#0B1F4B",
  bg: "#FFFFFF",
  surface: "#F2F3FF",
  surfaceAlt: "#EAF1FF",
  card: "#FFFFFF",
  text: "#0F172A",
  muted: "#5B6475",
  border: "#E5E7F0",
  accent: "#CFE6FF",
  mint: "#86F5C4",
  mintText: "#00704A",
  mintBg: "#B8F5DC",
  success: "#0E9F5A",
  star: "#F5A623",
  lavender: "#E1E3FF",
};

export const naira = (n: number) => "₦" + n.toLocaleString("en-NG");

