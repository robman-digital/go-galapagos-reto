// Builds static HTML + JSON-LD from data/itinerary.json (single source of truth,
// the same idea as a HubDB table feeding a HubSpot template).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { mapSvg, favicon } from './art.mjs';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(root, 'public');
const data = JSON.parse(fs.readFileSync(path.join(root, 'data/itinerary.json'), 'utf8'));
const css = fs.readFileSync(path.join(root, 'src/styles.css'), 'utf8').replace(/\n/g, '');
const { site, page, home, trip, days, faq, departures } = data;

const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const base = (process.env.SITE_URL || (vercelHost ? `https://${vercelHost}` : site.defaultUrl)).replace(/\/$/, '');
const url = (p) => base + p;
const pageUrl = url(page.path);
const heroJpg = '/assets/img/bartolome-island-pinnacle-rock-galapagos-1200.jpg';
const mapFile = '/assets/img/8-day-western-galapagos-route-map.svg';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const money = (n) => `US$${n.toLocaleString('en-US')}`;
const longDate = (d) => new Date(d + 'T12:00:00Z').toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
const list = (items, cls = '') => `<ul${cls ? ` class="${cls}"` : ''}>${items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>`;

const src = (p, w) => `/assets/img/${p.id}-${w}.webp`;
const srcset = (p) => p.widths.map((w) => `${src(p, w)} ${w}w`).join(', ');
const photo = (key, sizes, attrs = 'loading="lazy" decoding="async"') => {
  const p = data.photos[key];
  return `<img src="${src(p, p.widths[0])}" srcset="${srcset(p)}" sizes="${sizes}" width="${p.widths.at(-1)}" height="${p.height}" alt="${esc(p.alt)}" ${attrs}>`;
};
const credits = `<details class="credits"><summary>Photo credits</summary><ul>${Object.values(data.photos).map(({ credit: c }) =>
  `<li><a href="${c.source}">${esc(c.title)}</a> by ${esc(c.artist)}, <a href="${c.licenseUrl}">${c.license}</a>, via Wikimedia Commons. Resized.</li>`).join('')}</ul></details>`;

// ---------- structured data ----------
const orgId = url('/#organization');
const tripId = pageUrl + '#trip';
const productId = pageUrl + '#product';
const crumbs = [['Home', '/'], ['Itineraries', '/itineraries/'], [trip.name, page.path]];
const offer = {
  '@type': 'Offer', url: pageUrl, price: trip.priceFrom, priceCurrency: trip.currency,
  validFrom: site.lastUpdated, priceValidUntil: trip.priceValidUntil, availability: 'https://schema.org/InStock', seller: { '@id': orgId }
};
const graph = [
  { '@type': 'Organization', '@id': orgId, name: site.brand, url: site.brandUrl },
  { '@type': 'WebPage', '@id': pageUrl, url: pageUrl, name: page.title, description: page.description, inLanguage: 'en-US',
    dateModified: site.lastUpdated, breadcrumb: { '@id': pageUrl + '#breadcrumb' }, mainEntity: { '@id': productId }, publisher: { '@id': orgId } },
  { '@type': 'BreadcrumbList', '@id': pageUrl + '#breadcrumb',
    itemListElement: crumbs.map(([name, p], i) => ({ '@type': 'ListItem', position: i + 1, name, item: url(p) })) },
  { '@type': 'Product', '@id': productId, name: trip.name, description: page.description, image: [url(heroJpg)],
    sku: 'GEORGE-8D-WEST', category: 'Galapagos expedition cruise', brand: { '@type': 'Brand', name: site.ship }, offers: offer },
  { '@type': 'TouristTrip', '@id': tripId, name: trip.name, description: page.lead, url: pageUrl, image: url(heroJpg),
    touristType: ['Adult travelers 35+', 'Wildlife enthusiasts', 'Luxury expedition cruisers'],
    provider: { '@id': orgId }, offers: offer,
    itinerary: { '@type': 'ItemList', numberOfItems: days.length,
      itemListElement: days.map((d, i) => ({ '@type': 'ListItem', position: i + 1,
        item: { '@type': 'TouristAttraction', name: `Day ${i + 1}: ${d.title}`, description: `${d.morning} ${d.afternoon}`,
          containsPlace: d.sites.map((s) => ({ '@type': 'Place', name: s })) } })) } },
  { '@type': 'FAQPage', '@id': pageUrl + '#faq-schema',
    mainEntity: faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) }
];
const jsonld = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }, null, 1).replace(/</g, '\\u003c');

