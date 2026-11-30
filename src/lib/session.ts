import type { Supplier } from "@/lib/api";

// Tiny shared store so the screens after login (supplier listing, order summary) can read the choices made here.
export const session: {
  suppliers: Supplier[];
  waterType?: string;
  address?: { id: string; label: string; line: string };
} = { suppliers: [] };
