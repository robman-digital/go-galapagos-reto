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

## Validación (después de publicar)

1. [Rich Results Test](https://search.google.com/test/rich-results): informa de Product snippet, Breadcrumb y FAQ. Google limita los resultados enriquecidos de FAQ desde 2023; el marcado sigue siendo válido.
2. [Schema Markup Validator](https://validator.schema.org/): valida `TouristTrip`, que no genera resultado enriquecido en Google.
3. [PageSpeed Insights](https://pagespeed.web.dev/): puntuaciones de SEO y accesibilidad.

Las capturas se guardarán en `docs/validation/`.

## Cómo se traduce a HubSpot CMS

| Prototipo | HubSpot |
|---|---|
| `data/itinerary.json` | Tablas de HubDB (itinerarios, días y salidas) con páginas dinámicas |
| `scripts/build.mjs` | Plantilla HubL en un tema propio (CLI `hs`) |
| Acordeón de días y FAQ | Módulos personalizados con campos repetibles; el módulo de FAQ imprime el HTML y el JSON-LD |
| Title, meta, URL, canónico, sitemap y redirecciones | Ajustes nativos de página |
| Formulario de cotización de demostración | Formulario de HubSpot conectado al CRM, con workflows |
