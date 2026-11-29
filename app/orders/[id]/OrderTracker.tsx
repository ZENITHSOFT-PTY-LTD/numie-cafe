"use client";

import { useEffect, useRef, useState } from "react";
import type { CustomerOrder, OrderStatus } from "@/lib/orders";
import { formatDate, formatTime } from "@/lib/fulfillment";
import { formatMoney } from "@/lib/money";
import { saveOrderId } from "@/lib/order-history";
import { store } from "@/config/store";
import { getOrderStatus } from "../actions";

const POLL_MS = 15_000;

const STEPS: { status: OrderStatus; label: string }[] = [
  { status: "new", label: "Order received" },
  { status: "ready", label: "Ready" },
  { status: "collected", label: "Collected" },
];

function chime() {
  try {
    const ctx = new AudioContext();
    const now = ctx.currentTime;
    [880, 1175].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, now + i * 0.2);
      gain.gain.exponentialRampToValueAtTime(0.3, now + i * 0.2 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.2 + 0.5);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now + i * 0.2);
      osc.stop(now + i * 0.2 + 0.55);
    });
  } catch {
    // Audio not allowed without a prior tap; the banner still shows.
  }
}

export function OrderTracker({ initial }: { initial: CustomerOrder }) {
  const [order, setOrder] = useState(initial);
  const [updatedAt, setUpdatedAt] = useState<string | null>(null);
  const previous = useRef(initial.status);

  useEffect(() => {
    saveOrderId(initial.id);
  }, [initial.id]);

  useEffect(() => {
    if (order.status === "collected") return;
    let cancelled = false;
    let inFlight = false;
    const refresh = async () => {
      if (inFlight) return;
      inFlight = true;
      try {
        const latest = await getOrderStatus(order.id);
        if (cancelled || !latest) return;
        if (latest.status === "ready" && previous.current !== "ready") chime();
        previous.current = latest.status;
        setOrder(latest);
        setUpdatedAt(new Date().toLocaleTimeString("en-AU", { hour: "numeric", minute: "2-digit" }));
      } catch {
        // Offline or server hiccup: try again on the next tick.
      } finally {
        inFlight = false;
      }
    };
    const onVisible = () => {
      if (document.visibilityState === "visible") void refresh();
    };
    const timer = setInterval(refresh, POLL_MS);
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("online", refresh);
    return () => {
      cancelled = true;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("online", refresh);
    };
  }, [order.id, order.status]);

  const stepIndex = STEPS.findIndex((s) => s.status === order.status);
  const when = `${formatDate(order.date)}${order.time ? ` at ${formatTime(order.time)}` : ""}`;

  return (
    <div className="mt-6">
      <h1 className="text-3xl font-bold">
        {order.firstName ? `Thanks, ${order.firstName}!` : "Your order"}
      </h1>
      <p className="mt-2 text-muted">
        {order.type === "catering" ? "Catering" : "Pickup"} · {when}
      </p>

      <div aria-live="polite">
        {order.status === "ready" && (
          <div className="mt-6 rounded-2xl bg-brand p-6 text-center text-white">
            <p className="text-3xl font-extrabold">Ready for pickup!</p>
            <p className="mt-2 text-white/90">
              Come and see us at {store.contact.location}, {store.contact.address}.
            </p>
          </div>
        )}
        {order.status === "collected" && (
          <div className="mt-6 rounded-2xl border border-line bg-surface p-6 text-center">
            <p className="text-2xl font-bold">Collected — enjoy!</p>
            <p className="mt-1 text-muted">Thanks for ordering with {store.name}.</p>
          </div>
        )}
      </div>

      <ol className="mt-8 grid grid-cols-3 gap-2" aria-label="Order progress">
        {STEPS.map((step, i) => {
          const done = i <= stepIndex;
          return (
            <li key={step.status} className="text-center" aria-current={i === stepIndex ? "step" : undefined}>
              <div className={`h-2 rounded-full ${done ? "bg-brand" : "bg-line"}`} />
              <p className={`mt-2 text-sm ${done ? "font-semibold" : "text-subtle"}`}>{step.label}</p>
            </li>
          );
        })}
      </ol>
      {order.status === "new" && (
        <p className="mt-4 text-sm text-muted">We&apos;re preparing your order.</p>
      )}
      {order.status !== "collected" && (
        <p className="mt-2 flex items-center gap-2 text-xs text-subtle">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-75 motion-safe:animate-ping" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
          </span>
          Live — updates automatically{updatedAt ? ` · checked ${updatedAt}` : ""}
        </p>
      )}

      <div className="mt-8 rounded-2xl border border-line bg-surface p-6">
        <h2 className="font-semibold">Your order</h2>
        <ul className="mt-3 divide-y divide-line">
          {order.items.map((item, i) => (
            <li key={i} className="flex gap-3 py-2">
              <span className="font-semibold tabular-nums">{item.qty}×</span>
              <span className="min-w-0 break-words">{item.name}</span>
            </li>
          ))}
        </ul>
        <div className="mt-3 flex justify-between border-t border-line pt-3 font-semibold">
          <span>Total paid</span>
          <span>{formatMoney(order.total, order.currency)}</span>
        </div>
      </div>

      <div className="mt-6 text-sm text-muted">
        <p>
          {store.contact.location}, {store.contact.address}
        </p>
        <a
          className="text-brand-700 underline"
          href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`Numie Cafe, ${store.contact.address}`)}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          Get directions
        </a>
      </div>
    </div>
  );
}
