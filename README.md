# Numie Cafe

Cafe website built with Next.js and Stripe.

- **Menu** — products and prices are loaded from your Stripe account (active products with a one-time default price).
- **Cart** — stored in the browser's `sessionStorage` (kept across reloads, cleared when the tab closes).
- **Checkout** — Stripe Checkout. Customers choose **Pickup** (same day, at a chosen time) or **Catering** (a future date). The choice, date/time, name, phone and notes are saved as metadata on the Checkout Session and PaymentIntent, so they show up in the Stripe Dashboard.
- **News** — Markdown posts in `content/news/`.

## Setup

```bash
cp .env.example .env.local   # then add your STRIPE_SECRET_KEY
npm install
npm run dev
```

In Stripe (test mode), create products with an image and a default one-time price. Product and price changes appear on the site immediately via the Stripe webhook (see below), or within a few minutes without it.

## Staff orders screen

Open `/staff` on the counter tablet or PC and sign in with `STAFF_PASSWORD` (set it in `.env` / your host's environment). It shows today's paid orders sorted by time, plus upcoming catering, and checks Stripe for new orders every 20 seconds. Tap **Turn on sound alerts** once per session to get a chime for each new order (browsers block sound until you tap). **Mark ready → Mark collected** saves the status on the payment in Stripe (`staff_status` metadata), so every device sees the same state. The page is hidden from search engines and isn't linked from the public site.

## Customer order tracking & emails

- After paying, customers get a **Track your order** page (`/orders/<order id>`) that shows Received → Ready → Collected, updating every 30 seconds from the status staff set on `/staff`. `/orders` lists orders placed on that device (only order references are stored in the browser).
- **Emails** (sent through your own mailbox over SMTP): an order confirmation when payment succeeds, "your order is ready" when staff tap **Mark ready**, and a thank-you when they tap **Mark collected**. Each email links to the tracking page. Turn individual emails off in `config/store.ts` → `emails`. Each email is sent at most once per order.

Setup:

1. Fill in `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` and `MAIL_FROM` in `.env` (see `.env.example`). Gmail / Google Workspace: `smtp.gmail.com`, port `587`, your address, and an [app password](https://support.google.com/accounts/answer/185833). Outlook / Microsoft 365: `smtp.office365.com`, port `587`.
2. Set `NEXT_PUBLIC_SITE_URL` to the public site address so email links work.
3. Confirmation emails come from a Stripe webhook:
   - Local: install the [Stripe CLI](https://docs.stripe.com/stripe-cli) and run `stripe listen --events checkout.session.completed,checkout.session.async_payment_succeeded,product.created,product.updated,product.deleted,price.created,price.updated,price.deleted --forward-to localhost:3000/api/stripe/webhook`; put the `whsec_…` it prints into `STRIPE_WEBHOOK_SECRET`.
   - Production: Stripe Dashboard → Developers → Webhooks → add endpoint `https://<your-site>/api/stripe/webhook` with events `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `product.created`, `product.updated`, `product.deleted`, `price.created`, `price.updated` and `price.deleted`, then copy its signing secret into `STRIPE_WEBHOOK_SECRET`.
4. Stripe's own receipt email (Dashboard → Settings → Customer emails) is optional on top of these.

## Customizing

| What | Where |
| --- | --- |
| Logo | `public/logo.png` (1102×582, rendered by `components/Logo.tsx`) |
| Brand colors / dark mode | `app/globals.css`: light tokens on `:root`, dark tokens under `[data-theme="dark"]` (and the matching `prefers-color-scheme` block). Visitors switch Light / Dark / System with the header toggle |
| Opening hours (per day), slot length, catering lead time, timezone, address, phone/email | `config/store.ts` |
| Policies (Terms, Refunds, Privacy, Cookies, Allergens, Accessibility) | `content/policies/*.md`. `{{tokens}}` like `{{address}}` are filled from `config/store.ts` (`legalName`, `abn`, `contact`, `policies`) |
| Careers | Copy `content/careers/_template.md` to `content/careers/<slug>.md`; set `status: closed` to hide a role. Applications go to `contact.careersEmail` in `config/store.ts` |
| News posts | Add `content/news/<slug>.md` with `title`, `date` (YYYY-MM-DD), `excerpt` and optional `cover` frontmatter |

Test payments with card `4242 4242 4242 4242`, any future expiry and any CVC.

> The policy pages are templates written for a small South Australian cafe. Have them reviewed before relying on them.
