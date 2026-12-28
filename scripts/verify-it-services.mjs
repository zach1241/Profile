import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { dirname, extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { overview, services, itPages, servicePath } from './it-services-data.mjs';

const dist = resolve(dirname(fileURLToPath(import.meta.url)), '../dist');
const origin = 'https://www.localpresence360.com';
const read = path => readFileSync(path, 'utf8');
const home = read(join(dist, 'index.html'));
const sitemap = read(join(dist,'sitemap.xml'));
const attrs = markup => Object.fromEntries([...markup.matchAll(/([\w:-]+)\s*=\s*"([^"]*)"/g)].map(m=>[m[1],m[2]]));
const tags = html => [...html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '').matchAll(/<([a-z][\w:-]*)\b((?:"[^"]*"|'[^']*'|[^'">])*)>/gi)].map(m=>({tag:m[1].toLowerCase(),a:attrs(m[2])}));
const decode = value => value.replaceAll('&amp;','&');
function targetFor(url) {
  const path = resolve(dist, '.'+decodeURIComponent(url.pathname));
  assert.ok(path===dist||path.startsWith(dist+sep), 'Reference escapes static output');
  if(existsSync(path)&&statSync(path).isFile())return path;
  if(existsSync(join(path,'index.html')))return join(path,'index.html');
  return null;
}
let referenceCount=0;
const pageTitles=new Set();
assert.equal(services.length,7,'Exactly seven IT service categories are expected');
assert.equal((home.match(/class="service-card"/g)||[]).length,7,'Six existing carousel services plus one IT service expected');
for(const category of ['web','seo','ads','tech'])assert.ok(home.includes('data-price-tab="'+category+'"'),'Existing pricing category missing');
assert.ok(home.includes('data-mega="tech"')&&home.includes('data-select-category="tech"'),'Existing Automation & Care link must remain accessible');
assert.ok(home.includes('On-site IT support in Cape Town'),'Homepage must state on-site coverage');
assert.ok(home.includes('digital marketing and development services continue to serve businesses worldwide'),'Existing worldwide coverage must be preserved');
for(const page of itPages) {
  const url=new URL(servicePath(page.slug),origin);
  const target=targetFor(url);
  assert.ok(target,'Missing rendered service page '+url);
  const html=read(target);
  const elements=tags(html);
  assert.equal(elements.filter(e=>e.tag==='h1').length,1,'One H1 expected on '+url);
  const title=html.match(/<title>(.*?)<\/title>/)?.[1];
  assert.ok(title?.includes('Cape Town')&&!pageTitles.has(title),'Unique localised title required');
  pageTitles.add(title);
  assert.ok(html.includes('<link rel="canonical" href="'+url.href+'">'),'Canonical must match service URL');
  assert.ok(html.includes('name="description" content="')&&html.includes('property="og:image"'),'Missing SEO metadata');
  assert.ok(sitemap.includes('<loc>'+url.href+'</loc>'),'Page absent from sitemap');
  assert.ok(html.includes('Cape Town'),'Service area must be visible');
  assert.ok(html.includes('/?inquiry='+page.slug+'#contact'),'Service quote CTA missing');
  assert.ok(home.includes('data-it-inquiry="'+page.slug+'"'),'Service inquiry option missing');
  assert.ok(home.includes('href="'+servicePath(page.slug)+'"'),'Page not reachable from the homepage navigation');
  const ids=elements.filter(e=>e.a.id).map(e=>e.a.id);
  assert.equal(ids.length,new Set(ids).size,'Duplicate IDs on '+url);
  for(const {tag,a} of elements) {
    if(tag==='img')assert.ok('alt' in a&&a.width&&a.height,'Missing image alt/dimensions on '+url);
    for(const key of ['aria-controls','aria-labelledby'])for(const id of (a[key]||'').split(/\s+/).filter(Boolean))assert.ok(ids.includes(id),'ARIA target missing '+id);
    for(const value of [a.href,a.src].filter(Boolean)) {
      const ref=new URL(decode(value),url);
      if(!['http:','https:'].includes(ref.protocol)||ref.origin!==origin)continue;
      const file=targetFor(ref);
      assert.ok(file,'Broken local reference '+value+' from '+url);
      referenceCount++;
      if(ref.hash&&extname(file)==='.html')assert.ok(tags(read(file)).some(e=>e.a.id===decodeURIComponent(ref.hash.slice(1))),'Broken anchor '+value);
    }
  }
  const json=JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1]);
  assert.equal(json['@context'],'https://schema.org');
  assert.ok(json['@graph'].some(entity=>entity['@type']===(page===overview?'ItemList':'Service')));
  if(page===overview)for(const service of services)assert.ok(html.includes('class="it-service-link" href="'+servicePath(service.slug)+'"'),'Service missing from directory');
  else assert.ok(json['@graph'].find(e=>e['@type']==='Service').areaServed.name==='Cape Town','Service schema must target Cape Town');
  const image=join(dist,'assets/it-services',page.image+'.webp');
  assert.ok(existsSync(image)&&statSync(image).size<180_000,'Service image missing or exceeds 180KB');
}
assert.equal(new Set(services.map(s=>s.image)).size,7,'Seven separate service images expected');
console.log('IT service verification passed: eight pages, seven images, SEO and sitemap, local coverage, navigation, enquiry routing and '+referenceCount+' local references.');

// The payment policy must be discoverable before the customer commits to an IT booking.
const policyUrl = new URL('/payment-policy/',origin);
const policy = read(targetFor(policyUrl));
const policyElements = tags(policy);
assert.equal(policyElements.filter(e=>e.tag==='h1').length,1);
assert.ok(policy.includes('<link rel="canonical" href="'+policyUrl.href+'">'));
assert.ok(sitemap.includes('<loc>'+policyUrl.href+'</loc>'));
assert.ok(home.includes('href="/payment-policy/"'));
for(const page of itPages) {
  const html=read(targetFor(new URL(servicePath(page.slug),origin)));
  assert.ok(html.includes('class="it-text-link" href="/payment-policy/"'),'Missing in-context payment terms link for '+page.slug);
}
for(const term of ['From R250','From R450','From R500','From R1,250 / month','100% before the remote session','50% deposit; remaining 50% on completion','Monthly fee payable in advance','100% of the approved purchase cost','Deposits are not automatically forfeited','applicable South African law']) assert.ok(policy.includes(term),'Missing policy term: '+term);
assert.ok(policy.includes('/?inquiry=it-services#contact'));
const policyIds=policyElements.filter(e=>e.a.id).map(e=>e.a.id);
assert.equal(policyIds.length,new Set(policyIds).size,'Duplicate payment policy IDs');
for(const {a} of policyElements) {
  for(const key of ['aria-controls','aria-labelledby'])for(const id of (a[key]||'').split(/\s+/).filter(Boolean))assert.ok(policyIds.includes(id),'Missing policy ARIA target: '+id);
  for(const value of [a.href,a.src].filter(Boolean)){
    const ref=new URL(decode(value),policyUrl);
    if(!['http:','https:'].includes(ref.protocol)||ref.origin!==origin)continue;
    const file=targetFor(ref);
    assert.ok(file,'Broken policy link: '+value);
    if(ref.hash&&extname(file)==='.html')assert.ok(tags(read(file)).some(e=>e.a.id===decodeURIComponent(ref.hash.slice(1))),'Broken policy anchor '+value);
  }
}
console.log('IT payment policy verified: pricing, payment rules, booking CTA, sitemap, service links and anchor targets.');
