/* VERDRALUX · pedido de prelanzamiento (reserva sin pago). */
(function(){
'use strict';
var EN=(document.documentElement.lang||'es').indexOf('en')===0;
/* Fecha de apertura del pago. Déjala en null hasta confirmarla; formato ISO, p. ej. '2027-03-01T10:00:00-06:00'. */
var LAUNCH=null;
var NAMES=EN?{grafito:'graphite',blanco:'white',titanio:'titanium'}:{grafito:'grafito',blanco:'blanco',titanio:'titanio'};
var L=EN?{
 check:'Fill in your name and email, choose a finish and tick the three boxes.',saving:'Saving your reservation…',
 done:'Done. Your VERDRALUX Four is reserved. We will write to you before payment opens.',
 local:'Saved on this device only. Sending it to a server will switch on with the final domain.',
 ro:'Could not save: your access to this preview is read-only.',err:'Could not save right now. Try again in a moment.',
 have:'You already have a reservation · finish: ',upd:'update reservation',cancel:'cancel reservation',confirm:'tap again to cancel',
 cancelled:'Reservation cancelled. You can reserve again whenever you like.',
 tbd:'Payment opening: date to be confirmed.',open:'Payment is open.',d:'d',h:'h',m:'min',left:'until payment opens'
}:{
 check:'Escribe tu nombre y correo, elige un acabado y marca las tres casillas.',saving:'Guardando tu reserva…',
 done:'Listo. Tu VERDRALUX Four está reservado. Te escribimos antes de abrir el pago.',
 local:'Guardado solo en este dispositivo. El envío a un servidor se activará con el dominio definitivo.',
 ro:'No se pudo guardar: tu acceso a esta vista previa es de solo lectura.',err:'No se pudo guardar ahora. Inténtalo de nuevo en un momento.',
 have:'Ya tienes una reserva · acabado: ',upd:'actualizar reserva',cancel:'cancelar reserva',confirm:'toca otra vez para cancelar',
 cancelled:'Reserva cancelada. Puedes volver a reservar cuando quieras.',
 tbd:'Apertura del pago: fecha por confirmar.',open:'El pago ya está abierto.',d:'d',h:'h',m:'min',left:'para abrir el pago'
};
var $=function(s){return document.querySelector(s)};
var form=$('#reservar');if(!form)return;
var msg=$('#rmsg'),btn=form.querySelector('button[type=submit]'),btnLbl=btn.querySelector('.lbl'),
    mine=$('#r-mine'),mineTxt=$('#r-mine-t'),cancelBtn=$('#r-cancel'),cd=$('#r-cd');
var BTN0=btnLbl.textContent;
var V=window.VLX;
function finish(){var r=form.querySelector('input[name=acab]:checked');return r?r.value:''}
function showMine(f){
  if(!f){mine.hidden=true;btnLbl.textContent=BTN0;return}
  mine.hidden=false;mineTxt.textContent=L.have+(NAMES[f]||f);btnLbl.textContent=L.upd;
}
function readMine(){try{return JSON.parse(localStorage.getItem('vlx-pre')||'null')}catch(_){return null}}
/* acabado sugerido por el asesor */
try{var sf=sessionStorage.getItem('vlx-finish');if(sf){var r0=form.querySelector('input[name=acab][value="'+sf+'"]');if(r0)r0.checked=true;sessionStorage.removeItem('vlx-finish')}}catch(_){}
/* reserva propia existente (guardada en este dispositivo) */
(function(){var d=readMine();if(d&&d.finish){showMine(d.finish);
  if(d.name)$('#r-nom').value=d.name;if(d.email)$('#r-mail').value=d.email;if(d.country)$('#r-pais').value=d.country;
  var r=form.querySelector('input[name=acab][value="'+d.finish+'"]');if(r)r.checked=true;}})();
function refreshCount(c){if(c&&c.available&&window.__vlxPaint)window.__vlxPaint(c)}
form.addEventListener('submit',async function(e){
  e.preventDefault();
  var nom=$('#r-nom').value.trim(),mail=$('#r-mail').value.trim(),f=finish();
  var ok=nom.length>1&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)&&f&&$('#r-age').checked&&$('#r-acept').checked&&$('#r-priv').checked;
  if(!ok){msg.textContent=L.check;return}
  btn.disabled=true;msg.textContent=L.saving;
  var id=V.uid(),pais=$('#r-pais').value||'';
  try{
    await V.form('reserva',{nombre:nom,email:mail,pais:pais,acabado:f,idioma:EN?'en':'es',mayor_edad:'si',acepta_condiciones:'si',acepta_privacidad:'si',id_reserva:id});
    try{refreshCount(await V.api('reserva',{id:id,finish:f,lang:EN?'en':'es'}))}catch(_){}
    try{localStorage.setItem('vlx-pre',JSON.stringify({finish:f,name:nom,email:mail,country:pais,ts:Date.now()}))}catch(_){}
    msg.textContent=L.done;showMine(f);
  }catch(err){msg.textContent=L.err}
  btn.disabled=false;
});
var armed=false;
cancelBtn.addEventListener('click',async function(){
  if(!armed){armed=true;cancelBtn.textContent=L.confirm;setTimeout(function(){armed=false;cancelBtn.textContent=L.cancel},4000);return}
  armed=false;cancelBtn.disabled=true;
  try{var d=readMine()||{};var id=V.uid();
    await V.form('reserva-cancelada',{id_reserva:id,email:d.email||'',acabado:d.finish||'',idioma:EN?'en':'es'});
    try{refreshCount(await V.api('reserva',{id:id,cancel:true}))}catch(_){}
    try{localStorage.removeItem('vlx-pre')}catch(_){}
    showMine(null);form.reset();msg.textContent=L.cancelled;
  }catch(err){msg.textContent=L.err}
  cancelBtn.disabled=false;cancelBtn.textContent=L.cancel;
});
/* cuenta regresiva */
function tick(){
  if(!LAUNCH){cd.textContent=L.tbd;return}
  var ms=new Date(LAUNCH)-Date.now();if(isNaN(ms)){cd.textContent=L.tbd;return}
  if(ms<=0){cd.textContent=L.open;return}
  var d=Math.floor(ms/864e5),h=Math.floor(ms%864e5/36e5),m=Math.floor(ms%36e5/6e4);
  cd.textContent=d+L.d+' '+h+L.h+' '+m+L.m+' '+L.left;setTimeout(tick,30000);
}
tick();
})();
