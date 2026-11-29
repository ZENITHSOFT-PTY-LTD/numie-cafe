"use client";

import Image from "next/image";
import Link from "next/link";
import { useActionState, useMemo, useState, useSyncExternalStore } from "react";
import { useCart } from "@/components/cart/CartProvider";
import { formatMoney } from "@/lib/money";
import {
  cateringDateRange,
  cateringSlots,
  formatTime,
  pickupSlots,
  todayHours,
} from "@/lib/fulfillment";
import { store } from "@/config/store";
import { createCheckoutSession, type CheckoutState } from "../checkout/actions";

const noopSubscribe = () => () => {};
function useIsClient() {
  return useSyncExternalStore(noopSubscribe, () => true, () => false);
}

const inputClass =
  "mt-1 w-full rounded-lg border border-line-strong bg-surface px-3 py-2 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30";

export function CartView() {
  const isClient = useIsClient();
  const { items, subtotal, setQty, remove } = useCart();
  const [state, formAction, pending] = useActionState<CheckoutState, FormData>(
    createCheckoutSession,
    { error: null },
  );

  // Time-dependent values are only computed in the browser.
  const pickup = useMemo(() => (isClient ? pickupSlots() : []), [isClient]);
  const hoursToday = useMemo(() => (isClient ? todayHours() : null), [isClient]);
  const catering = useMemo(
    () => (isClient ? cateringDateRange() : { min: "", max: "" }),
    [isClient],
  );
  const cateringTimes = useMemo(() => cateringSlots(), []);
  const pickupOpen = pickup.length > 0;
  const [choice, setChoice] = useState<"pickup" | "catering" | null>(null);
  const fulfillment = choice ?? (pickupOpen || !isClient ? "pickup" : "catering");

  if (!isClient) {
    return <div className="h-64 animate-pulse rounded-2xl bg-brand-50" />;
  }

  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-line-strong p-10 text-center">
        <p className="text-lg text-muted">Your cart is empty.</p>
        <Link
          href="/menu"
          className="mt-6 inline-block rounded-full bg-brand px-6 py-3 font-semibold text-white hover:bg-brand-600"
        >
          Browse the menu
        </Link>
      </div>
    );
  }

  const currency = items[0]?.currency ?? store.currency;

  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_400px]">
      <ul className="divide-y divide-line rounded-2xl border border-line bg-surface">
        {items.map((item) => (
          <li key={item.priceId} className="flex items-start gap-3 p-4 sm:items-center sm:gap-4">
            <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-brand-50 sm:h-20 sm:w-20">
              {item.image && (
                <Image src={item.image} alt="" fill unoptimized className="object-cover" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-semibold break-words">{item.name}</p>
              <p className="text-sm text-muted">{formatMoney(item.unitAmount, item.currency)} each</p>
              <div className="mt-2 flex items-center gap-3">
                <label className="sr-only" htmlFor={`qty-${item.priceId}`}>
                  Quantity for {item.name}
                </label>
                <input
                  id={`qty-${item.priceId}`}
                  type="number"
                  min={1}
                  max={100}
                  value={item.qty}
                  onChange={(e) => {
                    const n = Math.floor(Number(e.target.value));
                    if (Number.isFinite(n) && n >= 1) setQty(item.priceId, Math.min(n, 100));
                  }}
                  className="w-16 rounded-lg border border-line-strong bg-surface px-2 py-1 sm:w-20"
                />
                <button
                  type="button"
                  onClick={() => remove(item.priceId)}
                  className="text-sm text-subtle hover:text-danger-fg"
                >
                  Remove
                </button>
              </div>
            </div>
            <p className="shrink-0 font-semibold">{formatMoney(item.unitAmount * item.qty, item.currency)}</p>
          </li>
        ))}
      </ul>

      <form action={formAction} className="min-w-0 space-y-6 rounded-2xl border border-line bg-surface p-4 sm:p-6">
        <input
          type="hidden"
          name="items"
          value={JSON.stringify(items.map(({ priceId, qty }) => ({ priceId, qty })))}
        />

        <fieldset>
          <legend className="text-lg font-semibold">How would you like your order?</legend>
          <div className="mt-3 grid grid-cols-2 gap-3">
            {(
              [
                { value: "pickup", label: "Pickup", hint: "Today", disabled: !pickupOpen },
                { value: "catering", label: "Catering", hint: `${store.catering.leadDays}+ days ahead`, disabled: false },
              ] as const
            ).map((opt) => (
              <label
                key={opt.value}
                className={`cursor-pointer rounded-xl border-2 p-3 text-center has-[:checked]:border-brand has-[:checked]:bg-brand-50 ${
                  opt.disabled ? "cursor-not-allowed opacity-50" : "border-line"
                }`}
              >
                <input
                  type="radio"
                  name="fulfillment"
                  value={opt.value}
                  checked={fulfillment === opt.value}
                  disabled={opt.disabled}
                  onChange={() => setChoice(opt.value)}
                  className="sr-only"
                />
                <span className="block font-semibold">{opt.label}</span>
                <span className="block text-xs text-muted">{opt.hint}</span>
              </label>
            ))}
          </div>
          {!pickupOpen && (
            <p className="mt-2 text-sm text-muted">
              Same-day pickup is closed for today
              {hoursToday
                ? ` (today's hours ${formatTime(hoursToday.open)} – ${formatTime(hoursToday.close)})`
                : ""}
              .
            </p>
          )}
        </fieldset>

        {fulfillment === "pickup" ? (
          <label className="block">
            <span className="text-sm font-medium">Pickup time (today)</span>
            <select name="pickupTime" required className={inputClass} defaultValue={pickup[0]}>
              {pickup.map((t) => (
                <option key={t} value={t}>
                  {formatTime(t)}
                </option>
              ))}
            </select>
          </label>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="text-sm font-medium">Catering date</span>
              <input
                type="date"
                name="cateringDate"
                required
                min={catering.min}
                max={catering.max}
                defaultValue={catering.min}
                className={inputClass}
              />
            </label>
            <label className="block">
              <span className="text-sm font-medium">Time</span>
              <select name="cateringTime" required className={inputClass} defaultValue="11:00">
                {cateringTimes.map((t) => (
                  <option key={t} value={t}>
                    {formatTime(t)}
                  </option>
                ))}
              </select>
            </label>
            <p className="col-span-2 text-xs text-muted">
              Catering orders need at least {store.catering.leadDays} days&apos; notice.
            </p>
          </div>
        )}

        <div className="space-y-3">
          <label className="block">
            <span className="text-sm font-medium">Name</span>
            <input name="name" required autoComplete="name" className={inputClass} />
          </label>
          <label className="block">
            <span className="text-sm font-medium">Phone</span>
            <input name="phone" type="tel" required autoComplete="tel" className={inputClass} />
          </label>
          <label className="block">
            <span className="text-sm font-medium">Notes (optional)</span>
            <textarea
              name="notes"
              rows={3}
              maxLength={450}
              className={inputClass}
              placeholder={fulfillment === "catering" ? "Number of guests, delivery address, allergies…" : "Allergies, special requests…"}
            />
            <span className="mt-1 block text-xs text-subtle">
              Have an allergy? Tell us here and read our{" "}
              <Link href="/policies/allergens" className="underline hover:text-brand-700">
                allergen information
              </Link>
              .
            </span>
          </label>
        </div>

        <div className="flex items-center justify-between border-t border-line pt-4 text-lg font-semibold">
          <span>Subtotal</span>
          <span>{formatMoney(subtotal, currency)}</span>
        </div>

        {state.error && (
          <p role="alert" className="rounded-lg bg-danger-bg p-3 text-sm text-danger-fg">
            {state.error}
          </p>
        )}

        <p className="text-xs text-muted">
          By placing an order you agree to our{" "}
          <Link href="/policies/terms" className="underline hover:text-brand-700">
            Terms &amp; Conditions
          </Link>{" "}
          and{" "}
          <Link href="/policies/refunds" className="underline hover:text-brand-700">
            Refunds &amp; Cancellations
          </Link>{" "}
          policy.
        </p>

        <button
          type="submit"
          disabled={pending}
          className="w-full rounded-full bg-brand px-6 py-3 font-semibold text-white hover:bg-brand-600 disabled:opacity-60"
        >
          {pending ? "Redirecting to payment…" : "Checkout"}
        </button>
        <p className="text-center text-xs text-subtle">Secure payment powered by Stripe.</p>
      </form>
    </div>
  );
}