// ---------- shared layout ----------
function layout({ title, description, canonical, robots = 'index, follow, max-image-preview:large', body, schema = '', preload = '' }) {
  return `<!doctype html>
<html lang="en-US">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="robots" content="${robots}">
<link rel="canonical" href="${canonical}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(site.ship)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${url(heroJpg)}">
<meta property="og:image:alt" content="${esc(page.heroAlt)}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/assets/img/favicon.svg" type="image/svg+xml">
${preload}<style>${css}</style>
${schema}</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<aside class="notice" aria-label="Prototype notice"><div class="wrap"><p>Prototype for a technical assessment. The M/V Galapagos George, its dates and prices are fictional.</p></div></aside>
<header class="site-header"><div class="bar">
<a class="logo" href="/">${esc(site.ship)}</a>
<nav aria-label="Main"><ul><li><a href="${page.path}">8 day cruise</a></li><li><a href="${page.path}#itinerary">Itinerary</a></li><li><a href="${page.path}#faq">FAQ</a></li><li><a class="nav-cta" href="/request-a-quote/" data-cta="header">Request a quote</a></li></ul></nav>
</div></header>
${body}
<footer><div class="wrap">
<p>${esc(site.ship)} · Operated by ${esc(site.brand)} (fictional ship, prototype).</p>
<nav aria-label="Footer"><a href="/the-ship/">The ship</a> · <a href="/the-ship/cabins/">Cabins</a> · <a href="/itineraries/">Itineraries</a> · <a href="/departures-and-rates/">Rates</a> · <a href="/blog/best-time-to-visit-galapagos/">Best time to visit Galapagos</a> · <a href="/blog/galapagos-cruise-for-seniors/">Galapagos cruise for seniors</a> · <a href="/blog/how-to-choose-a-galapagos-cruise/">How to choose a Galapagos cruise</a> · <a href="${site.brandUrl}">${esc(site.brand)}</a></nav>
${credits}
</div></footer>
<script src="/assets/js/main.js" defer></script>
</body>
</html>
`;
}
const crumbNav = (items) => `<nav class="crumbs" aria-label="Breadcrumb"><ol>${items.map(([n, p], i) =>
  i === items.length - 1 ? `<li><span aria-current="page">${esc(n)}</span></li>` : `<li><a href="${p}">${esc(n)}</a></li>`).join('')}</ol></nav>`;

// ---------- itinerary page ----------
const regions = [...new Set(days.map((d) => d.region))];
const dayHtml = days.map((d, i) => `<details class="day" id="day-${i + 1}" data-region="${esc(d.region)}"${i === 0 ? ' open' : ''}>
<summary><h3>Day ${i + 1}: ${esc(d.title)} <span class="meta">${d.weekday} · Activity level: ${esc(d.level)}</span></h3></summary>
<div class="body"><dl>
<dt>Morning</dt><dd>${esc(d.morning)}</dd>
<dt>Afternoon</dt><dd>${esc(d.afternoon)}</dd>
<dt>Visitor sites</dt><dd>${esc(d.sites.join(', '))}</dd>
<dt>Activities</dt><dd>${list(d.activities, 'chips')}</dd>
<dt>Wildlife to look for</dt><dd>${list(d.wildlife, 'chips')}</dd>
</dl></div></details>`).join('\n');

