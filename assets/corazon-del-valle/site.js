/* Small progressive enhancement; no storage of reservation fields. */
(()=>{'use strict';const form=document.querySelector('[data-cv-booking]');if(!form)return;
 const en=document.documentElement.lang.startsWith('en');const date=form.querySelector('[data-field="date"]');const now=new Date();const localDate=[now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-');date.min=localDate;
 const status=form.querySelector('[role="status"]');
 form.addEventListener('submit',event=>{event.preventDefault();if(!form.reportValidity())return;
  const value=key=>form.querySelector(`[data-field="${key}"]`).value.trim();const count=Number(value('people'));
  if(!value('name')){form.querySelector('[data-field="name"]').setCustomValidity(en?'Enter your name.':'Escribe tu nombre.');form.reportValidity();return;}
  if(!Number.isSafeInteger(count)||count<1){form.querySelector('[data-field="people"]').setCustomValidity(en?'Enter a whole number greater than zero.':'Escribe un número entero mayor que cero.');form.reportValidity();return;}
  const iso=value('date');if(!/^\d{4}-\d{2}-\d{2}$/.test(iso)||iso<localDate){date.setCustomValidity(en?'Choose today or a future date.':'Elige hoy o una fecha futura.');form.reportValidity();return;}
  const parts=iso.split('-');const display=en?`${parts[2]}/${parts[1]}/${parts[0]}`:`${parts[2]}/${parts[1]}/${parts[0]}`;
  const message=en?`Hello, Corazón del Valle Buffet. My name is ${value('name')}. I would like to ask about availability for ${count} people on ${display}. Service: ${value('service')}.${value('comments')?'\nComments: '+value('comments'):''}`:`Hola, Corazón del Valle Buffet. Soy ${value('name')}. Quisiera consultar disponibilidad para ${count} personas el ${display}. Servicio: ${value('service')}.${value('comments')?'\nComentarios: '+value('comments'):''}`;
  const url=`https://wa.me/${form.dataset.phone}?text=${encodeURIComponent(message)}`;window.open(url,'_blank','noopener,noreferrer');
  status.textContent=en?'Your inquiry is ready. Review and send it in WhatsApp. Your booking still needs confirmation from the restaurant.':'Tu consulta está preparada. Revísala y envíala en WhatsApp. El restaurante debe confirmar la reserva.';
 });
 for(const input of form.querySelectorAll('input'))input.addEventListener('input',()=>input.setCustomValidity(''));
})();
