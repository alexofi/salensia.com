document.addEventListener('DOMContentLoaded',()=>{
  const toggle=document.querySelector('.menu-toggle');
  const mobile=document.querySelector('#mobile-menu');
  if(toggle&&mobile){
    toggle.addEventListener('click',()=>{const open=toggle.getAttribute('aria-expanded')!=='true';toggle.setAttribute('aria-expanded',String(open));toggle.setAttribute('aria-label',open?'Cerrar menú':'Abrir menú');mobile.hidden=!open;});
    mobile.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{mobile.hidden=true;toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-label','Abrir menú');}));
  }
  const year=document.querySelector('#year');if(year)year.textContent=String(new Date().getFullYear());
  const loadMap=document.querySelector('[data-load-map]');
  if(loadMap){loadMap.addEventListener('click',()=>{const shell=loadMap.closest('[data-map]');const frame=document.createElement('iframe');frame.title='Mapa de ubicación de Ilumina Spa en Cusco';frame.loading='lazy';frame.referrerPolicy='no-referrer-when-downgrade';frame.src='https://www.google.com/maps?q=Calle%20Triunfo%20Oficina%20205%20Centro%20Historico%20Cusco&output=embed';shell.replaceChildren(frame);});}
});
