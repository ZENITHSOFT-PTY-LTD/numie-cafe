"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import type { OrderStatus, OrdersData, StaffOrder } from "@/lib/orders";
import { formatDate, formatTime } from "@/lib/fulfillment";
import { formatMoney } from "@/lib/money";
import { fetchOrders, logout, setOrderStatus } from "./actions";
import { createAlarm, type Alarm } from "./alarm";

const POLL_MS = 20_000;
const ALARM_REPEAT_MS = 2_500;

const NEXT_STATUS: Record<OrderStatus, { next: OrderStatus; label: string } | null> = {
  new: { next: "ready", label: "Mark ready" },
  ready: { next: "collected", label: "Mark collected" },
  collected: null,
};

const STATUS_STYLE: Record<OrderStatus, string> = {
  new: "bg-brand text-white",
  ready: "bg-emerald-600 text-white",
  collected: "bg-line text-muted",
};

// Orders this device has accepted, so the alarm doesn't repeat after a reload.
const ACCEPTED_KEY = "numie-staff-accepted";
const acceptedListeners = new Set<() => void>();
let acceptedRaw: string | null = null;
let acceptedSet = new Set<string>();
const EMPTY_SET = new Set<string>();

function readAccepted() {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(ACCEPTED_KEY);
  } catch {
    return acceptedSet;
  }
  if (raw !== acceptedRaw) {
    acceptedRaw = raw;
    try {
      acceptedSet = new Set<string>(raw ? JSON.parse(raw) : []);
    } catch {
      acceptedSet = new Set();
    }
  }
  return acceptedSet;
}

function writeAccepted(ids: Set<string>) {
  const list = [...ids].slice(-500);
  try {
    localStorage.setItem(ACCEPTED_KEY, JSON.stringify(list));
  } catch {
    acceptedRaw = null;
    acceptedSet = new Set(list);
  }
  acceptedListeners.forEach((l) => l());
}

function subscribeAccepted(listener: () => void) {
  acceptedListeners.add(listener);
  return () => acceptedListeners.delete(listener);
}

const noopSubscribe = () => () => {};

