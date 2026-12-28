import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { overview, services, itPages, servicePath } from './it-services-data.mjs';
import { renderPaymentPolicy, paymentPolicyPath } from './render-payment-policy.mjs';

const origin = 'https://www.localpresence360.com';
const company = 'Local Presence 360';
const escape = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const imagePath = page => '/assets/it-services/' + page.image + '.webp';
const enquiryPath = page => '/?inquiry=' + encodeURIComponent(page.slug) + '#contact';
const canonical = page => origin + servicePath(page.slug);
const cta = (page, text = 'Request a quote') => '<a class="pill" href="' + enquiryPath(page) + '"><i aria-hidden="true"></i>' + escape(text) + ' <span aria-hidden="true">↗</span></a>';
const related = {
  'it-support': ['computer-setup', 'it-maintenance', 'managed-it'],
  'computer-setup': ['network-solutions', 'it-support', 'it-consulting'],
  'network-solutions': ['it-support', 'it-maintenance', 'cybersecurity'],
  cybersecurity: ['it-maintenance', 'managed-it', 'it-consulting'],
  'it-maintenance': ['it-support', 'cybersecurity', 'managed-it'],
  'managed-it': ['it-support', 'it-maintenance', 'it-consulting'],
  'it-consulting': ['computer-setup', 'network-solutions', 'managed-it'],
};
const renderLink = service => '<a class="it-service-link" href="' + servicePath(service.slug) + '"><div><h3>' +
  escape(service.name) + '</h3><p>' + escape(service.summary) + '</p></div><span class="it-arrow" aria-hidden="true">↗</span></a>';

