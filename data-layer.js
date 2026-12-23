/* Data layer and Google Tag Manager for mjrifat.com. GA4 is loaded by the container GTM-WKW6ZV7G, not here.
   Never put names, emails, phone numbers or message text in an event.

   generate_lead     a message was really sent       form_name, project_type, budget_range, timeline
   form_error        a form was sent with a mistake  form_name, field_name
   whatsapp_click, email_click, phone_click, cv_download                link_location
   profile_click     LinkedIn, Upwork, GitHub        platform, link_location
   cta_click         a link to the contact page      link_text, link_location
   select_content    a case study, service, article  content_type, item_id, link_location
   faq_open          a question was opened           question
   scroll_depth      25, 50, 75 (GA4 sends 90)       percent
   content_read      75% seen and 30 seconds on the page, once
   cv_view           the CV page was open 5 seconds  cv_for (from the link: /cv/?for=company-name)
   Each of these also carries content_group. GA4's own events (page_view, click, scroll) do not. */
window.dataLayer = window.dataLayer || [];
function gtag() { dataLayer.push(arguments); }

(function () {
  var SECTIONS = /^\/(work|services|journal|contact|about|start|experience|cv)\/(?:(.+?)\/?)?$/;
  function page(path) {
    var m = path.replace(/index\.html$/, '').match(SECTIONS);
    return { type: path === '/' ? 'home' : m ? m[1] : 'other', name: m && m[2] || '' };
  }
  var here = page(location.pathname), group = here.type + (here.name ? '_detail' : '');
  var cvFor = here.type === 'cv' && (location.search.match(/[?&]for=([a-z0-9-]{1,40})(?:&|$)/i) || [])[1] || undefined;
  function send(name, data) { gtag('event', name, Object.assign({ content_group: group, cv_for: cvFor }, data)); }

  /* Page details, ready before Tag Manager starts */
  dataLayer.push({ page_type: here.type, page_name: here.name || here.type, content_group: group, page_language: document.documentElement.lang });

  /* Clicks */
  function place(el) {
    return el.closest('header.top') ? 'header' : el.closest('footer.foot') ? 'footer' : el.closest('.wa') ? 'floating_button' : 'content';
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    var at = { link_location: place(a) }, host = a.hostname.replace(/^www\./, ''), to;
    if (host === 'wa.me') return send('whatsapp_click', at);
    if (a.protocol === 'mailto:') return send('email_click', at);
    if (a.protocol === 'tel:') return send('phone_click', at);
    if (/\.pdf$/.test(a.pathname)) return send('cv_download', at);
    if (/^(linkedin|upwork|github)\.com$/.test(host)) { at.platform = host.split('.')[0]; return send('profile_click', at); }
    if (a.host !== location.host || at.link_location !== 'content') return;
    to = page(a.pathname);
    if (to.type === 'contact' && here.type !== 'contact') { at.link_text = a.textContent.trim().slice(0, 60); return send('cta_click', at); }
    if (to.name && /^(work|services|journal)$/.test(to.type)) { at.content_type = to.type; at.item_id = to.name; send('select_content', at); }
  }, true);

  /* Questions opened ("toggle" does not bubble, so listen on the way down) */
  document.addEventListener('toggle', function (e) {
    var s = e.target.open && e.target.querySelector('summary');
    if (s) send('faq_open', { question: s.textContent.trim().slice(0, 90) });
  }, true);

  /* Forms. The forms on the home and audit pages land on /contact/?sent=1&from=... */
  window.trackLead = function (form, from) {
    var v = function (n) { return form && form.elements[n] && form.elements[n].value || undefined; };
    send('generate_lead', { form_name: from || here.type, project_type: v('project_type'), budget_range: v('budget'), timeline: v('timeline') });
  };
  var q = new URLSearchParams(location.search);
  if (here.type === 'contact' && q.get('sent') === '1') {
    trackLead(null, /^(home|start)$/.test(q.get('from')) ? q.get('from') : 'unknown');
    history.replaceState(null, '', location.pathname); // a reload must not count a second lead
  }
  var wrong = [];
  document.addEventListener('invalid', function (e) {
    if (!wrong.length) setTimeout(function () { send('form_error', { form_name: here.type, field_name: wrong.join(', ') }); wrong = []; }, 50);
    if (wrong.indexOf(e.target.name) < 0) wrong.push(e.target.name);
  }, true);

  if (here.type === 'cv') setTimeout(function () { send('cv_view'); }, 5000);

  /* Reading */
  var steps = [25, 50, 75], deep = false, stayed = false, done = false;
  function read() { if (deep && stayed && !done) { done = true; send('content_read'); } }
  function depth() {
    var room = document.documentElement.scrollHeight - innerHeight, p = room > 0 ? scrollY / room * 100 : 0;
    while (steps.length && p >= steps[0]) send('scroll_depth', { percent: steps.shift() });
    if (!steps.length) { deep = true; removeEventListener('scroll', depth); read(); }
  }
  addEventListener('scroll', depth, { passive: true });
  if (here.name) setTimeout(function () { stayed = true; read(); }, 30000);

  /* Load Tag Manager once the page has finished loading, so it never delays first paint. */
  addEventListener('load', function () {
    var go = function () {
      dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
      var s = document.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtm.js?id=GTM-WKW6ZV7G'; document.head.appendChild(s);
    };
    if ('requestIdleCallback' in window) requestIdleCallback(go, { timeout: 3000 }); else setTimeout(go, 1);
  });
})();
