# Numie Cafe

The website for [Numie Cafe](https://numie-cafe.vercel.app), a cafe in St Peters, Adelaide. It shows the menu, photos, news, job openings and opening hours.

**Live site:** https://numie-cafe.vercel.app

![Numie Cafe](app/opengraph-image.jpg)

All content lives in Markdown files, so changing a price or posting news means editing one file. There is no database, CMS or external service to maintain.

## Features

- **Menu** grouped by category, with featured items on the home page.
- **News, careers and policy pages** built from Markdown. New pages are added to the sitemap automatically.
- **Search and sharing:** page titles, a sitemap, a link preview image and structured data for job listings.
- **Performance:** cached content, responsive images and inlined CSS.

## Built with

- [Next.js 16](https://nextjs.org) (App Router) and React 19
- TypeScript
- Tailwind CSS 4
- Vercel for hosting, Analytics and Speed Insights

## How it works

```mermaid
flowchart LR
    A["Markdown in content/"] --> B["Loaders in lib/"]
    C["Settings in config/"] --> B
    B -->|cached| D["Pages in app/"]
    D --> E[Vercel]
```

- `lib/` reads each file, parses its settings and returns typed data, cached with Next.js `use cache`.
- `lib/markdown.tsx` is a small Markdown renderer that outputs React elements rather than raw HTML, so content can't inject markup.
- Store details such as the address and opening hours live in `config/store.ts` and are reused in the footer and policy pages.

## Running it locally

You need Node.js 20.9 or later.

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

## Adding a menu item

Copy `content/menu/_template.md` to a new file, such as `content/menu/affogato.md`, and fill it in:

```md
---
name: Affogato
price: 7.50
category: Hot Drinks
order: 20
---

Vanilla ice cream with a shot of hot espresso.
```

- `price` is in dollars. Leave it out to hide the price.
- `category` puts the item under that heading on the menu page. Set the order of categories, and an optional note under each heading, in `config/menu.ts`. Items without a category appear under "Other".
- `order` sets the position within its category (lowest first).
- Add `featured: true` to show the item in the home page "Featured" section. Up to three are shown, lowest `order` first; if none are marked, the first three items on the menu are shown.
- Add `hidden: true` to hide an item without deleting it.
- The text below the `---` is the description.

## Changing other content

| What | Where |
| --- | --- |
| Logo | `public/logo.png` (1102×582, rendered by `components/Logo.tsx`) |
| Brand colors | `app/globals.css` |
| Opening hours, address, phone/email, ABN | `config/store.ts` |
| Menu categories (order and notes) | `config/menu.ts` |
| Home page hero photo | `public/hero/`, set in `app/page.tsx` |
| Gallery (page and home page section) | Photos in `public/products/`, listed with captions and alt text in `config/gallery.ts` |
| Policies (Allergens, Accessibility) | `content/policies/*.md`. `{{tokens}}` like `{{address}}` are filled from `config/store.ts` |
| Careers | Copy `content/careers/_template.md` to `content/careers/<slug>.md`; set `status: closed` to hide a role. Applications go to `contact.careersEmail` in `config/store.ts`; while that is blank, the page asks applicants to apply in store |
| News posts | Add `content/news/<slug>.md` with `title`, `date` (YYYY-MM-DD), `excerpt` and optional `cover` frontmatter |

> The policy pages are templates written for a small South Australian cafe. Have them reviewed before relying on them.

## Deploying

The site is hosted on [Vercel](https://vercel.com) at https://numie-cafe.vercel.app and needs no environment variables.

- **Production:** every push to `main` deploys the live site automatically.
- **Previews:** pushing any other branch (or opening a pull request) gets its own preview URL, so changes can be checked before they go live.
- **Visitor stats:** the site includes Vercel Analytics and Speed Insights. Turn them on once in the Vercel project, under the **Analytics** and **Speed Insights** tabs.
- **Search engines and link previews:** `/sitemap.xml` and `/robots.txt` are generated automatically. The share image is `app/opengraph-image.jpg`; replace that file to change it.

### Moving to your own domain

1. In Vercel, open the project's **Settings → Domains** and add the domain. Follow the DNS steps it shows.
2. Change `siteUrl` in `config/store.ts` to the new address, then push.