function breadcrumbs(page) {
  const entries = [
    { name:'Home', url:origin+'/' },
    { name:overview.name, url:canonical(overview) },
    ...(page === overview ? [] : [{ name:page.name, url:canonical(page) }]),
  ];
  return {
    '@type':'BreadcrumbList',
    itemListElement:entries.map((entry,i)=>({'@type':'ListItem',position:i+1,name:entry.name,item:entry.url})),
  };
}
function structuredData(page) {
  const url = canonical(page);
  const pageSchema = {'@type':page===overview?'CollectionPage':'WebPage','@id':url+'#webpage',url,name:page.title,description:page.description,inLanguage:'en-ZA',isPartOf:{'@type':'WebSite',name:company,url:origin+'/'}};
  const main = page === overview
    ? {'@type':'ItemList','@id':url+'#services',name:'IT services in Cape Town',itemListElement:services.map((s,i)=>({'@type':'ListItem',position:i+1,url:canonical(s),name:s.name}))}
    : {'@type':'Service','@id':url+'#service',name:page.name,serviceType:page.name,url,description:page.description,provider:{'@type':'Organization',name:company,url:origin+'/'},areaServed:{'@type':'City',name:'Cape Town',containedInPlace:{'@type':'Country',name:'South Africa'}},image:origin+imagePath(page)};
  pageSchema.mainEntity={'@id':main['@id']};
  return JSON.stringify({'@context':'https://schema.org','@graph':[pageSchema,main,breadcrumbs(page)]}).replace(/</g,'\\u003c');
}
function renderFaq(page) {
  return '<section class="it-section it-faq it-section--white" aria-labelledby="faq-title"><div><h2 id="faq-title">Frequently asked questions</h2></div><div class="it-faq-list">' +
    page.faqs.map(([q,a])=>'<details><summary>'+escape(q)+'</summary><p>'+escape(a)+'</p></details>').join('') +
    '</div></section>';
}
function renderProcess() {
  return '<section class="it-section" aria-labelledby="process-title"><div class="it-section-heading"><h2 id="process-title">How it works.</h2></div><div class="it-process">' +
    '<div><strong>Tell us what you need.</strong><p>Share the issue or requirements, devices, business location and any relevant background.</p></div>' +
    '<div><strong>Agree the scope and payment.</strong><p>We confirm suitability, availability, what is included and the cost. Accept your quote and pay the required deposit or advance payment to confirm your booking.</p></div>' +
    '<div><strong>Get practical help.</strong><p>We carry out the agreed work, discuss the outcome and invoice any remaining balance on completion.</p></div></div><p class="it-payment-note">Read our <a class="it-text-link" href="'+paymentPolicyPath+'">IT payment policy</a> for starting prices, deposits, booking terms and refunds.</p></section>';
}
function renderPage(page, header, footer) {
  const isOverview = page === overview;
  const title = page.title + ' | ' + company;
  const url = canonical(page);
  const crumbs = '<nav class="it-breadcrumb" aria-label="Breadcrumb"><a href="/">Home</a><span aria-hidden="true">/</span>' +
    (isOverview ? '<span aria-current="page">IT Services</span>' : '<a href="'+servicePath(overview.slug)+'">IT Services</a><span aria-hidden="true">/</span><span aria-current="page">'+escape(page.name)+'</span>')+'</nav>';
  const content = isOverview
    ? '<section class="it-section it-section--white" id="services" aria-labelledby="services-title"><div class="it-section-heading"><h2 id="services-title">Explore our IT services.</h2><p>Choose the service that fits your business, whether you need help with a single issue or ongoing technical support.</p></div><div class="it-service-grid">'+services.map(renderLink).join('')+'</div></section>'
    : '<section class="it-section it-section--white" aria-labelledby="benefits-title"><div class="it-section-heading"><h2 id="benefits-title">What we can help with.</h2><p>'+escape(page.heading)+'</p></div><div class="it-benefits">'+
      page.benefits.map(([heading,body])=>'<article class="it-benefit"><h3>'+escape(heading)+'</h3><p>'+escape(body)+'</p></article>').join('')+
      '</div><div class="it-scope"><strong>Scope of service</strong><p>'+escape(page.scope)+'</p></div></section>';
  const more = isOverview ? '' : '<section class="it-section it-related" aria-labelledby="related-title"><div class="it-section-heading"><h2 id="related-title">Related IT services.</h2><p><a class="it-text-link" href="'+servicePath(overview.slug)+'">View all IT services ↗</a></p></div><div class="it-service-grid">'+related[page.slug].map(slug=>renderLink(services.find(s=>s.slug===slug))).join('')+'</div></section>';
  return `<!doctype html>
<html lang="en-ZA">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#f5f5f2">
  <meta name="author" content="${company}">
  <title>${escape(title)}</title>
  <meta name="description" content="${escape(page.description)}">
  <link rel="canonical" href="${url}">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="${company}">
  <meta property="og:title" content="${escape(title)}">
  <meta property="og:description" content="${escape(page.description)}">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${origin+imagePath(page)}">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" href="/portfolio/assets/favicon.svg" type="image/svg+xml">
  <link rel="apple-touch-icon" href="/portfolio/assets/branding/apple-touch-icon.png">
  <link rel="preload" href="/portfolio/assets/fonts/instrument-600.ttf" as="font" type="font/ttf" crossorigin>
  <link rel="stylesheet" href="/agency-home.css">
  <link rel="stylesheet" href="/mega-menu.css">
  <link rel="stylesheet" href="/it-services.css">
  <script defer src="/mega-menu.js"></script>
  <script defer src="/it-services.js"></script>
  <script type="application/ld+json">${structuredData(page)}</script>
</head>
<body class="it-page">
<a class="skip" href="#main">Skip to main content</a>
${header}
<main class="it-main" id="main">
  ${crumbs}
  <section class="it-hero" aria-labelledby="page-title">
    <div class="it-hero-copy">
      <p class="it-service-name">${isOverview ? 'IT Support & Managed Services' : 'IT Services · Local Presence 360'}</p>
      <h1 id="page-title">${escape(isOverview?page.title:page.name)}</h1>
      <p class="it-intro">${escape(page.intro)}</p>
      <p class="it-coverage">${escape(page.coverage)}</p>
      <div class="it-actions">${cta(page)}<a class="it-text-link" href="${isOverview?'#services':servicePath(overview.slug)}">${isOverview?'Explore IT services':'All IT services'} ↗</a></div>
    </div>
    <figure class="it-image"><img src="${imagePath(page)}" width="1440" height="960" alt="${escape(page.alt)}" fetchpriority="high" decoding="async"></figure>
  </section>
  ${content}
  ${renderProcess()}
  ${renderFaq(page)}
  ${more}
  <section class="it-cta" aria-labelledby="cta-title"><div><h2 id="cta-title">Let’s get your IT working for you.</h2><p>Tell us what you need, where your business is based and whether on-site or remote help would suit you.</p></div>${cta(page,'Discuss your IT needs')}</section>
</main>
${footer}
</body>
</html>
`;
}

export function renderITServices(output, homepage) {
  // Share the real homepage navigation/footer so the look and links remain consistent.
  const header = homepage.match(/<header class="site-nav"[^>]*>[\s\S]*?<\/header>/)?.[0];
  const footer = homepage.match(/<footer class="footer"[^>]*>[\s\S]*?<\/footer>/)?.[0];
  if (!header || !footer) throw new Error('IT services require the existing site navigation and footer');
  renderPaymentPolicy(output, header, footer);
  for (const page of itPages) {
    const folder = join(output, 'services', page.slug);
    mkdirSync(folder, {recursive:true});
    writeFileSync(join(folder,'index.html'), renderPage(page, header, footer));
  }
}
