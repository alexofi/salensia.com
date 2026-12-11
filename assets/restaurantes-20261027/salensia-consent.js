/* Salensia shared directory header bootstrap. */
(function(){
 'use strict';
 if(typeof document==='undefined'||typeof location==='undefined')return;
 if(/^\/(?:en\/)?(?:unu-samay|ilumina|salensia-digital)(?:\/|$)/i.test(location.pathname))return;
 var doc=document;
 if(!doc.getElementById('salensia-nav-styles')){
  var css=doc.createElement('link');css.id='salensia-nav-styles';css.rel='stylesheet';css.href='/assets/salensia-site-navigation.css?v=20261022-1';doc.head.appendChild(css);
 }
 if(!doc.querySelector('script[data-salensia-shared-nav]')){
  var script=doc.createElement('script');script.src='/assets/salensia-site-navigation.js?v=20261022-1';script.async=false;script.setAttribute('data-salensia-shared-nav','');doc.head.appendChild(script);
 }
})();
/* End shared header bootstrap. Original preferences module follows. */
/* Salensia preferences: optional external content remains off until a visitor chooses it. */
(function (root, factory) {
  'use strict';
  const core = factory();
  if (typeof module === 'object' && module.exports) module.exports = core;
  if (root.document) initialise(root, core);
  function initialise(win, api) {
    if (win.SalensiaCookieConsent) return;
    const doc = win.document;
    const en = /^en\b/i.test(doc.documentElement.lang);
    const words = en ? {
      heading: 'Your cookie preferences',
      intro: 'Choose whether to allow external maps and fonts, and optional link-click measurement. Your preference is remembered across Salensia.',
      accept: 'Accept all optional features', reject: 'Necessary only', configure: 'Configure',
      policy: 'Cookie information', settings: 'Cookie settings',
      necessary: 'Necessary — always active', essentialCopy: 'Remembers your choice across Salensia, Ilumina, Unu Samay and Salensia Digital. Technical session cookies keep forms and secure access working.',
      external: 'External content', externalCopy: 'Allows Google maps and fonts hosted by Google. These services connect to an external provider. Link-click measurement has its own separate choice below. No advertising pixels are added.',
      analytics: 'Link-click analytics', analyticsCopy: 'Allows Salensia to count link and WhatsApp clicks, page language, screen-size group and approximate country for monthly reports. No visitor ID or WhatsApp message text is collected. <a href="https://db-ip.com" rel="noreferrer">IP Geolocation by DB-IP</a>.',
      save: 'Save my preferences', back: 'Back', saved: 'Your preferences have been saved.',
      notSaved: 'Your choice applies to this page, but your browser could not save the preference cookie.',
    } : {
      heading: 'Tus preferencias de cookies',
      intro: 'Elige si permites mapas y tipografías externas, y la medición opcional de clics en enlaces. Recordamos tu preferencia en Salensia.',
      accept: 'Aceptar todas las opcionales', reject: 'Solo necesarias', configure: 'Configurar',
      policy: 'Información de cookies', settings: 'Configurar cookies',
      necessary: 'Necesarias — siempre activas', essentialCopy: 'Recuerda tu elección en Salensia, Ilumina, Unu Samay y Salensia Digital. Las cookies técnicas de sesión permiten usar formularios y accesos seguros.',
      external: 'Contenido externo', externalCopy: 'Permite mapas de Google y tipografías alojadas en Google. Estos servicios se conectan a un proveedor externo. La medición de clics tiene su propia elección independiente. No se añaden píxeles publicitarios.',
      analytics: 'Analítica de clics', analyticsCopy: 'Permite contar clics en enlaces y WhatsApp, idioma de la página, grupo de tamaño de pantalla y país aproximado para informes mensuales de Salensia. No se crea un identificador de visitante ni se recogen textos de WhatsApp. <a href="https://db-ip.com" rel="noreferrer">IP Geolocation by DB-IP</a>.',
      save: 'Guardar mis preferencias', back: 'Volver', saved: 'Tus preferencias se han guardado.',
      notSaved: 'Tu elección se aplica a esta página, pero el navegador no pudo guardar la cookie de preferencias.',
    };
    let banner, dialog, reopen, externalInput, analyticsInput, status, returnFocus;
    let channel;
    function read() { try { return doc.cookie; } catch (_) { return ''; } }
    function write(cookie) { try { doc.cookie = cookie; return true; } catch (_) { return false; } }
    const manager = api.createManager({ read, write, secure: win.location.protocol === 'https:', onChange: apply });
    function apply() {
      if (!banner) return;
      const choice = manager.get();
      banner.hidden = choice !== null;
      reopen.hidden = choice === null;
      doc.querySelectorAll('iframe[data-salensia-src]').forEach(frame => {
        const wrapper = frame.closest('[data-salensia-external-wrap]');
        const placeholder = wrapper && wrapper.querySelector('.sc-external-placeholder');
        if (manager.allowsExternal()) {
          if (frame.getAttribute('src') !== frame.dataset.salensiaSrc) frame.setAttribute('src', frame.dataset.salensiaSrc);
          frame.hidden = false;
          if (placeholder) placeholder.hidden = true;
        } else {
          frame.removeAttribute('src');
          frame.hidden = true;
          if (placeholder) placeholder.hidden = false;
        }
      });
      if (!manager.allowsExternal()) {
        doc.querySelectorAll('link[data-salensia-external-font]').forEach(node => node.remove());
      } else {
        doc.querySelectorAll('meta[name="salensia-external-fonts"]').forEach(meta => {
          try {
            const target = new URL(meta.content);
            if (target.protocol !== 'https:' || target.hostname !== 'fonts.googleapis.com') return;
            const exists = Array.from(doc.querySelectorAll('link[data-salensia-external-font]')).some(node => node.href === target.href);
            if (!exists) {
              const link = doc.createElement('link');
              link.rel = 'stylesheet'; link.href = target.href; link.dataset.salensiaExternalFont = 'true';
              doc.head.appendChild(link);
            }
          } catch (_) { /* Unrecognised font metadata is not loaded. */ }
        });
      }
    }
    function closeSettings() {
      if (typeof dialog.close === 'function' && dialog.open) dialog.close();
      else dialog.removeAttribute('open');
      if (returnFocus && typeof returnFocus.focus === 'function') returnFocus.focus();
    }
    function openSettings(trigger) {
      returnFocus = trigger || doc.activeElement;
      externalInput.checked = manager.allowsExternal();
      analyticsInput.checked = manager.allowsAnalytics();
      if (!dialog.open) {
        if (typeof dialog.showModal === 'function') dialog.showModal();
        else dialog.setAttribute('open', '');
      }
      externalInput.focus();
    }
    function choose(external, analytics) {
      const persisted = manager.choose(external, analytics);
      if (dialog.open) closeSettings();
      status.textContent = persisted ? words.saved : words.notSaved;
      if (!persisted) { status.classList.remove('sc-sr'); status.classList.add('sc-storage-notice'); }
      else { status.classList.add('sc-sr'); status.classList.remove('sc-storage-notice'); }
      if (channel) { try { channel.postMessage('updated'); } catch (_) {} }
      const target = reopen.hidden ? doc.body : reopen;
      if (target && typeof target.focus === 'function') target.focus();
      win.dispatchEvent(new CustomEvent('salensia:consentchange', { detail: manager.get() }));
    }
    function start() {
      const policy = en ? '/en/cookie-policy/' : '/politica-de-cookies/';
      const ui = doc.createElement('div'); ui.className = 'sc-ui';
      ui.innerHTML = '<section class="sc-banner" role="region" aria-labelledby="sc-banner-title"><div><h2 id="sc-banner-title">' + words.heading + '</h2><p>' + words.intro + ' <a href="' + policy + '">' + words.policy + '</a></p></div><div class="sc-actions"><button type="button" data-sc-action="accept">' + words.accept + '</button><button type="button" data-sc-action="reject">' + words.reject + '</button><button type="button" data-sc-action="configure">' + words.configure + '</button></div></section>' +
        '<button type="button" class="sc-reopen" data-sc-action="configure" hidden>' + words.settings + '</button>' +
        '<dialog class="sc-dialog" aria-labelledby="sc-dialog-title"><h2 id="sc-dialog-title">' + words.heading + '</h2><div class="sc-category"><p><strong>' + words.necessary + '</strong></p><p>' + words.essentialCopy + '</p></div><div class="sc-category"><label><input type="checkbox" id="sc-external"> <strong>' + words.external + '</strong></label><p>' + words.externalCopy + '</p></div><div class="sc-category"><label><input type="checkbox" id="sc-analytics"> <strong>' + words.analytics + '</strong></label><p>' + words.analyticsCopy + '</p></div><p><a href="' + policy + '">' + words.policy + '</a></p><div class="sc-actions"><button type="button" data-sc-action="save">' + words.save + '</button><button type="button" data-sc-action="reject">' + words.reject + '</button><button type="button" data-sc-action="back">' + words.back + '</button></div></dialog><p class="sc-sr" role="status" aria-live="polite"></p>';
      doc.body.appendChild(ui);
      banner = ui.querySelector('.sc-banner'); dialog = ui.querySelector('dialog');
      reopen = ui.querySelector('.sc-reopen'); externalInput = ui.querySelector('#sc-external'); analyticsInput = ui.querySelector('#sc-analytics'); status = ui.querySelector('[role="status"]');
      doc.addEventListener('click', event => {
        const button = event.target.closest('[data-sc-action],[data-salensia-cookies],[data-sc-enable-external]');
        if (!button) return;
        if (button.hasAttribute('data-sc-enable-external')) { choose(true, manager.allowsAnalytics()); return; }
        const action = button.getAttribute('data-sc-action') || 'configure';
        if (action === 'accept') choose(true, true);
        if (action === 'reject') choose(false, false);
        if (action === 'configure') openSettings(button);
        if (action === 'save') choose(externalInput.checked, analyticsInput.checked);
        if (action === 'back') closeSettings();
      });
      dialog.addEventListener('cancel', event => { event.preventDefault(); closeSettings(); });
      dialog.addEventListener('keydown', event => {
        if (event.key !== 'Tab') return;
        const focusable = Array.from(dialog.querySelectorAll('a[href],button:not([disabled]),input:not([disabled])'));
        const first = focusable[0], last = focusable[focusable.length - 1];
        if (event.shiftKey && doc.activeElement === first) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && doc.activeElement === last) { event.preventDefault(); first.focus(); }
      });
      win.addEventListener('focus', () => manager.synchronise());
      if (typeof win.BroadcastChannel === 'function') {
        try { channel = new win.BroadcastChannel('salensia-cookie-preferences'); channel.onmessage = () => manager.synchronise(); } catch (_) {}
      }
      apply();
      win.SalensiaCookieConsent = Object.freeze({ getChoices: () => manager.get(), allowsExternal: () => manager.allowsExternal(), allowsAnalytics: () => manager.allowsAnalytics(), openPreferences: () => openSettings() });
    }
    if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', start, { once: true });
    else start();
  }
})(typeof window !== 'undefined' ? window : globalThis, function () {
  'use strict';
  const NAME = 'salensia_cookie_preferences';
  const MAX_AGE = 180 * 24 * 60 * 60;
  function readPreferences(cookies, now = Date.now()) {
    try {
      const raw = String(cookies).split(';').map(s => s.trim()).find(s => s.startsWith(NAME + '='));
      if (!raw) return null;
      const value = JSON.parse(decodeURIComponent(raw.slice(NAME.length + 1)));
      if (!value || value.v !== 2 || value.necessary !== true || typeof value.external !== 'boolean' || typeof value.analytics !== 'boolean') return null;
      if (!Number.isFinite(value.savedAt) || !Number.isFinite(value.expiresAt) || value.savedAt > now || value.expiresAt <= now || value.expiresAt - value.savedAt !== MAX_AGE * 1000) return null;
      return { v: 2, necessary: true, external: value.external, analytics: value.analytics, savedAt: value.savedAt, expiresAt: value.expiresAt };
    } catch (_) { return null; }
  }
  function serialise(value, secure) {
    return NAME + '=' + encodeURIComponent(JSON.stringify(value)) + '; Path=/; Max-Age=' + MAX_AGE + '; SameSite=Lax' + (secure ? '; Secure' : '');
  }
  function createManager(options) {
    const now = options.now || Date.now;
    let state = readPreferences(options.read(), now());
    const get = () => state ? Object.assign({}, state) : null;
    return {
      get,
      allowsExternal: () => !!(state && state.external),
      allowsAnalytics: () => !!(state && state.analytics),
      choose(external, analytics = false) {
        if (typeof external !== 'boolean' || typeof analytics !== 'boolean') throw new TypeError('An explicit boolean choice is required.');
        const savedAt = now();
        state = { v: 2, necessary: true, external, analytics, savedAt, expiresAt: savedAt + MAX_AGE * 1000 };
        try { options.write(serialise(state, !!options.secure)); } catch (_) {}
        if (options.onChange) options.onChange(get());
        const stored = readPreferences(options.read(), now());
        return !!stored && stored.savedAt === state.savedAt && stored.external === state.external && stored.analytics === state.analytics;
      },
      synchronise() {
        const updated = readPreferences(options.read(), now());
        if (JSON.stringify(updated) !== JSON.stringify(state)) { state = updated; if (options.onChange) options.onChange(get()); }
        return get();
      },
    };
  }
  return Object.freeze({ NAME, MAX_AGE, readPreferences, serialise, createManager });
});

;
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

;
/* Salensia link reporting loader v20261028.1. Tracking itself requires explicit analytics consent. */
(function(){'use strict';if(typeof document==='undefined'||typeof location==='undefined'||! /^(?:www\.)?salensia\.com$/i.test(location.hostname)||document.getElementById('salensia-click-reports-script'))return;var s=document.createElement('script');s.id='salensia-click-reports-script';s.src='/assets/salensia-click-reports.js?v=20261028.1';s.async=true;document.head.appendChild(s);})();
