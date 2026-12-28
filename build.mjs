import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { renderPricing } from './render-pricing.mjs';
import { renderExperience } from './scripts/render-experience.mjs';
import { renderITServices } from './scripts/render-it-services.mjs';
import { itPages } from './scripts/it-services-data.mjs';

const output = 'dist';
rmSync(output, { recursive: true, force: true });
mkdirSync(output, { recursive: true });
const isPublic = name => /\.(html|css|js|png|jpe?g|webp|svg|gif|mp4|webm|pdf|xml|txt|ico)$/i.test(name);
for (const name of readdirSync('.')) {
  if (name === 'dist' || name === 'node_modules' || name === '.git' || name === '.vercel') continue;
  if (statSync(name).isDirectory()) {
    if (name === 'projects' || name === 'blog' || name === 'assets' || name === 'portfolio' || name === 'founder' || name === 'experience') cpSync(name, join(output, name), { recursive: true });
  } else if (isPublic(name)) {
    cpSync(name, join(output, name));
  }
}
const template = readFileSync('index.html','utf8');
const pricingData = JSON.parse(readFileSync('agency-pricing.json','utf8'));
if (!template.includes('<!-- PRICING_SERVER_RENDER -->')) throw new Error('Pricing placeholder missing from homepage');
const generated = template.replace('<!-- PRICING_SERVER_RENDER -->',renderPricing(pricingData));
writeFileSync(join(output,'index.html'),generated);
if (generated.includes('PRICING_SERVER_RENDER')) throw new Error('Pricing injection failed');

const required = [
 'index.html', 'agency.css', 'agency.js', 'founder/index.html', 'site.css', 'projects/index.html', 'blog/index.html',
 'portfolio/index.html', 'portfolio/portfolio.css', 'portfolio/portfolio.js',
 'experience/index.html', 'experience/digital-revolution/index.html', 'experience/peak-leads/index.html', 'experience/experience.css', 'experience/experience.js',
 'assets/home/chatbot-lead-qualification.webp', 'assets/home/website-app-maintenance.webp',
 'assets/blog/what-search-console-can-and-cannot-tell-you.webp',
 'assets/blog/algorithm-updates-vs-seo-fundamentals.webp',
 'assets/blog/organic-leads-start-with-the-page.webp',
 'assets/blog/ga4-event-is-not-always-a-lead.webp',
 'assets/blog/google-ads-after-the-click.webp',
 'assets/blog/lsa-is-also-a-customer-service-system.webp',
 'assets/blog/ai-does-not-replace-reviewing-code.webp',
 'assets/blog/wordpress-is-more-than-a-mockup.webp',
 'assets/blog/aura-check-daily-game-development.webp',

 'projects/turning-a-vision-into-reality/index.html',
 'projects/procom-redesign/index.html',
 'projects/how-i-start-an-seo-audit/index.html',
 'projects/lamile-resourcing-services/index.html',
 'projects/logic-lc/index.html',
 'projects/rc-premium-detailing/index.html',
 'projects/in-trade-crm/index.html',
 'blog/what-search-console-can-and-cannot-tell-you/index.html',
 'blog/algorithm-updates-vs-seo-fundamentals/index.html',
 'blog/organic-leads-start-with-the-page/index.html',
 'blog/ga4-event-is-not-always-a-lead/index.html',
 'blog/google-ads-after-the-click/index.html',
 'blog/lsa-is-also-a-customer-service-system/index.html',
 'blog/ai-does-not-replace-reviewing-code/index.html',
 'blog/wordpress-is-more-than-a-mockup/index.html',
 'blog/aura-check-daily-game-development/index.html',
 'Zachary-Clint-Swanepoel-CV-2026.pdf', 'zach profile.jpg',
];
renderExperience(output);
renderITServices(output, template);
required.push('it-services.css', 'it-services.js', 'payment-policy/index.html', ...itPages.flatMap(page => ['services/'+page.slug+'/index.html', 'assets/it-services/'+page.image+'.webp']));
required.push('experience/editorial.css', 'experience/projects.json');
for (const file of required) if (!existsSync(join(output,file))) throw new Error('Missing required public file: '+file);
const permittedProjects = new Set(["turning-a-vision-into-reality","procom-redesign","how-i-start-an-seo-audit","lamile-resourcing-services","logic-lc","rc-premium-detailing","in-trade-crm"]);
const projectDirectories = readdirSync(join(output, 'projects')).filter(name => statSync(join(output, 'projects', name)).isDirectory());
const unexpected = projectDirectories.filter(name => !permittedProjects.has(name));
if (unexpected.length) throw new Error('Unexpected case-study directories in static output: ' + unexpected.join(', '));
console.log('Verified '+required.length+' critical public files, including homepage, CV, projects and articles.');
console.log('Static output ready: '+output);
