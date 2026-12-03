# Numie Cafe

Cafe website built with Next.js. All content lives in Markdown files — no database or external services needed.

- **Menu** — one Markdown file per item in `content/menu/`.
- **News** — Markdown posts in `content/news/`.
- **Careers** — Markdown roles in `content/careers/`.
- **Policies** — Markdown pages in `content/policies/`.

## Setup

```bash
npm install
npm run dev
```

## Adding a menu item

Copy `content/menu/_template.md` to `content/menu/flat-white.md` and fill it in:

```md
---
name: Flat White
price: 6.50
category: Hot Drinks
order: 2
---

Smooth espresso with velvety steamed milk.
```

- `price` is in dollars. Leave it out to hide the price.
- `category` puts the item under that heading on the menu page. Set the order of categories, and an optional note under each heading, in `config/menu.ts`. Items without a category appear under "Other".
- `order` sets the position within its category (lowest first).
- Add `featured: true` to show the item in the home page "Featured" section. Up to three are shown, lowest `order` first; if none are marked, the first three items on the menu are shown.
- Add `hidden: true` to hide an item without deleting it.
- The text below the `---` is the description.

## Customizing

| What | Where |
| --- | --- |
| Logo | `public/logo.png` (1102×582, rendered by `components/Logo.tsx`) |
| Brand colors | `app/globals.css` |
| Opening hours, address, phone/email, ABN | `config/store.ts` |
| Menu categories (order and notes) | `config/menu.ts` |
| Home page hero photo | `public/hero/`, set in `app/page.tsx` |
| Gallery (page and home page section) | Photos in `public/products/`, listed with captions and alt text in `config/gallery.ts` |
| Policies (Allergens, Accessibility) | `content/policies/*.md`. `{{tokens}}` like `{{address}}` are filled from `config/store.ts` |
| Careers | Copy `content/careers/_template.md` to `content/careers/<slug>.md`; set `status: closed` to hide a role. Applications go to `contact.careersEmail` in `config/store.ts` |
| News posts | Add `content/news/<slug>.md` with `title`, `date` (YYYY-MM-DD), `excerpt` and optional `cover` frontmatter |

> The policy pages are templates written for a small South Australian cafe. Have them reviewed before relying on them.

## Deploying

The site is hosted on [Vercel](https://vercel.com) at https://numie-cafe.vercel.app and needs no environment variables.

- **Production:** every push to `main` deploys the live site automatically.
- **Previews:** pushing any other branch (or opening a pull request) gets its own preview URL, so changes can be checked before they go live.
- **Visitor stats:** the site includes Vercel Analytics and Speed Insights. Turn them on once in the Vercel project, under the **Analytics** and **Speed Insights** tabs.
- **Search engines and link previews:** `/sitemap.xml`, `/robots.txt` and the share image (`app/opengraph-image.jpg`) are generated from the site's content.

### Moving to your own domain

1. In Vercel, open the project's **Settings → Domains** and add the domain. Follow the DNS steps it shows.
2. Change `siteUrl` in `config/store.ts` to the new address, then push.
