/* VERDRALUX · contador de reservas en vivo (una reserva por persona). */
(function(){
'use strict';
var EN=(document.documentElement.lang||'es').indexOf('en')===0;
var L=EN?{off:'The live count will switch on with the final domain.',na:'The live count is not available in this view.',live:'Live · one reservation per person.'}
       :{off:'El conteo en vivo se activará con el dominio definitivo.',na:'El conteo no está disponible en esta vista.',live:'En vivo · una reserva por persona.'};
var FIN=['grafito','blanco','titanio'];
function paint(c){
  window.__vlxCount=c;
  document.querySelectorAll('[data-vlx-count]').forEach(function(el){
    var k=el.getAttribute('data-vlx-count');var v=c[k];
    el.textContent=(typeof v==='number')?v.toLocaleString(EN?'en-US':'es-MX'):'—';
  });
  document.querySelectorAll('[data-vlx-count-bar]').forEach(function(el){
    var k=el.getAttribute('data-vlx-count-bar');var p=c.total?Math.round(100*(c[k]||0)/c.total):0;
    el.style.width=p+'%';
  });
  try{window.dispatchEvent(new CustomEvent('vlx-count',{detail:c}))}catch(_){}
}
function hideOpt(){document.querySelectorAll('[data-vlx-count-opt]').forEach(function(el){el.hidden=true})}
function note(t){document.querySelectorAll('[data-vlx-count-note]').forEach(function(el){el.textContent=t})}
function vis(on){document.querySelectorAll('[data-vlx-count-opt],.pv-cnt').forEach(function(el){el.hidden=!on})}
window.__vlxPaint=function(c){if(c.total<MIN){vis(false);note('');window.__vlxCount=c;return}vis(true);paint(c);note(L.live)};
var MIN=10; /* el contador público aparece a partir de 10 reservas */
async function start(){
  if(!document.querySelector('[data-vlx-count]'))return;
  try{var c=await window.VLX.api('count');window.__vlxPaint(c)}
  catch(e){note(L.na);hideOpt();window.__vlxCount={available:false}}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