const itineraryBody = `<main id="main">
<section class="hero-section">
<div class="hero">
${photo('hero', '100vw', 'fetchpriority="high"')}
<div class="hero-text">
<h1>${esc(page.h1)}</h1>
<p>${esc(page.lead)}</p>
<p class="actions"><a class="btn" href="/request-a-quote/" data-cta="hero">Request a quote</a> <a class="btn btn-light" href="#itinerary">See the day-by-day route</a></p>
</div>
</div>
<div class="wrap">
<dl class="tripbar">
<div><dt>Duration</dt><dd>${esc(trip.duration)}</dd></div>
<div><dt>Departures</dt><dd>${esc(trip.departs)}</dd></div>
<div><dt>Activity level</dt><dd>${esc(trip.activityLevel)}</dd></div>
<div class="price"><dt>From</dt><dd><strong>${money(trip.priceFrom)}</strong> ${esc(trip.priceNote)}</dd></div>
</dl>
${crumbNav(crumbs)}
<nav aria-label="On this page"><ul class="toc"><li><a href="#overview">Overview</a></li><li><a href="#itinerary">Itinerary</a></li><li><a href="#included">What's included</a></li><li><a href="#dates">Dates and rates</a></li><li><a href="#faq">FAQ</a></li></ul></nav>
</div>
</section>

<section id="overview"><div class="wrap">
<div class="split">
<div>
<h2>Western Galapagos route overview</h2>
<p>The western islands are the youngest and most volcanically active part of the archipelago. Cold currents rise here and feed penguins, flightless cormorants and sea turtles. This route spends most of the week around Fernandina and Isabela, with an easy start and finish on Santa Cruz.</p>
<p>${esc(trip.guests)}.</p>
</div>
<img class="map" src="${mapFile}" width="800" height="500" loading="lazy" alt="Route map of the 8-day cruise: Santa Cruz, Santiago, Fernandina, Isabela, Puerto Villamil, Puerto Ayora and North Seymour">
</div>
<div class="bento">
<figure class="wide">${photo('bay', '(min-width: 56rem) 44rem, 100vw')}</figure>
<figure>${photo('booby', '(min-width: 56rem) 22rem, 100vw')}</figure>
<div class="wide panel">${list(data.highlights)}</div>
<figure>${photo('penguin', '(min-width: 56rem) 22rem, 100vw')}</figure>
</div>
</div></section>

<section id="itinerary" class="band"><div class="wrap pinned">
<div class="aside">
<h2>Day-by-day itinerary</h2>
<p>Visitor sites are regulated by the Galapagos National Park and may change.</p>
<figure>${photo('tortoise', '(min-width: 56rem) 24rem, 100vw')}</figure>
</div>
<div>
<div class="controls" data-controls hidden role="group" aria-label="Itinerary controls">
<button type="button" data-filter="all" aria-pressed="true">All islands</button>
${regions.map((r) => `<button type="button" data-filter="${esc(r)}" aria-pressed="false">${esc(r)}</button>`).join('\n')}
<button type="button" data-expand>Expand all days</button>
<p class="sr-status" data-status role="status"></p>
</div>
${dayHtml}
</div>
</div></section>

<section id="included"><div class="wrap">
<h2>What's included in your cruise</h2>
<div class="cols">
<div><h3>Included</h3>${list(data.included)}</div>
<div><h3>Not included</h3>${list(data.notIncluded)}</div>
</div>
<p>Compare <a href="/the-ship/cabins/">cabins aboard the ${esc(site.ship)}</a>.</p>
</div></section>

<section id="dates" class="band"><div class="wrap">
<h2>2027 departure dates and rates</h2>
<div class="table-wrap"><table>
<caption>Fictional sample fares per person, double occupancy, Junior Suite.</caption>
<thead><tr><th scope="col">Departure</th><th scope="col">Season</th><th scope="col">From</th></tr></thead>
<tbody>${departures.map((d) => `<tr><th scope="row"><time datetime="${d.date}">${longDate(d.date)}</time></th><td>${esc(d.season)}</td><td>${money(d.price)}</td></tr>`).join('')}</tbody>
</table></div>
<p><a href="/departures-and-rates/">See all departures and what shapes the cost of a Galapagos cruise</a>.</p>
</div></section>

<section id="faq"><div class="wrap narrow">
<h2>8 day Galapagos cruise FAQ</h2>
${faq.map((f) => `<details><summary><h3>${esc(f.q)}</h3></summary><div class="body"><p>${esc(f.a)}</p></div></details>`).join('\n')}
</div></section>

<div class="cta-band">
${photo('sunset', '100vw')}
<div>
<h2>Plan your western Galapagos voyage</h2>
<p>Tell us your preferred month and group size. A cruise specialist replies with cabins and current rates.</p>
<p><a class="btn" href="/request-a-quote/" data-cta="after-faq">Request a quote</a></p>
</div>
</div>

<section id="related"><div class="wrap">
<h2>Keep planning</h2>
<ul class="related">
<li><a href="/itineraries/">Compare the best Galapagos cruise itineraries</a></li>
<li><a href="/blog/best-time-to-visit-galapagos/">Find the best time to visit Galapagos</a></li>
<li><a href="/blog/galapagos-cruise-for-seniors/">Choose a Galapagos cruise for seniors</a></li>
</ul>
</div></section>
</main>
<div class="sticky-cta"><p><strong>From ${money(trip.priceFrom)}</strong> · 8 days</p><a class="btn" href="/request-a-quote/" data-cta="sticky">Request a quote</a></div>`;

