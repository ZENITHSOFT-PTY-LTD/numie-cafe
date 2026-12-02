# Numie Cafe

Cafe website built with Next.js. All content lives in Markdown files — no database or external services needed.

- **Menu** — one Markdown file per item in `content/menu/`, with images in `public/menu/`.
- **News** — Markdown posts in `content/news/`.
- **Careers** — Markdown roles in `content/careers/`.
- **Policies** — Markdown pages in `content/policies/`.

## Setup

```bash
npm install
npm run dev
```

## Adding a menu item

1. Put the photo in `public/menu/`, e.g. `public/menu/flat-white.png`.
2. Copy `content/menu/_template.md` to `content/menu/flat-white.md` and fill it in:

```md
---
name: Flat White
price: 6.50
image: /menu/flat-white.png
order: 2
---

Smooth espresso with velvety steamed milk.
```

- `price` is in dollars. Leave it out to hide the price.
- `image` is optional. Without it, the card shows the item's first letter.
- `order` sets the position on the menu (lowest first). The first three items are featured on the home page.
- Add `hidden: true` to hide an item without deleting it.
- The text below the `---` is the description.

## Customizing

| What | Where |
| --- | --- |
| Logo | `public/logo.png` (1102×582, rendered by `components/Logo.tsx`) |
| Brand colors | `app/globals.css` |
| Opening hours, address, phone/email, ABN | `config/store.ts` |
| Policies (Allergens, Accessibility) | `content/policies/*.md`. `{{tokens}}` like `{{address}}` are filled from `config/store.ts` |
| Careers | Copy `content/careers/_template.md` to `content/careers/<slug>.md`; set `status: closed` to hide a role. Applications go to `contact.careersEmail` in `config/store.ts` |
| News posts | Add `content/news/<slug>.md` with `title`, `date` (YYYY-MM-DD), `excerpt` and optional `cover` frontmatter |

> The policy pages are templates written for a small South Australian cafe. Have them reviewed before relying on them.
