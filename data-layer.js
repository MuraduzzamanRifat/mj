/* Google Tag Manager and its data layer. GA4 is loaded by the container GTM-WKW6ZV7G, not here. */
window.dataLayer = window.dataLayer || [];
function gtag() { dataLayer.push(arguments); }

/* Page details, ready before Tag Manager starts */
(function () {
  var p = location.pathname, m = p.match(/^\/(work|services|journal|contact|about|start|experience)\/(.*)/);
  dataLayer.push({ page_type: p === '/' ? 'home' : m ? m[1] : 'other', page_name: m && m[2] ? m[2].replace(/\/$/, '') : undefined });
})();

/* Contact clicks and CV downloads */
document.addEventListener('click', function (e) {
  var a = e.target.closest && e.target.closest('a[href]');
  if (!a) return;
  var h = a.href, name = /^https:\/\/wa\.me\//.test(h) ? 'whatsapp_click' : /\.pdf($|\?)/.test(h) ? 'cv_download' : /^mailto:/.test(h) ? 'email_click' : /^tel:/.test(h) ? 'phone_click' : '';
  if (name) gtag('event', name, { page_path: location.pathname });
}, true);

/* A message was really sent (the forms on the home and audit pages land on /contact/?sent=1) */
window.trackLead = function () { gtag('event', 'generate_lead', { page_path: location.pathname }); };
if (/^\/contact\//.test(location.pathname) && /[?&]sent=1\b/.test(location.search)) trackLead();

/* Load Tag Manager once the page has finished loading, so it never delays first paint. */
window.addEventListener('load', function () {
  var go = function () {
    dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
    var s = document.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtm.js?id=GTM-WKW6ZV7G'; document.head.appendChild(s);
  };
  if ('requestIdleCallback' in window) requestIdleCallback(go, { timeout: 3000 }); else setTimeout(go, 1);
});
