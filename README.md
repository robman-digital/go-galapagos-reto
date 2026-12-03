# M/V Galapagos George: prototipo de itinerario de 8 días

Caso práctico para el puesto de Desarrollador Web y SEO. El barco, las fechas y los precios son ficticios. La página está en inglés porque el mercado objetivo es EE. UU.

- **Prototipo publicado:** https://go-galapagos-reto.vercel.app/itineraries/8-day-galapagos-cruise-western-islands/
- **Home:** https://go-galapagos-reto.vercel.app/ (keyword `luxury galapagos cruise`)
- **Palabra clave objetivo:** `8 day galapagos cruise` (Semrush US, 3 de diciembre de 2026: 70 búsquedas al mes, KD 7)
- **Figma (flujo de usuario y pantallas):** https://www.figma.com/design/x5FK4wf8AR6sauCUw8KsgF/

## Cómo ejecutarlo

```
npm run build   # data/itinerary.json -> public/
npm start       # http://localhost:4173
```

No tiene dependencias. `SITE_URL` permite cambiar el dominio canónico; en Vercel se usa `VERCEL_PROJECT_PRODUCTION_URL`.

## Decisiones SEO

- **Palabra clave** al inicio del title (52 caracteres) y presente en el H1 y la URL; meta description de 151 caracteres con llamada a la acción.
- **Jerarquía:** un solo H1, un H2 por sección y un H3 por cada día y cada pregunta.
- **Contenido en el HTML:** los 8 días y todas las respuestas están en el HTML. JavaScript solo añade los filtros y el botón para expandir todo.
- **JSON-LD `@graph`:** Organization, WebPage, BreadcrumbList, Product + Offer, TouristTrip (ItemList de los días) y FAQPage. La página y el marcado salen del mismo archivo JSON, así que no pueden contradecirse.
- **Sin `aggregateRating` ni `review`:** no existen reseñas reales, e inventarlas incumple las directrices de Google.
- **Base técnica:** canónico autorreferenciado, Open Graph, sitemap, robots.txt, CSS en línea, sin peticiones a terceros y fotos WebP responsivas de Wikimedia Commons (con crédito en el pie) y texto alternativo descriptivo.
- **Resto de la arquitectura:** la home y el itinerario son indexables y están en el sitemap; las demás páginas son provisionales y llevan `noindex, follow`, para que los enlaces internos funcionen sin indexar contenido pobre.
- **Medición:** eventos en `dataLayer`: `select_cta`, `filter_itinerary` y `generate_lead` (el formulario es de demostración y no envía nada).

## Validación (3 de diciembre de 2026, URL publicada)

| Herramienta | Resultado | Captura |
|---|---|---|
| [Rich Results Test](https://search.google.com/test/rich-results) | 3 elementos válidos: fragmento de producto, ficha de comerciante y ruta de exploración. Sin errores | [resumen](docs/validation/rich-results-test-resumen.jpg), [tipos](docs/validation/rich-results-test-tipos.jpg) |
| [Schema Markup Validator](https://validator.schema.org/) | WebPage, TouristTrip y FAQPage: 0 errores y 0 advertencias | [captura](docs/validation/schema-markup-validator.jpg) |
| [PageSpeed Insights](https://pagespeed.web.dev/) (móvil, laboratorio) | Rendimiento 100, Accesibilidad 100, Prácticas recomendadas 100, SEO 100. LCP 1,2 s, TBT 0 ms, CLS 0 | [captura](docs/validation/pagespeed-movil.jpg) |

**Avisos opcionales de la Rich Results Test** ([captura](docs/validation/rich-results-test-avisos-producto.jpg)):

- `aggregateRating` y `review`: se omiten a propósito, porque no hay reseñas reales.
- `shippingDetails` y `hasMerchantReturnPolicy`: pensados para productos físicos; no aplican a un crucero.

**FAQPage:** Google [dejó de mostrar los resultados enriquecidos de FAQ en mayo de 2026](https://searchengineland.com/google-to-no-longer-support-faq-rich-results-476957) y la Rich Results Test ya no los informa. El marcado sigue siendo válido y se comprueba en el Schema Markup Validator, igual que `TouristTrip`.

## Cómo se traduce a HubSpot CMS

| Prototipo | HubSpot |
|---|---|
| `data/itinerary.json` | Tablas de HubDB (itinerarios, días y salidas) con páginas dinámicas |
| `scripts/build.mjs` | Plantilla HubL en un tema propio (CLI `hs`) |
| Acordeón de días y FAQ | Módulos personalizados con campos repetibles; el módulo de FAQ imprime el HTML y el JSON-LD |
| Title, meta, URL, canónico, sitemap y redirecciones | Ajustes nativos de página |
| Formulario de cotización de demostración | Formulario de HubSpot conectado al CRM, con workflows |
