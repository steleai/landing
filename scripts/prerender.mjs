// Builds every public page as complete HTML, so that search engines and AI assistants that do not run JavaScript
// read the text and the links (SprintAct included) instead of an empty <div id="root">. Runs after the client
// build (dist/) and the server build of src/entry-server.tsx (dist-ssr/); the browser then hydrates the same markup.
// Each page gets its own title, description, canonical URL and social tags; the home page also carries the
// company's structured data. It writes sitemap.xml, adds it to robots.txt and builds 404.html for GitHub Pages.
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import path from 'node:path';

const ORIGIN = 'https://stele.it.com';

// Public pages. Folder pages end with a slash: GitHub Pages serves dist/<page>/index.html at /<page>/ and
// redirects /<page> there, so that is the canonical address.
const PAGES = [
  {
    route: '/',
    title: "Stele, l'intelligenza artificiale per chi lavora con il diritto",
    description:
      "Stele è una società legal tech di Bergamo. Sviluppa SprintAct, software di ricerca giuridica in cui ogni risposta dell'AI si può verificare sulle fonti.",
  },
  {
    route: '/lavora-con-noi/',
    title: 'Legal Product Specialist | Stele',
    description:
      'Stele cerca un professionista del settore legale per costruire SprintAct, la piattaforma di ricerca giuridica per avvocati, a fianco dei fondatori.',
  },
  {
    route: '/legal/',
    title: 'Note legali · Stele',
    description: "Dati societari di Stele S.r.l. ai sensi dell'art. 2250 del Codice civile.",
  },
  {
    route: '/privacy-candidati/',
    title: 'Privacy candidati · Stele',
    description: 'Informativa sul trattamento dei dati personali di chi si candida a una posizione aperta in Stele S.r.l.',
  },
];

const NOT_FOUND = {
  route: '/404/',
  title: 'Pagina non trovata · Stele',
  description: 'La pagina cercata non esiste.',
};

// The company as stated in the legal notice and the footer. It mirrors the structured data on sprintact.eu, which
// names Stele S.r.l. with this site as its address and SprintAct as its brand.
const ORGANIZATION = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': `${ORIGIN}/#organization`,
      name: 'Stele S.r.l.',
      legalName: 'Stele S.r.l.',
      url: `${ORIGIN}/`,
      logo: `${ORIGIN}/stele-logo-horizontal-01.png`,
      sameAs: ['https://www.linkedin.com/company/steleai/', 'https://github.com/steleai'],
      vatID: 'IT04953820166',
      email: 'info@stele.it.com',
      address: {
        '@type': 'PostalAddress',
        streetAddress: 'Via per Curnasco 52',
        postalCode: '24127',
        addressLocality: 'Bergamo',
        addressRegion: 'BG',
        addressCountry: 'IT',
      },
      brand: { '@type': 'Brand', name: 'SprintAct', url: 'https://sprintact.eu' },
    },
    {
      '@type': 'WebSite',
      '@id': `${ORIGIN}/#website`,
      name: 'Stele',
      url: `${ORIGIN}/`,
      inLanguage: 'it-IT',
      publisher: { '@id': `${ORIGIN}/#organization` },
    },
  ],
};

const escapeHtml = (text) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// `<` is escaped so the data cannot close the script element.
const jsonLd = (data) =>
  `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`;

function replaceOnce(html, pattern, replacement, what) {
  const matches = html.match(new RegExp(pattern.source, 'g')) ?? [];
  if (matches.length !== 1) throw new Error(`index.html must contain exactly one ${what}, found ${matches.length}`);
  return html.replace(pattern, replacement);
}

function pageHtml(template, page, markup, { indexable, structuredData }) {
  const url = `${ORIGIN}${page.route}`;
  const title = escapeHtml(page.title);
  const description = escapeHtml(page.description);
  let html = template;
  html = replaceOnce(html, /<title>[\s\S]*?<\/title>/, `<title>${title}</title>`, '<title>');
  html = replaceOnce(html, /<meta name="description"[\s\S]*?\/>/, `<meta name="description" content="${description}" />`, 'meta description');
  html = replaceOnce(html, /<meta property="og:title"[\s\S]*?\/>/, `<meta property="og:title" content="${title}" />`, 'og:title');
  html = replaceOnce(
    html,
    /<meta property="og:description"[\s\S]*?\/>/,
    `<meta property="og:description" content="${description}" />`,
    'og:description',
  );
  const head = [
    indexable ? `<link rel="canonical" href="${url}" />` : '<meta name="robots" content="noindex" />',
    indexable ? `<meta property="og:url" content="${url}" />` : '',
    `<meta property="og:image" content="${ORIGIN}/stele-logo-horizontal-01.png" />`,
    '<meta name="twitter:card" content="summary" />',
    structuredData ? jsonLd(structuredData) : '',
  ]
    .filter(Boolean)
    .join('\n  ');
  html = replaceOnce(html, /<\/head>/, `  ${head}\n</head>`, '</head>');
  return replaceOnce(html, /<div id="root"><\/div>/, `<div id="root">${markup}</div>`, 'empty root');
}

async function write(file, content) {
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, content);
}

const template = await readFile('dist/index.html', 'utf8');
const { render } = await import(pathToFileURL(path.resolve('dist-ssr/entry-server.js')).href);

for (const page of PAGES) {
  const html = pageHtml(template, page, render(page.route), {
    indexable: true,
    structuredData: page.route === '/' ? ORGANIZATION : null,
  });
  await write(path.join('dist', page.route, 'index.html'), html);
}
await write('dist/404.html', pageHtml(template, NOT_FOUND, render(NOT_FOUND.route), { indexable: false, structuredData: null }));

const sitemap = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...PAGES.map((page) => `  <url><loc>${ORIGIN}${page.route}</loc></url>`),
  '</urlset>',
  '',
].join('\n');
await write('dist/sitemap.xml', sitemap);

const robots = await readFile('dist/robots.txt', 'utf8');
await write('dist/robots.txt', `${robots.trimEnd()}\n\nSitemap: ${ORIGIN}/sitemap.xml\n`);

// The server bundle is only a build tool: it must not be published.
await rm('dist-ssr', { recursive: true, force: true });
console.log(`prerendered ${PAGES.length} pages, 404.html and sitemap.xml`);
