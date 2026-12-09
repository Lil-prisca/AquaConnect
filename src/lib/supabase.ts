import { createClient } from "@supabase/supabase-js";
import { AppState, Platform } from "react-native";

import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from "@/lib/supabase-config";

// Phones keep the login session in a small local store (expo-sqlite's localStorage). Web already has localStorage.
if (Platform.OS !== "web") require("expo-sqlite/localStorage/install");

// Values come from src/lib/supabase-config.ts (or from .env.local, which wins if set)
const url = process.env.EXPO_PUBLIC_SUPABASE_URL || SUPABASE_URL;
const key = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY || SUPABASE_PUBLISHABLE_KEY;

// Until the two values are filled in the app runs in MOCK mode (fake data) so you can still click through it.
export const isConfigured = Boolean(url && key);

export const supabase = isConfigured
  ? createClient(url!, key!, {
      auth: {
        ...(Platform.OS !== "web" ? { storage: (globalThis as any).localStorage } : {}),
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false,
      },
    })
  : null;

// Refresh the login token only while the app is open
if (supabase) {
  AppState.addEventListener("change", (state) => {
    if (state === "active") supabase.auth.startAutoRefresh();
    else supabase.auth.stopAutoRefresh();
  });
}
