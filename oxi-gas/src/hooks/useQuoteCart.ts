import { useCallback, useEffect, useState } from 'react';

import { STORAGE_KEY, parseCart, cartItemKey, type CartItem, type CartItemFields } from '@/lib/cart-storage';
export type { CartItem, CartItemFields } from '@/lib/cart-storage';
function readStorage(): readonly CartItem[] {
  try { return typeof window === 'undefined' ? [] : parseCart(window.localStorage.getItem(STORAGE_KEY)); }
  catch { return []; }
}

function writeStorage(items: readonly CartItem[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // localStorage may be unavailable (private mode, quota): silently ignore.
  }
}

export type QuoteCart = {
  readonly codes: readonly string[];
  readonly items: readonly CartItem[];
  readonly count: number;
  has: (item: CartItem) => boolean;
  save: (item: CartItem, previousKey?: string) => void;
  remove: (key: string) => void;
  toggle: (item: CartItem) => void;
  updateQuantity: (key: string, quantity: string) => void;
  clear: () => void;
};

export function useQuoteCart(): QuoteCart {
  const [items, setItems] = useState<readonly CartItem[]>(() => readStorage());

  useEffect(() => {
    writeStorage(items);
  }, [items]);

  useEffect(() => {
    function handleStorage(event: StorageEvent): void {
      if (event.key !== STORAGE_KEY && event.key !== null) return;
      setItems(readStorage());
    }
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const codes = [...new Set(items.map(item => item.code))];

  const has = useCallback((item: CartItem) => {
    const key = cartItemKey(item);
    return items.some(current => cartItemKey(current) === key);
  }, [items]);

  const save = useCallback((item: CartItem, previousKey?: string) => {
    const key = cartItemKey(item);
    setItems(current => {
      const remaining = current.filter(row => cartItemKey(row) !== previousKey || previousKey === key);
      return remaining.some(row => cartItemKey(row) === key)
        ? remaining.map(row => cartItemKey(row) === key ? item : row)
        : [...remaining, item];
    });
  }, []);

  const remove = useCallback((key: string) => {
    setItems(current => current.filter(item => cartItemKey(item) !== key));
  }, []);

  const toggle = useCallback((item: CartItem) => {
    const key = cartItemKey(item);
    setItems(current => current.some(row => cartItemKey(row) === key)
      ? current.filter(row => cartItemKey(row) !== key)
      : [...current, item]);
  }, []);

  const updateQuantity = useCallback((key: string, quantity: string) => {
    setItems(current => current.map(item => cartItemKey(item) === key
      ? { ...item, fields: { ...item.fields, cantidad: quantity } }
      : item));
  }, []);

  const clear = useCallback(() => setItems([]), []);

  return {
    codes,
    items,
    count: items.length,
    has,
    save,
    remove,
    toggle,
    clear,
    updateQuantity,
  };
}
