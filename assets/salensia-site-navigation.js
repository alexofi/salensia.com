/* Shared Salensia directory navigation. Business microsites keep their own headers. */
(function (root, factory) {
  'use strict';
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root && root.document) {
    const start = () => initialise(root, api);
    if (root.document.readyState === 'loading') root.document.addEventListener('DOMContentLoaded', start, { once: true });
    else start();
  }

  function initialise(win, core) {
    const doc = win.document;
    if (!core.isDirectory(win.location.pathname) || win.SalensiaSiteNavigation) return;
    if (doc.querySelector('meta[http-equiv="refresh" i]')) return;
    const oldHeader = doc.querySelector('body > header') || Array.from(doc.querySelectorAll('header')).find(element => element.querySelector('nav'));
    if (!oldHeader && !doc.querySelector('main,h1')) return;
    const options = {
      path: win.location.pathname,
      lang: doc.documentElement.lang,
      origin: win.location.origin,
      alternates: Array.from(doc.querySelectorAll('link[rel="alternate"][hreflang]')).map(link => ({ lang: link.hreflang, href: link.href }))
    };
    let header = doc.getElementById('salensia-site-header');
    if (!header || header.dataset.slVersion !== core.version) {
      const holder = doc.createElement('div');
      holder.innerHTML = core.markup(options);
      header = holder.firstElementChild;
      if (oldHeader) oldHeader.replaceWith(header);
      else doc.body.prepend(header);
    }
    doc.documentElement.classList.add('salensia-with-shared-nav');
    const button = header.querySelector('.sl-menu');
    const nav = header.querySelector('.sl-nav');
    const words = core.words(core.language(options.path, options.lang));
    const setOpen = open => {
      nav.classList.toggle('is-open', open);
      button.setAttribute('aria-expanded', String(open));
      button.textContent = open ? words.close : words.menu;
    };
    button.addEventListener('click', () => setOpen(button.getAttribute('aria-expanded') !== 'true'));
    nav.addEventListener('click', event => { if (event.target.closest('a')) setOpen(false); });
    doc.addEventListener('click', event => { if (!header.contains(event.target)) setOpen(false); });
    doc.addEventListener('keydown', event => {
      if (event.key === 'Escape' && button.getAttribute('aria-expanded') === 'true') {
        setOpen(false);
        button.focus();
      }
    });
    const mobile = win.matchMedia('(max-width: 1080px)');
    const resize = () => setOpen(false);
    if (mobile.addEventListener) mobile.addEventListener('change', resize);
    else if (mobile.addListener) mobile.addListener(resize);
    win.SalensiaSiteNavigation = { version: core.version };
  }
})(typeof window !== 'undefined' ? window : globalThis, function () {
  'use strict';
  const version = '20261022.1';
  const escape = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
  const isDirectory = path => !/^\/(?:en\/)?(?:unu-samay|ilumina|salensia-digital)(?:\/|$)/i.test(path || '/');
  const language = (path, lang) => /^en(?:-|$)/i.test(lang || '') || /^\/en(?:\/|$)/i.test(path || '') ? 'en' : 'es';
  function words(lang) {
    return lang === 'en' ? {
      home: 'Home', spas: 'Spas', stays: 'Places to stay', restaurants: 'Restaurants', agencies: 'Travel agencies', services: 'Browse services',
      menu: 'Menu', close: 'Close', navigation: 'Main navigation', brand: 'Salensia, home', tagline: 'WELLNESS AND DINING', languageLabel: 'Ver esta página en español'
    } : {
      home: 'Inicio', spas: 'Spas', stays: 'Alojamientos', restaurants: 'Restaurantes', agencies: 'Agencias de turismo', services: 'Explorar servicios',
      menu: 'Menú', close: 'Cerrar', navigation: 'Navegación principal', brand: 'Salensia, inicio', tagline: 'BIENESTAR Y GASTRONOMÍA', languageLabel: 'View this page in English'
    };
  }
  function activeSection(path) {
    const p = (path || '/').replace(/\/index\.html$/i, '/').replace(/^\/en(?=\/|$)/i, '').toLowerCase() || '/';
    if (p === '/') return 'home';
    if (/^\/(?:spas|spa)(?:\/|$)/.test(p) || /^\/(?:servicios|services)\/spas(?:\/|$)/.test(p)) return 'spas';
    if (/^\/(?:servicios|services)\/(?:restaurantes|restaurants)(?:\/|$)/.test(p)) return 'restaurants';
    if (/^\/(?:servicios|services)\/(?:agencias-de-turismo|travel-agencies)(?:\/|$)/.test(p)) return 'agencies';
    if (/^\/(?:servicios|services)\/(?:alojamientos|accommodation|hoteles(?:-con-spa)?|hotels(?:-with-spa)?|hostales|hostels|hospedajes|lodging|casas-de-campo|country-houses|casas-rurales|rural-houses|cabanas|cabins|lodges|posadas|inns|resorts)(?:\/|$)/.test(p)) return 'stays';
    if (/^\/(?:servicios|services)(?:\/|$)/.test(p)) return 'services';
    return null;
  }
  function languageHref(options, lang) {
    const fallback = lang === 'en' ? '/' : '/en/';
    const wanted = lang === 'en' ? /^es(?:-|$)/i : /^en(?:-|$)/i;
    const alternate = (options.alternates || []).find(link => wanted.test(link.lang || ''));
    if (!alternate) return fallback;
    try {
      const origin = new URL(options.origin || 'https://salensia.com');
      const url = new URL(alternate.href, origin);
      const sameHost = url.hostname.replace(/^www\./, '') === origin.hostname.replace(/^www\./, '');
      if (!sameHost || !/^https?:$/.test(url.protocol)) return fallback;
      return url.pathname + url.search + url.hash;
    } catch (_) { return fallback; }
  }
  function model(options) {
    const lang = language(options.path, options.lang);
    const en = lang === 'en';
    const text = words(lang);
    const root = en ? '/en/' : '/';
    const services = en ? '/en/services/' : '/servicios/';
    return {
      lang, text, root, active: activeSection(options.path),
      items: [
        { key: 'home', label: text.home, href: root },
        { key: 'spas', label: text.spas, href: en ? '/en/spas/' : '/spas/' },
        { key: 'stays', label: text.stays, href: en ? services + 'accommodation/' : services + 'alojamientos/' },
        { key: 'restaurants', label: text.restaurants, href: en ? services + 'restaurants/' : services + 'restaurantes/' },
        { key: 'agencies', label: text.agencies, href: en ? services + 'travel-agencies/' : services + 'agencias-de-turismo/' },
        { key: 'language', label: en ? 'ES' : 'EN', href: languageHref(options, lang) },
        { key: 'services', label: text.services, href: services }
      ]
    };
  }
  function markup(options) {
    const data = model(options);
    const links = data.items.map(item => {
      let attrs = item.key === data.active ? ' aria-current="page"' : '';
      let className = 'sl-link';
      if (item.key === 'language') {
        className += ' sl-language';
        attrs += ' hreflang="' + (data.lang === 'en' ? 'es-PE' : 'en') + '" lang="' + (data.lang === 'en' ? 'es' : 'en') + '" aria-label="' + escape(data.text.languageLabel) + '"';
      }
      if (item.key === 'services') className += ' sl-cta';
      return '<a class="' + className + '" href="' + escape(item.href) + '"' + attrs + '>' + escape(item.label) + '</a>';
    }).join('');
    return '<header id="salensia-site-header" class="sl-header" data-sl-version="' + version + '"><div class="sl-inner"><a class="sl-brand" href="' + data.root + '" aria-label="' + escape(data.text.brand) + '">Salen<span>sia</span><small>' + data.text.tagline + '</small></a><button class="sl-menu" type="button" aria-controls="salensia-primary-nav" aria-expanded="false">' + data.text.menu + '</button><nav id="salensia-primary-nav" class="sl-nav" aria-label="' + escape(data.text.navigation) + '">' + links + '</nav></div></header>';
  }
  return { version, isDirectory, language, words, activeSection, languageHref, model, markup };
});
