/* VERDRALUX · envío de formularios (Netlify Forms) y medición sin cookies. */
(function(){
'use strict';
var EN=(document.documentElement.lang||'es').indexOf('en')===0;
function uid(){try{var u=localStorage.getItem('vlx-uid');if(!u){u=(crypto.randomUUID?crypto.randomUUID():String(Date.now())+Math.random().toString(16).slice(2));localStorage.setItem('vlx-uid',u)}return u}catch(_){return 'anon-'+Date.now()}}
function enc(o){var p=new URLSearchParams();Object.keys(o).forEach(function(k){p.append(k,o[k]==null?'':String(o[k]))});return p.toString()}
async function form(name,fields){
  var body=Object.assign({'form-name':name,'bot-field':''},fields);
  var r=await fetch('/',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:enc(body)});
  if(!r.ok)throw new Error('form '+r.status);return true;
}
async function api(path,data){
  var r=await fetch('/api/'+path,{method:data?'POST':'GET',headers:data?{'Content-Type':'application/json'}:{},body:data?JSON.stringify(data):undefined,cache:'no-store'});
  if(!r.ok)throw new Error('api '+r.status);return r.json();
}
function hit(ev){
  try{
    var page=location.pathname.replace(/\/index\.html$/,'/')||'/';
    var today=new Date().toISOString().slice(0,10),first=false;
    if(!ev){try{if(localStorage.getItem('vlx-day')!==today){localStorage.setItem('vlx-day',today);first=true}}catch(_){}}
    var ref='';try{if(document.referrer){var h=new URL(document.referrer).hostname;if(h!==location.hostname)ref=h}}catch(_){}
    var q=new URLSearchParams(location.search);
    var d=JSON.stringify({p:page,e:ev||'',n:first?1:0,r:ref,s:q.get('utm_source')||'',l:EN?'en':'es'});
    if(navigator.sendBeacon){navigator.sendBeacon('/api/hit',new Blob([d],{type:'application/json'}))}
    else fetch('/api/hit',{method:'POST',headers:{'Content-Type':'application/json'},body:d,keepalive:true});
  }catch(_){}
}
window.VLX={uid:uid,form:form,api:api,hit:hit,en:EN};
if(!/localhost|127\.0\.0\.1/.test(location.hostname))hit('');
})();
