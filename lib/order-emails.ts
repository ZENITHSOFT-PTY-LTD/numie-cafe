import { store } from "@/config/store";
import { formatDate, formatTime } from "@/lib/fulfillment";
import { formatMoney } from "@/lib/money";

export type EmailOrder = {
  sessionId: string;
  type: "pickup" | "catering";
  date: string;
  time: string;
  name: string;
  items: { qty: number; name: string }[];
  total: number;
  currency: string;
  notes: string;
};

export type EmailKind = "confirmation" | "ready" | "collected";
export type RenderedEmail = { subject: string; html: string; text: string };

const BRAND = "#398dd1";

function esc(value: string) {
  return value.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

function siteUrl() {
  return (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
}

function whenText(o: EmailOrder) {
  const time = o.time ? ` at ${formatTime(o.time)}` : "";
  return `${formatDate(o.date)}${time}`;
}

function firstName(o: EmailOrder) {
  return o.name.trim().split(/\s+/)[0] || "there";
}

function layout(o: EmailOrder, heading: string, intro: string, showDetails: boolean) {
  const trackUrl = `${siteUrl()}/orders/${o.sessionId}`;
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`Numie Cafe, ${store.contact.address}`)}`;
  const rows = o.items
    .map(
      (i) =>
        `<tr><td style="padding:6px 0;font-weight:bold;width:40px;vertical-align:top">${i.qty}×</td><td style="padding:6px 0">${esc(i.name)}</td></tr>`,
    )
    .join("");
  const details = showDetails
    ? `
      <table role="presentation" width="100%" style="border-collapse:collapse;margin:16px 0;border-top:1px solid #e2e8f0">${rows}</table>
      <p style="margin:0 0 16px;font-weight:bold;border-top:1px solid #e2e8f0;padding-top:12px">Total paid: ${esc(formatMoney(o.total, o.currency))}</p>
      ${o.notes ? `<p style="margin:0 0 16px;color:#475569"><strong>Your notes:</strong> ${esc(o.notes)}</p>` : ""}`
    : "";

  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(heading)}</title></head>
<body style="margin:0;background:#f1f5f9;font-family:Arial,Helvetica,sans-serif;color:#1e293b">
  <table role="presentation" width="100%" style="border-collapse:collapse"><tr><td align="center" style="padding:24px 12px">
    <table role="presentation" width="100%" style="max-width:560px;border-collapse:collapse;background:#ffffff;border-radius:12px;overflow:hidden">
      <tr><td style="background:${BRAND};padding:20px 24px;color:#ffffff;font-size:24px;font-weight:bold;font-style:italic">Numie Café</td></tr>
      <tr><td style="padding:24px">
        <h1 style="margin:0 0 12px;font-size:22px">${esc(heading)}</h1>
        <p style="margin:0 0 16px;line-height:1.5">${intro}</p>
        <p style="margin:0 0 8px;padding:12px;background:#eef6fc;border-radius:8px;color:#235d8d;font-weight:bold">
          ${o.type === "catering" ? "Catering" : "Pickup"} · ${esc(whenText(o))}
        </p>
        ${details}
        <p style="margin:24px 0"><a href="${esc(trackUrl)}" style="display:inline-block;background:${BRAND};color:#ffffff;text-decoration:none;font-weight:bold;padding:12px 24px;border-radius:999px">Track your order</a></p>
        <p style="margin:0;color:#475569;line-height:1.5">${esc(store.contact.location)}<br>${esc(store.contact.address)}<br><a href="${esc(mapsUrl)}" style="color:#235d8d">Get directions</a></p>
      </td></tr>
      <tr><td style="padding:16px 24px;background:#f8fafc;color:#64748b;font-size:12px">${esc(store.legalName)}${store.abn ? ` · ABN ${esc(store.abn)}` : ""} · You're receiving this because you placed an order with us.</td></tr>
    </table>
  </td></tr></table>
</body></html>`;
}

function textVersion(o: EmailOrder, heading: string, intro: string, showDetails: boolean) {
  const lines = [
    heading,
    "",
    intro.replace(/<[^>]+>/g, ""),
    "",
    `${o.type === "catering" ? "Catering" : "Pickup"}: ${whenText(o)}`,
  ];
  if (showDetails) {
    lines.push("", ...o.items.map((i) => `${i.qty} x ${i.name}`), "", `Total paid: ${formatMoney(o.total, o.currency)}`);
    if (o.notes) lines.push(`Your notes: ${o.notes}`);
  }
  lines.push(
    "",
    `Track your order: ${siteUrl()}/orders/${o.sessionId}`,
    "",
    `${store.contact.location}, ${store.contact.address}`,
    `${store.legalName}${store.abn ? ` · ABN ${store.abn}` : ""}`,
  );
  return lines.join("\n");
}

export function renderOrderEmail(kind: EmailKind, o: EmailOrder): RenderedEmail {
  const hi = `Hi ${esc(firstName(o))},`;
  let subject: string, heading: string, intro: string, showDetails: boolean;
  if (kind === "confirmation") {
    subject = `Order confirmed — ${o.type === "catering" ? "catering" : "pickup"} ${whenText(o)}`;
    heading = "Thanks for your order!";
    intro =
      o.type === "catering"
        ? `${hi} we've received your catering order. We'll be in touch if we need any details.`
        : `${hi} we've received your order and will have it ready for you.`;
    showDetails = true;
  } else if (kind === "ready") {
    subject = o.type === "catering" ? "Your catering order is ready" : "Your order is ready for pickup";
    heading = o.type === "catering" ? "Your catering order is ready" : "Your order is ready!";
    intro = `${hi} your order is ready for pickup at ${esc(store.contact.location)}. See you soon!`;
    showDetails = true;
  } else {
    subject = "Thanks for visiting Numie Café";
    heading = "Enjoy!";
    intro = `${hi} your order has been collected. Thanks for choosing ${esc(store.name)} — we hope to see you again soon.`;
    showDetails = false;
  }
  return {
    subject,
    html: layout(o, heading, intro, showDetails),
    text: textVersion(o, heading, intro, showDetails),
  };
}