// ---------- home page ----------
const homeBody = `<main id="main">
<section class="hero-section">
<div class="hero">
${photo('sunset', '100vw', 'fetchpriority="high"')}
<div class="hero-text">
<h1>${esc(home.h1)}</h1>
<p>${esc(home.lead)}</p>
<p class="actions"><a class="btn" href="${page.path}" data-cta="home-hero">See the 8 day itinerary</a> <a class="btn btn-light" href="/request-a-quote/">Request a quote</a></p>
</div>
</div>
</section>

<section id="ship"><div class="wrap">
<div class="split">
<div>
<h2>Expedition travel at an unhurried pace</h2>
<p>The M/V Galapagos George is built around the islands outside: two guided excursions a day, a choice of activity levels and naturalist guides who lead small groups ashore.</p>
<p><a href="/the-ship/">Discover the ship</a> or <a href="/the-ship/cabins/">compare cabins and suites</a>.</p>
</div>
<img class="map" src="${mapFile}" width="800" height="500" loading="lazy" alt="Route map of the western Galapagos islands visited on the 8-day cruise">
</div>
<div class="bento">
<div class="wide panel">${list(data.highlights)}</div>
<figure>${photo('tortoise', '(min-width: 56rem) 22rem, 100vw')}</figure>
<figure class="wide">${photo('bay', '(min-width: 56rem) 44rem, 100vw')}</figure>
<figure>${photo('penguin', '(min-width: 56rem) 22rem, 100vw')}</figure>
</div>
</div></section>

<section id="featured" class="band"><div class="wrap split">
<figure class="feature">${photo('hero', '(min-width: 56rem) 34rem, 100vw')}</figure>
<div>
<h2>${esc(trip.name)}</h2>
<p>${esc(page.lead)}</p>
<p>${esc(trip.duration)}. ${esc(trip.departs)}. From ${money(trip.priceFrom)} ${esc(trip.priceNote)}.</p>
<p><a class="btn" href="${page.path}" data-cta="home-featured">View the day-by-day route</a></p>
</div>
</div></section>

<section id="planning"><div class="wrap">
<h2>Plan your Galapagos cruise</h2>
<ul class="related">
<li><a href="/departures-and-rates/">Check Galapagos cruise cost and departures</a></li>
<li><a href="/blog/best-time-to-visit-galapagos/">Find the best time to visit Galapagos</a></li>
<li><a href="/blog/galapagos-cruise-for-seniors/">Choose a Galapagos cruise for seniors</a></li>
</ul>
</div></section>

<div class="cta-band">
<div>
<h2>Tell us when you want to sail</h2>
<p>Share your preferred month and group size to receive cabins and current rates.</p>
<p><a class="btn" href="/request-a-quote/" data-cta="home-end">Request a quote</a></p>
</div>
</div>
</main>
<div class="sticky-cta"><p><strong>From ${money(trip.priceFrom)}</strong> · 8 days</p><a class="btn" href="/request-a-quote/" data-cta="sticky">Request a quote</a></div>`;
const homeJsonld = JSON.stringify({ '@context': 'https://schema.org', '@graph': [
  { '@type': 'Organization', '@id': orgId, name: site.brand, url: site.brandUrl },
  { '@type': 'WebSite', '@id': url('/#website'), url: url('/'), name: site.ship, inLanguage: 'en-US', publisher: { '@id': orgId } },
  { '@type': 'WebPage', '@id': url('/'), url: url('/'), name: home.title, description: home.description, inLanguage: 'en-US',
    dateModified: site.lastUpdated, isPartOf: { '@id': url('/#website') } }
] }, null, 1).replace(/</g, '\\u003c');

