# M/V Galapagos George: 8-day itinerary prototype

Technical assessment for a Web & SEO Developer role. The ship, dates and prices are fictional.

- **Page:** `/itineraries/8-day-galapagos-cruise-western-islands/`
- **Target keyword:** `8 day galapagos cruise` (Semrush US, 3 Dec 2026: 70 searches/month, KD 7)
- **Figma (user flow and screens):** https://www.figma.com/design/x5FK4wf8AR6sauCUw8KsgF/

## Run

```
npm run build   # data/itinerary.json -> public/
npm start       # http://localhost:4173
```

No dependencies. `SITE_URL` overrides the canonical domain; on Vercel it uses `VERCEL_PROJECT_PRODUCTION_URL`.

## SEO decisions

- Keyword at the start of the title (52 characters) and in the H1 and URL; 151-character meta description with a call to action.
- One H1, H2 per section, H3 per day and per question.
- All 8 days and all answers are in the HTML. JavaScript only adds filters and "expand all".
- JSON-LD `@graph`: Organization, WebPage, BreadcrumbList, Product + Offer, TouristTrip (ItemList of days), FAQPage. Page and schema are generated from the same JSON file, so they cannot drift apart.
- No `aggregateRating` or `review`: there are no real reviews, and inventing them breaks Google's guidelines.
- Self-referencing canonical, Open Graph, sitemap, robots.txt, inlined CSS, no third-party requests, responsive WebP photos from Wikimedia Commons (credited in the footer) with descriptive alt text.
- The other pages in the architecture are placeholders marked `noindex, follow`, so internal links resolve without indexing thin content.
- `dataLayer` events: `select_cta`, `filter_itinerary`, `generate_lead` (demo form, nothing is sent).

## Validation (after publishing)

1. [Rich Results Test](https://search.google.com/test/rich-results): reports Product snippet, Breadcrumb and FAQ. Google has limited FAQ rich results since 2023; the markup is still valid.
2. [Schema Markup Validator](https://validator.schema.org/): validates `TouristTrip`, which has no Google rich result.
3. [PageSpeed Insights](https://pagespeed.web.dev/): SEO and accessibility scores.

Screenshots go in `docs/validation/`.

## How it maps to HubSpot CMS

| Prototype | HubSpot |
|---|---|
| `data/itinerary.json` | HubDB tables (itineraries, days, departures) with dynamic pages |
| `scripts/build.mjs` | HubL template in a custom theme (`hs` CLI) |
| Day accordion and FAQ | Custom modules with repeater fields; the FAQ module prints HTML and JSON-LD |
| Title, meta, URL, canonical, sitemap, redirects | Native page settings |
| Demo quote form | HubSpot form connected to the CRM, with workflows |
