# Worth — Digital Agency Website

Multi-page marketing site for Worth, a full-service digital agency.

## Stack

- Next.js 14 (App Router) + TypeScript
- Tailwind CSS (custom theme)
- shadcn/ui primitives
- i18next (English + Arabic, RTL)

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Pages

| Route | Description |
|-------|-------------|
| `/` | Home |
| `/about` | About |
| `/services` | Services overview + pricing |
| `/services/[slug]` | Service detail |
| `/pricing` | Pricing + FAQ |
| `/work` | Portfolio |
| `/work/[slug]` | Case study |
| `/insights` | Blog |
| `/insights/[slug]` | Article |
| `/contact` | Contact form |
| `/privacy`, `/terms`, `/cookies` | Legal |

## Localization

Translations: `locales/en.json`, `locales/ar.json`. Toggle EN/AR in the navbar.
