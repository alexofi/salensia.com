/* Salensia WhatsApp attribution v20261028.1: prefill only, no messages sent. */
(function (root, factory) {
  'use strict';
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (!root || !root.document || root.SalensiaWhatsAppOrigin) return;
  var doc = root.document;
  if (!/^(?:www\.)?salensia\.com$/i.test(root.location.hostname)) return;
  root.SalensiaWhatsAppOrigin = api;
  var language = function () { return doc.documentElement.lang || 'es'; };
  var tagged = function (url) { return api.tagUrl(url, language(), root.location.href); };
  var attrs = ['href', 'data-whatsapp', 'data-whatsapp-url', 'data-wa-href'];
  var selector = attrs.map(function (a) { return '[' + a + ']'; }).join(',');
  function decorate(element) {
    if (!element || !element.getAttribute) return;
    attrs.forEach(function (name) {
      var before = element.getAttribute(name);
      if (!before) return;
      var after = tagged(before);
      if (after !== before) element.setAttribute(name, after);
    });
  }
  function scan(node) {
    if (!node) return;
    if (node.nodeType === 1) decorate(node);
    if (node.querySelectorAll) Array.prototype.forEach.call(node.querySelectorAll(selector), decorate);
  }
  function beforeActivation(event) {
    var element = event.target && event.target.closest ? event.target.closest(selector) : null;
    decorate(element);
  }
  ['pointerdown', 'click', 'auxclick', 'contextmenu', 'keydown'].forEach(function (type) {
    doc.addEventListener(type, beforeActivation, true);
  });
  // Reservation forms can build a fresh WhatsApp URL at submission time. Only
  // recognised direct-chat URLs change; other popups keep their arguments.
  if (typeof root.open === 'function') {
    var originalOpen = root.open;
    root.open = function () {
      var args = Array.prototype.slice.call(arguments);
      if (typeof args[0] === 'string') args[0] = tagged(args[0]);
      return originalOpen.apply(this, args);
    };
  }
  if (root.MutationObserver && doc.documentElement) {
    var observer = new root.MutationObserver(function (records) {
      records.forEach(function (record) {
        if (record.type === 'attributes') decorate(record.target);
        else Array.prototype.forEach.call(record.addedNodes || [], scan);
      });
    });
    observer.observe(doc.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: attrs });
  }
  scan(doc);
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', function () { scan(doc); }, { once: true });
  api.decorate = decorate;
})(typeof window !== 'undefined' ? window : null, function () {
  'use strict';
  var es = 'Origen de la consulta: directorio Salensia.com.';
  var en = 'Enquiry source: Salensia.com directory.';
  var alreadyTagged = /(?:Origen de la consulta:\s*directorio Salensia\.com|Enquiry source:\s*Salensia\.com directory|encontré tu negocio en el directorio Salensia\.com|found your business in the Salensia\.com directory)/i;
  function tagUrl(value, language, base) {
    if (typeof value !== 'string' || !value) return value;
    try {
      var url = new URL(value, base || 'https://salensia.com/');
      var host = url.hostname.toLowerCase();
      var phone = '';
      if ((url.protocol === 'https:' || url.protocol === 'http:') && host === 'wa.me') {
        if (!/^\/+\+?\d{7,15}\/?$/.test(url.pathname)) return value;
        phone = url.pathname.replace(/\D/g, '');
      } else if ((url.protocol === 'https:' || url.protocol === 'http:') && /^(?:api|web|www)\.whatsapp\.com$/.test(host) && /^\/send\/?$/.test(url.pathname)) {
        phone = url.searchParams.get('phone') || '';
      } else if (url.protocol === 'whatsapp:' && host === 'send') {
        phone = url.searchParams.get('phone') || '';
      } else return value;
      if (!/^\+?\d{7,15}$/.test(phone)) return value;
      var original = url.searchParams.get('text') || '';
      if (alreadyTagged.test(original)) return value;
      var english = /^en(?:\b|-)/i.test(language || '');
      var text = original.trim() ? original + '\n\n' + (english ? en : es) : (english ? 'Hello, I found your business in the Salensia.com directory and would like more information.' : 'Hola, encontré tu negocio en el directorio Salensia.com y quisiera más información.');
      url.searchParams.set('text', text);
      return url.href;
    } catch (_) { return value; }
  }
  return { version: '20261028.1', tagUrl: tagUrl, messageEs: es, messageEn: en };
});
