const toggle = document.querySelector('.menu-toggle');
const menu = document.querySelector('#menu');
toggle?.addEventListener('click', () => {
  const opened = toggle.getAttribute('aria-expanded') !== 'true';
  toggle.setAttribute('aria-expanded', String(opened)); menu.classList.toggle('open', opened);
});
document.addEventListener('keydown', event => { if (event.key === 'Escape' && menu?.classList.contains('open')) {menu.classList.remove('open');toggle.setAttribute('aria-expanded','false');toggle.focus();} });
document.querySelectorAll('[data-filter-group]').forEach(bar => bar.addEventListener('click', event => {
  const button = event.target.closest('[data-filter]'); if (!button) return;
  bar.querySelectorAll('button').forEach(b => {b.classList.toggle('active',b === button);b.setAttribute('aria-pressed',String(b === button));});
  document.querySelectorAll('[data-group="'+bar.dataset.filterGroup+'"]').forEach(item => item.hidden = button.dataset.filter !== 'all' && item.dataset.kind !== button.dataset.filter);
}));
const searchForm=document.querySelector('.directory-search');
function filterDirectory(){const value=document.querySelector('#directory-query')?.value.trim().toLocaleLowerCase('es')||'';let shown=0;document.querySelectorAll('[data-search]').forEach(item=>{item.hidden=!item.dataset.search.toLocaleLowerCase('es').includes(value);if(!item.hidden)shown++;});const empty=document.querySelector('#directory-empty');if(empty)empty.hidden=shown>0;}
searchForm?.addEventListener('submit',event=>{event.preventDefault();filterDirectory();});
document.querySelector('#directory-query')?.addEventListener('input',filterDirectory);
document.querySelectorAll('.diagnostic-form').forEach(form=>{
 if(!form.querySelector('[name="message"]'))return;
 form.addEventListener('submit',async event=>{
  event.preventDefault();if(!form.reportValidity())return;
  const button=form.querySelector('button[type="submit"]'),status=form.querySelector('.form-status');button.disabled=true;status.className='form-status';status.textContent='Abriendo WhatsApp…';
  try{const d=new FormData(form),v=k=>(d.get(k)||'').toString().trim();const msg=`Hola, vengo de Salensia Digital y quiero un diagnóstico. Nombre: ${v('name')}. Negocio: ${v('company')}. Correo: ${v('email')}. Teléfono: ${v('phone')}. Ubicación: ${v('location')||'por confirmar'}. Servicio: ${v('service')}. Mensaje: ${v('message')}`;window.open('https://wa.me/51935078840?text='+encodeURIComponent(msg),'_blank','noopener');status.textContent='Se abrió WhatsApp con tu solicitud. Solo pulsa enviar.';status.classList.add('success');form.reset();}
  catch(error){status.textContent='No se pudo abrir WhatsApp. Escríbenos al +51 935 078 840.';status.classList.add('error');}
  finally{button.disabled=false;}
 });
});
