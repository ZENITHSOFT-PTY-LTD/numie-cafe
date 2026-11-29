"use client";

import { useState } from "react";
import { useCart, type CartItem } from "./cart/CartProvider";

export function AddToCartButton({ item }: { item: Omit<CartItem, "qty"> }) {
  const { add } = useCart();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  return (
    <div className="flex items-center gap-2">
      <div className="flex items-center rounded-full border border-line-strong">
        <button
          type="button"
          className="px-3 py-1.5 text-lg leading-none disabled:opacity-40"
          onClick={() => setQty((q) => Math.max(1, q - 1))}
          disabled={qty <= 1}
          aria-label="Decrease quantity"
        >
          −
        </button>
        <span className="w-6 text-center text-sm tabular-nums" aria-live="polite">
          {qty}
        </span>
        <button
          type="button"
          className="px-3 py-1.5 text-lg leading-none"
          onClick={() => setQty((q) => q + 1)}
          aria-label="Increase quantity"
        >
          +
        </button>
      </div>
      <button
        type="button"
        className="flex-1 rounded-full bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-600"
        onClick={() => {
          add(item, qty);
          setQty(1);
          setAdded(true);
          setTimeout(() => setAdded(false), 1500);
        }}
      >
        {added ? "Added ✓" : "Add to cart"}
      </button>
    </div>
  );
}
