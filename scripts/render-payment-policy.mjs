import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

export const paymentPolicyPath = '/payment-policy/';
const origin = 'https://www.localpresence360.com';
const rules = [
  ['Remote IT support', 'From R250', '100% before the remote session.'],
  ['On-site IT support & troubleshooting', 'From R450', '50% deposit; remaining 50% on completion.'],
  ['Computer & office setup', 'From R450 per setup', '50% deposit; remaining 50% on completion.'],
  ['Wi-Fi & networking', 'From R450', '50% deposit; remaining 50% on completion.'],
  ['Basic cybersecurity review', 'From R500', '50% deposit; remaining 50% on completion.'],
  ['Managed IT support', 'From R1,250 / month', 'Monthly fee payable in advance.'],
  ['Hardware, software & third-party purchases', 'Agreed separately', '100% of the approved purchase cost before ordering.'],
  ['Other IT maintenance & consulting', 'Tailored quote', 'Payment schedule agreed in writing before work starts.'],
];

export function renderPaymentPolicy(output, header, footer) {
  const folder = join(output, 'payment-policy');
  mkdirSync(folder, {recursive:true});
  const url = origin + paymentPolicyPath;
  const title = 'IT Service Payment Policy | Local Presence 360';
  const description = 'Understand our Cape Town IT service payment terms, starting prices, deposits, remote support, monthly billing, cancellations and refunds.';
  const rows = rules.map(([service, price, terms]) => `<tr><th scope="row">${service.replaceAll('&', '&amp;')}</th><td>${price}</td><td>${terms}</td></tr>`).join('\n');
  const schema = JSON.stringify({'@context':'https://schema.org','@type':'WebPage',name:title,description,url,inLanguage:'en-ZA',isPartOf:{'@type':'WebSite',name:'Local Presence 360',url:origin+'/'}});
  writeFileSync(join(folder, 'index.html'), `<!doctype html>
<html lang="en-ZA">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#f5f5f2">
  <title>${title}</title>
  <meta name="description" content="${description}">
  <link rel="canonical" href="${url}">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="Local Presence 360">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${description}">
  <meta property="og:url" content="${url}">
  <link rel="icon" href="/portfolio/assets/favicon.svg" type="image/svg+xml">
  <link rel="apple-touch-icon" href="/portfolio/assets/branding/apple-touch-icon.png">
  <link rel="preload" href="/portfolio/assets/fonts/instrument-600.ttf" as="font" type="font/ttf" crossorigin>
  <link rel="stylesheet" href="/agency-home.css">
  <link rel="stylesheet" href="/mega-menu.css">
  <link rel="stylesheet" href="/it-services.css">
  <script defer src="/mega-menu.js"></script>
  <script defer src="/it-services.js"></script>
  <script type="application/ld+json">${schema}</script>
</head>
<body class="it-page">
<a class="skip" href="#main">Skip to main content</a>
${header}
<main id="main" class="it-main">
  <nav class="it-breadcrumb" aria-label="Breadcrumb"><a href="/">Home</a><span aria-hidden="true">/</span><a href="/services/it-services/">IT Services</a><span aria-hidden="true">/</span><span aria-current="page">Payment policy</span></nav>
  <section class="it-policy-hero" aria-labelledby="page-title">
    <div>
      <h1 id="page-title">Payment policy.</h1>
      <p>Clear pricing and payment terms before we start. This policy applies to our IT services, including on-site support in Cape Town and remote assistance.</p>
      <p class="it-policy-scope">Amounts are in South African rand (ZAR). Website, marketing and other non-IT projects retain their own agreed payment terms.</p>
    </div>
    <nav class="it-policy-nav" aria-label="On this page">
      <a href="#payment-terms">Payment terms by service <span aria-hidden="true">↘</span></a>
      <a href="#booking">Quotes &amp; bookings <span aria-hidden="true">↘</span></a>
      <a href="#additional-costs">Additional costs <span aria-hidden="true">↘</span></a>
      <a href="#cancellations">Cancellations &amp; refunds <span aria-hidden="true">↘</span></a>
    </nav>
  </section>
  <section class="it-section it-section--white" id="payment-terms" aria-labelledby="terms-title">
    <div class="it-section-heading"><h2 id="terms-title">What you pay, and when.</h2><p>These are starting prices for standard services. Your written quote confirms the total charge and payment schedule before you accept.</p></div>
    <table class="it-policy-table">
      <thead><tr><th scope="col">Service</th><th scope="col">Starting price</th><th scope="col">Payment terms</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <div class="it-scope"><strong>Deposits count towards your total.</strong><p>A 50% deposit is part of the agreed service fee, not an additional booking charge. For example, on a R450 quote, the service deposit is R225 and the remaining R225 is due on completion. Separately approved purchase costs are handled as described below.</p></div>
  </section>
  <section class="it-section it-policy-section" id="booking" aria-labelledby="booking-title">
    <h2 id="booking-title">Quotes &amp; bookings.</h2>
    <div class="it-policy-copy">
      <ol>
        <li><strong>Tell us what you need.</strong> We discuss the problem and confirm whether on-site or remote assistance is suitable. Any paid diagnostic or assessment fee is disclosed before it is booked.</li>
        <li><strong>Review your quote.</strong> We provide the agreed scope, price, any call-out or travel fees, included services and payment requirements in writing before you commit.</li>
        <li><strong>Accept and pay.</strong> Once you accept the quote, we send the payment instructions. For services requiring advance payment or a deposit, the booking is confirmed after the required payment is verified.</li>
        <li><strong>Complete the agreed work.</strong> We explain the work performed and any outstanding issues. The remaining agreed service balance is due on completion of the agreed work, with an invoice or receipt provided.</li>
      </ol>
      <p>For troubleshooting, the agreed scope may be diagnostic work rather than a guaranteed repair. We explain this before the booking. For recurring managed IT support, payment is due before each agreed service period begins.</p>
    </div>
  </section>
  <section class="it-section it-section--white it-policy-section" id="additional-costs" aria-labelledby="costs-title">
    <h2 id="costs-title">No unexpected costs.</h2>
    <div class="it-policy-copy">
      <p>Replacement parts, hardware, software licences, subscriptions, additional labour and travel outside the agreed scope are not automatically included in the starting prices.</p>
      <p>We explain any additional work or purchases and their costs, obtain your approval in writing, and confirm the revised quote and payment requirements before proceeding. Approved third-party purchase costs must be paid in full before we place the order on your behalf.</p>
      <p>If a third-party issue, specialist repair or additional equipment is needed, we will explain the options before you decide how to proceed.</p>
    </div>
  </section>
  <section class="it-section it-policy-section" id="cancellations" aria-labelledby="cancel-title">
    <h2 id="cancel-title">Cancellations &amp; refunds.</h2>
    <div class="it-policy-copy">
      <h3>Rescheduling or cancelling</h3>
      <p>Please contact us as soon as possible if you need to move or cancel a booking. Any approved, lawful and reasonable cancellation charge will take account of the circumstances, work already completed and any eligible costs actually incurred. Deposits are not automatically forfeited; any refundable balance will be returned. We do not charge a cancellation fee where the law prohibits one.</p>
      <h3>If we cannot provide the agreed service</h3>
      <p>We will offer a suitable rescheduling option or refund payments for the work we cannot provide if you choose not to reschedule.</p>
      <h3>Service quality and purchase refunds</h3>
      <p>If the service is not provided to the agreed or legally required standard, contact us so we can review the issue and provide the appropriate remedy or refund. Refunds for purchased hardware or software depend on the circumstances and applicable consumer rights. Nothing in this policy limits any rights or remedies you have under applicable South African law, including statutory cancellation or cooling-off rights where they apply.</p>
    </div>
  </section>
  <section class="it-cta" aria-labelledby="cta-title"><div><h2 id="cta-title">Ready to get your IT sorted?</h2><p>Tell us what you need and we’ll confirm the scope, price and payment terms before you book.</p></div><a class="pill" href="/?inquiry=it-services#contact"><i aria-hidden="true"></i>Request a quote <span aria-hidden="true">↗</span></a></section>
</main>
${footer}
</body>
</html>
`);
}