// ---------- supporting pages (placeholders of the planned architecture, noindex) ----------
const stubs = [
  ['/the-ship/', 'The Ship | M/V Galapagos George', 'The M/V Galapagos George', 'Planned ship overview: decks, amenities, crew and safety.'],
  ['/the-ship/cabins/', 'Cabins | M/V Galapagos George', 'Cabins and Suites', 'Planned cabins page with sizes, decks and occupancy.'],
  ['/itineraries/', 'Galapagos Cruise Itineraries | M/V George', 'Best Galapagos Cruise Itinerary Options', 'Planned itineraries hub, targeting "best galapagos cruise itinerary".'],
  ['/departures-and-rates/', 'Departures and Rates | M/V Galapagos George', 'Galapagos Cruise Cost, Departures and Rates', 'Planned rates page, targeting "galapagos cruise cost".'],
  ['/blog/best-time-to-visit-galapagos/', 'Best Time to Visit Galapagos: A Month-by-Month Guide', 'Best Time to Visit Galapagos: A Month-by-Month Guide', 'Planned blog article.'],
  ['/blog/galapagos-cruise-for-seniors/', 'Best Galapagos Cruise for Seniors: Comfort and Pace', 'Best Galapagos Cruise for Seniors: Comfort and Pace', 'Planned blog article.'],
  ['/blog/how-to-choose-a-galapagos-cruise/', 'Best Galapagos Cruises: How to Choose the Right One', 'Best Galapagos Cruises: How to Choose the Right One', 'Planned blog article.'],
  ['/request-a-quote/', 'Request a Quote | M/V Galapagos George', 'Request a Quote', 'Demo form. In HubSpot this would be a native form connected to the CRM.']
];
const quoteForm = `<form data-quote-form>
<label>Full name<input name="name" autocomplete="name" required></label>
<label>Email<input name="email" type="email" autocomplete="email" required></label>
<label>Preferred month<select name="month"><option>February 2027</option><option>May 2027</option><option>August 2027</option><option>November 2027</option></select></label>
<label>Travelers<input name="travelers" type="number" min="1" max="20" value="2"></label>
<button class="btn" type="submit">Send request</button>
<p data-result role="status"></p>
</form>`;

// ---------- write ----------
fs.rmSync(out, { recursive: true, force: true });
const write = (rel, content) => {
  const file = path.join(out, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content);
};
write(page.path + 'index.html', layout({ title: page.title, description: page.description, canonical: pageUrl, body: itineraryBody,
  preload: `<link rel="preload" as="image" imagesrcset="${srcset(data.photos.hero)}" imagesizes="100vw" fetchpriority="high">\n`,
  schema: `<script type="application/ld+json">\n${jsonld}\n</script>\n` }));
write('index.html', layout({ title: home.title, description: home.description, canonical: url('/'), body: homeBody,
  preload: `<link rel="preload" as="image" imagesrcset="${srcset(data.photos.sunset)}" imagesizes="100vw" fetchpriority="high">\n`,
  schema: `<script type="application/ld+json">\n${homeJsonld}\n</script>\n` }));
for (const [p, title, h1, note] of stubs) {
  write(p + 'index.html', layout({ title, description: note, canonical: url(p), robots: 'noindex, follow',
    body: `<main id="main" class="wrap stub">${crumbNav([['Home', '/'], [h1, p]])}
<section class="hero-section"><h1>${esc(h1)}</h1><p>${esc(note)}</p>${p === '/request-a-quote/' ? quoteForm : ''}
<p><a href="${page.path}">View the 8 day Galapagos cruise: Western Islands</a></p></section></main>` }));
}
write('assets/js/main.js', fs.readFileSync(path.join(root, 'src/main.js'), 'utf8'));
write(mapFile, mapSvg);
write('assets/img/favicon.svg', favicon);
for (const f of fs.readdirSync(path.join(root, 'src/img'))) write('assets/img/' + f, fs.readFileSync(path.join(root, 'src/img', f)));
write('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${url('/sitemap.xml')}\n`);
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n<url><loc>${url('/')}</loc><lastmod>${site.lastUpdated}</lastmod></url>\n<url><loc>${pageUrl}</loc><lastmod>${site.lastUpdated}</lastmod></url>\n</urlset>\n`);

// ---------- guard rails ----------
const checks = [
  ['title 50-60 chars', page.title.length >= 50 && page.title.length <= 60, page.title.length],
  ['description 140-155 chars', page.description.length >= 140 && page.description.length <= 155, page.description.length],
  ['8 days', days.length === 8, days.length],
  ['6-8 FAQ', faq.length >= 6 && faq.length <= 8, faq.length],
  ['home title 50-60 chars', home.title.length >= 50 && home.title.length <= 60, home.title.length],
  ['home description 140-155 chars', home.description.length >= 140 && home.description.length <= 155, home.description.length],
  ['home one H1', (homeBody.match(/<h1/g) || []).length === 1, (homeBody.match(/<h1/g) || []).length],
  ['one H1', (itineraryBody.match(/<h1/g) || []).length === 1, (itineraryBody.match(/<h1/g) || []).length]
];
for (const [name, ok, value] of checks) console.log(`${ok ? 'OK ' : 'FAIL'} ${name} (${value})`);
console.log('Base URL:', base);
if (checks.some((c) => !c[1])) process.exit(1);
