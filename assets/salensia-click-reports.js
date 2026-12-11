/* Salensia consented link measurement. No visitor ID, form text or query strings. */
(function (root, factory) {
  'use strict';
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (!root || !root.document || root.SalensiaLinkReports) return;
  if (!/^(?:www\.)?salensia\.com$/i.test(root.location.hostname)) return;
  root.SalensiaLinkReports = { version: '20261028.1' };
  var doc = root.document, recent = null;
  function allowed() {
    var consent = root.SalensiaCookieConsent;
    return !!(consent && consent.allowsAnalytics && consent.allowsAnalytics()) &&
      !(root.navigator && (root.navigator.globalPrivacyControl === true || root.navigator.doNotTrack === '1'));
  }
  function send(value, area, id) {
    if (!allowed()) return;
    var target = api.cleanTarget(value, root.location.href);
    if (!target) return;
    var now = Date.now();
    if (recent && recent.target === target && now - recent.at < 250) return;
    recent = { target: target, at: now };
    var bytes = new Uint8Array(16);
    if (!root.crypto || !root.crypto.getRandomValues) return;
    root.crypto.getRandomValues(bytes);
    var event = { v: 1, id: Array.from(bytes).map(function(x){ return x.toString(16).padStart(2,'0'); }).join(''),
      page: root.location.pathname, target: target, language: /^en\b/i.test(doc.documentElement.lang) ? 'en' : 'es',
      device: root.innerWidth < 768 ? 'mobile' : root.innerWidth < 1100 ? 'tablet' : 'desktop',
      area: area || 'main', element: /^[a-z0-9_-]{1,80}$/i.test(id || '') ? id : '' };
    var body = JSON.stringify(event), endpoint = '/salensia-reportes/collect.php';
    try {
      if (root.navigator.sendBeacon && root.navigator.sendBeacon(endpoint, new Blob([body], { type:'application/json' }))) return;
      if (root.fetch) root.fetch(endpoint, { method:'POST', body:body, headers:{'Content-Type':'application/json'},
        credentials:'same-origin', keepalive:true }).catch(function(){});
    } catch (_) { /* Measurement never blocks a visit or contact action. */ }
  }
  function activated(event) {
    if (event.type === 'auxclick' && event.button !== 1) return;
    if (event.type === 'click' && event.button > 0) return;
    var node = event.target && event.target.closest ? event.target.closest('a[href]') : null;
    if (!node) return;
    var area = node.closest('header') ? 'header' : node.closest('footer') ? 'footer' : node.closest('nav') ? 'navigation' : 'main';
    send(node.getAttribute('href'), area, node.id);
  }
  doc.addEventListener('click', activated, true);
  doc.addEventListener('auxclick', activated, true);
  // Reservation forms can open WhatsApp using a freshly composed URL.
  if (typeof root.open === 'function') {
    var previousOpen = root.open;
    root.open = function () {
      var args = Array.prototype.slice.call(arguments);
      if (typeof args[0] === 'string' && api.isWhatsApp(args[0]) &&
          (!root.navigator.userActivation || root.navigator.userActivation.isActive)) send(args[0], 'form', '');
      return previousOpen.apply(this, args);
    };
  }
})(typeof window !== 'undefined' ? window : null, function () {
  'use strict';
  function isWhatsApp(value) {
    try { var u=new URL(value); return /^(?:wa\.me|api\.whatsapp\.com|web\.whatsapp\.com|www\.whatsapp\.com)$/.test(u.hostname) || (u.protocol==='whatsapp:' && u.hostname==='send'); } catch(_){return false;}
  }
  function cleanTarget(value, base) {
    if (typeof value !== 'string' || !value.trim()) return null;
    try {
      var u = new URL(value, base), host=u.hostname.toLowerCase();
      if (isWhatsApp(u.href)) {
        var phone=host==='wa.me' && /^\/+\+?\d{7,15}\/?$/.test(u.pathname) ? u.pathname.replace(/\D/g,'') : u.searchParams.get('phone');
        return phone && /^\+?\d{7,15}$/.test(phone) ? 'https://wa.me/'+phone.replace(/\D/g,'') : 'https://'+host+u.pathname;
      }
      if (u.protocol==='mailto:') return 'mailto:';
      if (u.protocol==='tel:') return 'tel:';
      if (!/^https?:$/.test(u.protocol)) return null;
      var here=new URL(base), local=/^(?:www\.)?salensia\.com$/.test(host);
      var fragment=local && u.pathname===here.pathname && /^#[a-z0-9_-]{1,80}$/i.test(u.hash) ? u.hash : '';
      // URLs with login tokens, searches, WhatsApp text, dates and form fields lose the query entirely.
      return local ? u.pathname+fragment : u.protocol+'//'+host+u.pathname;
    } catch(_){return null;}
  }
  return { cleanTarget:cleanTarget, isWhatsApp:isWhatsApp };
});
