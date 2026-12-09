import { z } from 'zod';
export const STORAGE_KEY = 'oxi-gas:quote-cart-v2';
export type CartItemFields = Record<string, string>;
export type CartItem = { readonly code: string; readonly fields?: CartItemFields };
const itemSchema = z.object({ code: z.string().trim().min(1), fields: z.record(z.string(), z.string()).optional() });
export function cartItemKey({ code, fields = {} }: CartItem): string {
  const measurements = Object.entries(fields)
    .filter(([key, value]) => key !== 'cantidad' && value.trim())
    .map(([key, value]) => [key, value.trim()])
    .sort(([left], [right]) => left < right ? -1 : left > right ? 1 : 0);
  return JSON.stringify([code, measurements]);
}

export function parseCart(raw: string | null): readonly CartItem[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const seen = new Set<string>();
    return parsed.flatMap(value => {
      const item = itemSchema.safeParse(value);
      if (!item.success) return [];
      const key = cartItemKey(item.data);
      if (seen.has(key)) return [];
      seen.add(key);
      return [item.data];
    });
  } catch { return []; }
}