export function OrdersBoard({ initial }: { initial: OrdersData }) {
  const router = useRouter();
  const isClient = useSyncExternalStore(noopSubscribe, () => true, () => false);
  const accepted = useSyncExternalStore(subscribeAccepted, readAccepted, () => EMPTY_SET);
  const [data, setData] = useState(initial);
  const [error, setError] = useState<string | null>(null);
  const [lastChecked, setLastChecked] = useState<string | null>(null);
  const [soundOn, setSoundOn] = useState(false);
  const [startDismissed, setStartDismissed] = useState(false);
  const alarm = useRef<Alarm | null>(null);
  const wakeLock = useRef<{ release: () => Promise<void> } | null>(null);

  const allOrders = useMemo(() => [...data.todayOrders, ...data.upcomingCatering], [data]);
  const pending = useMemo(
    () => (isClient ? allOrders.filter((o) => o.status === "new" && !accepted.has(o.id)) : []),
    [isClient, allOrders, accepted],
  );
  const pendingIds = useMemo(() => new Set(pending.map((o) => o.id)), [pending]);
  const ringing = pending.length > 0;

  useEffect(() => {
    let cancelled = false;
    const poll = async () => {
      const result = await fetchOrders();
      if (cancelled) return;
      if (!result.ok) {
        if (result.signedOut) router.push("/staff/login");
        setError(result.error);
        return;
      }
      setError(null);
      setLastChecked(new Date().toLocaleTimeString("en-AU", { hour: "numeric", minute: "2-digit" }));
      setData(result.data);
    };
    const timer = setInterval(poll, POLL_MS);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [router]);

  useEffect(() => {
    if (!ringing) {
      document.title = "Orders | Numie Cafe";
      return;
    }
    document.title = `🔔 (${pending.length}) NEW ORDER | Numie Cafe`;
    const ring = () => {
      if (soundOn && alarm.current?.ready) alarm.current.burst();
      navigator.vibrate?.([400, 150, 400, 150, 400]);
    };
    ring();
    const timer = setInterval(ring, ALARM_REPEAT_MS);
    return () => clearInterval(timer);
  }, [ringing, pending.length, soundOn]);

  useEffect(() => {
    if (!soundOn) return;
    const requestWakeLock = async () => {
      try {
        const nav = navigator as Navigator & {
          wakeLock?: { request: (type: "screen") => Promise<{ release: () => Promise<void> }> };
        };
        wakeLock.current = (await nav.wakeLock?.request("screen")) ?? null;
      } catch {
        // Screen wake lock isn't available; the screen may dim on its own.
      }
    };
    const onVisible = () => {
      if (document.visibilityState === "visible") {
        void requestWakeLock();
        void alarm.current?.unlock();
      }
    };
    void requestWakeLock();
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      document.removeEventListener("visibilitychange", onVisible);
      void wakeLock.current?.release().catch(() => {});
    };
  }, [soundOn]);

  async function startSound() {
    alarm.current ??= createAlarm();
    await alarm.current.unlock();
    setSoundOn(true);
    setStartDismissed(true);
  }

  function accept(ids: string[]) {
    const next = new Set(readAccepted());
    ids.forEach((id) => next.add(id));
    writeAccepted(next);
  }

  async function advance(order: StaffOrder) {
    const step = NEXT_STATUS[order.status];
    if (!step) return;
    const update = (status: OrderStatus) =>
      setData((d) => ({
        ...d,
        todayOrders: d.todayOrders.map((o) => (o.id === order.id ? { ...o, status } : o)),
        upcomingCatering: d.upcomingCatering.map((o) => (o.id === order.id ? { ...o, status } : o)),
      }));
    accept([order.id]);
    update(step.next);
    const res = await setOrderStatus(order.id, order.paymentIntentId, step.next);
    if (!res.ok) {
      update(order.status);
      setError("Couldn't update that order. Please try again.");
    }
  }

  const active = data.todayOrders.filter((o) => o.status !== "collected");
  const done = data.todayOrders.filter((o) => o.status === "collected");

  return (
    <div className="mt-6 space-y-10">
      {isClient && !startDismissed && !ringing && <StartOverlay onStart={startSound} onSkip={() => setStartDismissed(true)} />}
      {ringing && (
        <NewOrderAlert
          orders={pending}
          soundOn={soundOn}
          onAccept={() => accept(pending.map((o) => o.id))}
          onEnableSound={startSound}
        />
      )}

      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-line bg-surface p-3 text-sm">
        {soundOn ? (
          <span className="rounded-full bg-emerald-600 px-3 py-1 font-semibold text-white">🔔 Order alarm on</span>
        ) : (
          <button
            type="button"
            onClick={startSound}
            className="rounded-full bg-danger-fg px-4 py-2 font-semibold text-white"
          >
            🔕 Alarm is OFF — tap to turn on
          </button>
        )}
        <span className="text-muted">
          Checks for new orders every {POLL_MS / 1000}s{lastChecked ? ` · last checked ${lastChecked}` : ""}
        </span>
        {error && <span className="text-danger-fg">{error}</span>}
        <form action={logout} className="ml-auto">
          <button type="submit" className="text-subtle hover:underline">
            Sign out
          </button>
        </form>
      </div>

      <section>
        <h2 className="text-xl font-bold">
          Today · {formatDate(data.today)}{" "}
          <span className="text-base font-normal text-muted">({active.length} to prepare)</span>
        </h2>
        {active.length === 0 ? (
          <p className="mt-4 rounded-xl border border-dashed border-line-strong p-6 text-center text-muted">
            No orders waiting.
          </p>
        ) : (
          <ul className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {active.map((o) => (
              <OrderCard key={o.id} order={o} isNew={pendingIds.has(o.id)} onAdvance={advance} />
            ))}
          </ul>
        )}
        {done.length > 0 && (
          <details className="mt-6">
            <summary className="cursor-pointer text-sm font-semibold text-muted">
              Collected today ({done.length})
            </summary>
            <ul className="mt-4 grid grid-cols-1 gap-4 opacity-70 md:grid-cols-2 lg:grid-cols-3">
              {done.map((o) => (
                <OrderCard key={o.id} order={o} isNew={false} onAdvance={advance} />
              ))}
            </ul>
          </details>
        )}
      </section>

      <section>
        <h2 className="text-xl font-bold">
          Upcoming catering{" "}
          <span className="text-base font-normal text-muted">({data.upcomingCatering.length})</span>
        </h2>
        {data.upcomingCatering.length === 0 ? (
          <p className="mt-4 text-muted">No upcoming catering orders.</p>
        ) : (
          <ul className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {data.upcomingCatering.map((o) => (
              <OrderCard key={o.id} order={o} isNew={pendingIds.has(o.id)} onAdvance={advance} showDate />
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function OrderCard({
  order,
  isNew,
  onAdvance,
  showDate = false,
}: {
  order: StaffOrder;
  isNew: boolean;
  onAdvance: (o: StaffOrder) => void;
  showDate?: boolean;
}) {
  const step = NEXT_STATUS[order.status];
  return (
    <li
      className={`flex flex-col rounded-2xl border bg-surface p-5 shadow-sm ${
        isNew ? "border-brand ring-4 ring-brand/40" : "border-line"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-2xl font-bold tabular-nums">{order.time ? formatTime(order.time) : "—"}</p>
          {showDate && <p className="text-sm font-medium text-brand-700">{formatDate(order.date)}</p>}
        </div>
        <div className="flex flex-col items-end gap-1">
          {isNew && <span className="rounded-full bg-brand px-2 py-0.5 text-xs font-bold text-white">NEW</span>}
          <span
            className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
              order.type === "catering" ? "bg-amber-500 text-white" : "bg-brand-50 text-brand-700"
            }`}
          >
            {order.type === "catering" ? "Catering" : "Pickup"}
          </span>
          <span className={`rounded-full px-2 py-0.5 text-xs font-semibold capitalize ${STATUS_STYLE[order.status]}`}>
            {order.status}
          </span>
        </div>
      </div>

      <p className="mt-3 font-semibold">{order.name || "No name"}</p>
      {order.phone && (
        <a href={`tel:${order.phone.replace(/\s/g, "")}`} className="text-sm text-brand-700 hover:underline">
          {order.phone}
        </a>
      )}

      <ul className="mt-3 space-y-1 border-t border-line pt-3">
        {order.items.map((item, i) => (
          <li key={i} className="flex gap-2">
            <span className="font-bold tabular-nums">{item.qty}×</span>
            <span>{item.name}</span>
          </li>
        ))}
      </ul>

      {order.notes && (
        <p className="mt-3 rounded-lg bg-danger-bg p-2 text-sm text-danger-fg">
          <strong>Notes:</strong> {order.notes}
        </p>
      )}

      <div className="mt-auto flex items-center justify-between pt-4">
        <span className="text-sm text-muted">{formatMoney(order.total, order.currency)} paid</span>
        {step && (
          <button
            type="button"
            onClick={() => onAdvance(order)}
            className="rounded-full bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-600"
          >
            {step.label}
          </button>
        )}
      </div>
    </li>
  );
}

function StartOverlay({ onStart, onSkip }: { onStart: () => void; onSkip: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-6 bg-hero p-6 text-center text-white">
      <p className="text-5xl">🔔</p>
      <h2 className="text-3xl font-bold">Ready to take orders?</h2>
      <p className="max-w-md text-white/85">
        Tap below to switch on the order alarm. Keep this screen open and turn the device volume
        all the way up.
      </p>
      <button
        type="button"
        onClick={onStart}
        className="rounded-full bg-white px-10 py-5 text-2xl font-bold text-brand-ink shadow-lg hover:bg-white/90"
      >
        Start taking orders
      </button>
      <button type="button" onClick={onSkip} className="text-sm text-white/70 underline">
        View orders without sound
      </button>
    </div>
  );
}

function NewOrderAlert({
  orders,
  soundOn,
  onAccept,
  onEnableSound,
}: {
  orders: StaffOrder[];
  soundOn: boolean;
  onAccept: () => void;
  onEnableSound: () => void;
}) {
  return (
    <div
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="new-order-title"
      className="fixed inset-0 z-50 flex flex-col bg-brand p-4 text-white sm:p-8"
    >
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-white/25 motion-safe:animate-pulse" />
      <div className="relative mx-auto flex w-full max-w-3xl flex-1 flex-col overflow-hidden">
        <p className="text-center text-6xl">🔔</p>
        <h2 id="new-order-title" className="mt-2 text-center text-4xl font-extrabold sm:text-5xl">
          {orders.length === 1 ? "New order!" : `${orders.length} new orders!`}
        </h2>
        {!soundOn && (
          <button
            type="button"
            onClick={onEnableSound}
            className="mx-auto mt-3 rounded-full bg-danger-fg px-4 py-2 text-sm font-semibold text-white"
          >
            🔕 Sound is off — tap to turn on
          </button>
        )}
        <ul className="mt-6 flex-1 space-y-3 overflow-y-auto">
          {orders.map((o) => (
            <li key={o.id} className="rounded-2xl bg-white p-4 text-slate-900">
              <div className="flex items-baseline justify-between gap-3">
                <p className="text-2xl font-bold">
                  {o.type === "catering" ? `Catering · ${formatDate(o.date)}` : "Pickup today"}
                  {o.time && ` · ${formatTime(o.time)}`}
                </p>
                <p className="font-semibold">{formatMoney(o.total, o.currency)}</p>
              </div>
              <p className="mt-1 font-semibold">{o.name}</p>
              <p className="mt-1">{o.items.map((i) => `${i.qty}× ${i.name}`).join(", ")}</p>
              {o.notes && <p className="mt-2 rounded-lg bg-red-100 p-2 text-sm text-red-800">Notes: {o.notes}</p>}
            </li>
          ))}
        </ul>
        <button
          type="button"
          onClick={onAccept}
          autoFocus
          className="mt-6 w-full rounded-2xl bg-white py-6 text-3xl font-extrabold text-brand-ink shadow-xl hover:bg-white/90"
        >
          Accept {orders.length === 1 ? "order" : `${orders.length} orders`}
        </button>
      </div>
    </div>
  );
}
