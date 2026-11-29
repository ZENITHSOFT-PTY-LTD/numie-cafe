"use client";

import { createContext, useCallback, useContext, useMemo, useSyncExternalStore } from "react";

export type CartItem = {
  priceId: string;
  name: string;
  unitAmount: number;
  currency: string;
  image: string | null;
  qty: number;
};

const KEY = "numie-cart";
const EMPTY: CartItem[] = [];
const listeners = new Set<() => void>();

// The cart lives in sessionStorage: it survives reloads but is scoped to the
// browser tab and cleared when the tab is closed.
let cachedRaw: string | null = null;
let cachedItems: CartItem[] = EMPTY;

function read(): CartItem[] {
  let raw: string | null = null;
  try {
    raw = window.sessionStorage.getItem(KEY);
  } catch {
    return cachedItems;
  }
  if (raw === cachedRaw) return cachedItems;
  cachedRaw = raw;
  try {
    const parsed = raw ? JSON.parse(raw) : [];
    cachedItems = Array.isArray(parsed) ? parsed : EMPTY;
  } catch {
    cachedItems = EMPTY;
  }
  return cachedItems;
}

function write(items: CartItem[]) {
  try {
    window.sessionStorage.setItem(KEY, JSON.stringify(items));
  } catch {
    // Storage unavailable (private mode etc.): keep the cart in memory only.
    cachedRaw = null;
    cachedItems = items;
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

type CartContextValue = {
  items: CartItem[];
  count: number;
  subtotal: number;
  add: (item: Omit<CartItem, "qty">, qty?: number) => void;
  setQty: (priceId: string, qty: number) => void;
  remove: (priceId: string) => void;
  clear: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const items = useSyncExternalStore(subscribe, read, () => EMPTY);

  const add = useCallback<CartContextValue["add"]>((item, qty = 1) => {
    const current = read();
    const existing = current.find((i) => i.priceId === item.priceId);
    write(
      existing
        ? current.map((i) => (i.priceId === item.priceId ? { ...i, qty: i.qty + qty } : i))
        : [...current, { ...item, qty }],
    );
  }, []);

  const setQty = useCallback((priceId: string, qty: number) => {
    const current = read();
    write(
      qty <= 0
        ? current.filter((i) => i.priceId !== priceId)
        : current.map((i) => (i.priceId === priceId ? { ...i, qty } : i)),
    );
  }, []);

  const remove = useCallback((priceId: string) => {
    write(read().filter((i) => i.priceId !== priceId));
  }, []);

  const clear = useCallback(() => write([]), []);

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      count: items.reduce((n, i) => n + i.qty, 0),
      subtotal: items.reduce((n, i) => n + i.qty * i.unitAmount, 0),
      add,
      setQty,
      remove,
      clear,
    }),
    [items, add, setQty, remove, clear],
  );

  return <CartContext value={value}>{children}</CartContext>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>");
  return ctx;
}

