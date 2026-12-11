/* Gallery filters and an optional native-dialog image viewer. */
(()=>{'use strict';const en=document.documentElement.lang.startsWith('en');
 const filters=document.querySelector('[data-cv-filters]');
 if(filters){filters.hidden=false;filters.addEventListener('click',event=>{const button=event.target.closest('[data-cv-filter]');if(!button)return;const key=button.dataset.cvFilter;for(const item of filters.querySelectorAll('button'))item.setAttribute('aria-pressed',String(item===button));let count=0;for(const group of document.querySelectorAll('[data-cv-group]')){group.hidden=key!=='all'&&key!==group.dataset.cvGroup;if(!group.hidden)count+=group.querySelectorAll('[data-photo-id]').length;}document.querySelector('[data-cv-count]').textContent=en?`${count} images`:`${count} imágenes`;});}
 if(typeof HTMLDialogElement==='undefined')return;
 const links=[...document.querySelectorAll('[data-cv-viewer]')];if(!links.length)return;
 const dialog=document.createElement('dialog');dialog.className='cv-lightbox';dialog.setAttribute('aria-labelledby','cv-lightbox-title');
 dialog.innerHTML=`<div class="cv-lightbox__bar"><strong id="cv-lightbox-title">Corazón del Valle Buffet</strong><button type="button" data-cv-close aria-label="${en?'Close image':'Cerrar imagen'}">×</button></div><div class="cv-lightbox__stage"><button class="cv-lightbox__prev" type="button" data-cv-prev aria-label="${en?'Previous image':'Imagen anterior'}">←</button><img alt=""><button class="cv-lightbox__next" type="button" data-cv-next aria-label="${en?'Next image':'Imagen siguiente'}">→</button></div><p class="cv-lightbox__status cv-sr-only" aria-live="polite"></p>`;document.body.append(dialog);
 let visible=[],index=0,lastFocus=null;const image=dialog.querySelector('img'),caption=dialog.querySelector('.cv-lightbox__status');
 function display(){const link=visible[index];image.src=link.href;image.alt=link.querySelector('img').alt;caption.textContent=link.dataset.caption+' · '+(index+1)+' / '+visible.length;}
 function move(step){index=(index+step+visible.length)%visible.length;display();}
 for(const link of links)link.addEventListener('click',event=>{if(event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;event.preventDefault();visible=links.filter(x=>!x.closest('[hidden]'));index=visible.indexOf(link);lastFocus=link;display();dialog.showModal();document.body.classList.add('cv-viewer-open');});
 dialog.querySelector('[data-cv-close]').addEventListener('click',()=>dialog.close());dialog.querySelector('[data-cv-prev]').addEventListener('click',()=>move(-1));dialog.querySelector('[data-cv-next]').addEventListener('click',()=>move(1));
 dialog.addEventListener('keydown',event=>{if(event.key==='ArrowLeft'){event.preventDefault();move(-1);}if(event.key==='ArrowRight'){event.preventDefault();move(1);}});
 dialog.addEventListener('click',event=>{if(event.target!==dialog)return;const rect=dialog.getBoundingClientRect();if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)dialog.close();});
 dialog.addEventListener('close',()=>{document.body.classList.remove('cv-viewer-open');lastFocus?.focus({preventScroll:true});});
})();
