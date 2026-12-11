/* Quotes entered by the visitor only. No network, storage or restaurant prices. */
(function(root,factory){
 'use strict';
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 if(root&&root.document){
  const start=()=>initialise(root.document,api);
  if(root.document.readyState==='loading')root.document.addEventListener('DOMContentLoaded',start,{once:true});else start();
 }
 function initialise(doc,core){
  const form=doc.getElementById('bf-quote-form');if(!form)return;
  const en=doc.documentElement.lang.startsWith('en');
  const adults=doc.getElementById('bf-adults'),children=doc.getElementById('bf-children');
  const result=doc.getElementById('bf-quote-result'),error=doc.getElementById('bf-quote-error');
  const money=new Intl.NumberFormat(en?'en-US':'es-PE',{style:'currency',currency:'PEN'});
  const read=id=>doc.getElementById(id).value;
  const childRequirements=()=>{for(const prefix of ['a','b'])doc.getElementById('bf-'+prefix+'-child').required=Number(children.value)>0;};
  childRequirements();
  form.addEventListener('input',()=>{childRequirements();result.hidden=true;error.hidden=true;});
  form.addEventListener('reset',()=>{result.hidden=true;error.hidden=true;setTimeout(childRequirements,0);});
  form.addEventListener('submit',event=>{event.preventDefault();doc.getElementById('bf-calculate').click();});
  doc.getElementById('bf-calculate').addEventListener('click',()=>{
   error.hidden=true;result.hidden=true;if(!form.reportValidity())return;
   try{
    const group={adults:adults.value,children:children.value};
    const quote=prefix=>({adultPrice:read('bf-'+prefix+'-adult'),childPrice:read('bf-'+prefix+'-child'),drinks:read('bf-'+prefix+'-drinks'),transport:read('bf-'+prefix+'-transport'),extras:read('bf-'+prefix+'-extras')});
    const data=core.compareQuotes(group,quote('a'),quote('b'));
    doc.getElementById('bf-total-a').textContent=money.format(data.a.total);
    doc.getElementById('bf-total-b').textContent=money.format(data.b.total);
    doc.getElementById('bf-per-person-a').textContent=money.format(data.a.perPerson);
    doc.getElementById('bf-per-person-b').textContent=money.format(data.b.perPerson);
    doc.getElementById('bf-difference').textContent=money.format(data.difference);
    doc.getElementById('bf-comparison-text').textContent=data.lower==='equal'?(en?'Both entered quotes have the same total.':'Las dos cotizaciones introducidas tienen el mismo total.'):(en?'Quote '+data.lower.toUpperCase()+' has the lower entered total.':'La propuesta '+data.lower.toUpperCase()+' tiene el menor total introducido.');
    result.hidden=false;
   }catch(_){error.textContent=en?'Check guest numbers and enter valid, non-negative quote amounts.':'Revisa las cantidades de personas e introduce importes válidos, sin valores negativos.';error.hidden=false;}
  });
 }
})(typeof window!=='undefined'?window:null,function(){
 'use strict';
 function count(value,min){const n=Number(value);if(String(value).trim()===''||!Number.isInteger(n)||n<min)throw new Error('Invalid guest count');return n;}
 function cents(value,required){
  if(value===undefined||value===null||String(value).trim()===''){if(required)throw new Error('Quote amount required');return 0;}
  const n=Number(value);if(!Number.isFinite(n)||n<0)throw new Error('Invalid amount');
  const c=Math.round((n+Number.EPSILON)*100);if(!Number.isSafeInteger(c))throw new Error('Amount too large');return c;
 }
 function calculateQuote(group,quote){
  const adults=count(group.adults,1),children=count(group.children,0),guests=adults+children;
  const adult=cents(quote.adultPrice,true),child=cents(quote.childPrice,children>0);
  const totalCents=adults*adult+children*child+cents(quote.drinks,false)+cents(quote.transport,false)+cents(quote.extras,false);
  if(!Number.isSafeInteger(totalCents))throw new Error('Total too large');
  return{totalCents,total:totalCents/100,perPerson:Math.round(totalCents/guests)/100,guests};
 }
 function compareQuotes(group,first,second){const a=calculateQuote(group,first),b=calculateQuote(group,second);return{a,b,difference:Math.abs(a.totalCents-b.totalCents)/100,lower:a.totalCents===b.totalCents?'equal':a.totalCents<b.totalCents?'a':'b'};}
 return{calculateQuote,compareQuotes};
});
