/* VERDRALUX · el proceso, escenas a pantalla completa guiadas por el scroll. Ilustrativo: sin instrucciones de cultivo. */
(function(){
'use strict';
var root=document.querySelector('.proc2');if(!root)return;
var RM=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
var scenes=[].slice.call(root.querySelectorAll('.psc')),N=scenes.length,INTRO=.7;
var intro=root.querySelector('.pintro'),rail=[].slice.call(root.querySelectorAll('.prail button')),bar=root.querySelector('.pbar');
function cl(v){return v<0?0:v>1?1:v}
/* marcadores anclados a un punto de la foto (object-fit: cover) */
function placeMarks(){scenes.forEach(function(sc){var img=sc.querySelector('.pimg img');if(!img)return;
  var W=sc.clientWidth,H=sc.clientHeight,iw=img.naturalWidth||+img.getAttribute('width'),ih=img.naturalHeight||+img.getAttribute('height');
  var s=Math.max(W/iw,H/ih),ox=(W-iw*s)/2,oy=(H-ih*s)/2;
  sc.querySelectorAll('.mk').forEach(function(m){m.style.setProperty('--k',s);m.style.left=(ox+parseFloat(m.dataset.fx)*iw*s)+'px';m.style.top=(oy+parseFloat(m.dataset.fy)*ih*s)+'px'})})}
/* líneas en vivo del monitor (sin cifras) */
var sparks=[].slice.call(root.querySelectorAll('.row svg path')).map(function(p,i){return {p:p,v:[],ph:i*1.7,amp:i===4?.04:.18+.05*i}});
function drawSparks(t){sparks.forEach(function(s){var pts=[],k,x,y;for(k=0;k<=40;k++){x=k*3;y=13-Math.sin((k*.35)+t/600+s.ph)*s.amp*28-Math.sin((k*.9)+t/350+s.ph*2)*s.amp*10;pts.push((k?'L':'M')+x+' '+y.toFixed(1))}s.p.setAttribute('d',pts.join(' '))})}
if(RM||!('IntersectionObserver' in window)){drawSparks(0);root.querySelectorAll('.it').forEach(function(e){e.classList.add('in')});
  window.addEventListener('resize',placeMarks);placeMarks();
  [].forEach.call(root.querySelectorAll('img'),function(i){i.addEventListener('load',placeMarks)});return}
root.classList.add('live');root.style.setProperty('--ph',(INTRO+N+1).toFixed(2));
var items=scenes.map(function(sc){return [].slice.call(sc.querySelectorAll('.it'))});
var active=false,H=0,top0=0;
function measure(){H=root.offsetHeight-innerHeight;placeMarks()}
function update(){
  var r=root.getBoundingClientRect(),p=cl(-r.top/(r.height-innerHeight||1)),x=p*(INTRO+N);
  if(bar)bar.style.width=(p*100)+'%';
  var it=cl(x/INTRO);
  intro.style.opacity=1-cl((it-.35)/.45);intro.style.transform='scale('+(1+.12*it)+')';
  var cur=0;
  scenes.forEach(function(sc,i){
    var s=x-INTRO-i,rev=i===0?cl((x-.2)/(INTRO-.2+.15)):cl((s+.35)/.35);
    var vis=rev>0&&s<1.4;sc.style.visibility=vis?'visible':'hidden';if(!vis)return;
    sc.style.zIndex=2+i;
    if(i===0){var k=1-rev;sc.style.clipPath='inset('+(k*22)+'% '+(k*30)+'% '+(k*22)+'% '+(k*30)+'% round '+(k*28)+'px)'}
    else sc.style.clipPath='inset('+((1-rev)*100)+'% 0 0 0)';
    var g=cl((s+.35)/1.35),img=sc.querySelector('.pimg');img.style.transform='scale('+(1.2-.2*g)+') translateY('+((1-g)*3)+'%)';
    var tin=cl((s+.08)/.28),tout=i===N-1?0:cl((s-.72)/.2),tx=sc.querySelector('.ptx');
    tx.style.opacity=tin*(1-tout);tx.style.transform='translateY('+((1-tin)*60-tout*40)+'px)';
    var hs=cl(s/.75);
    items[i].forEach(function(e,j){var th=+(e.dataset.at||j*.15);e.classList.toggle('in',hs>th&&tout<.6)});
    var i2=sc.querySelector('.img2');if(i2)i2.style.opacity=cl((s-.25)/.3);
    var tb=sc.querySelector('.trk b');if(tb){var f=cl((s+.05)/.85);tb.style.width=(f*100)+'%';
      [].forEach.call(sc.querySelectorAll('.phl span'),function(sp,k){sp.classList.toggle('on',f>=k*.42+.02)})}
    if(s>-.2)cur=i;
  });
  rail.forEach(function(b,i){b.classList.toggle('on',i===cur&&x>INTRO*.8)});
}
var t0=0;function loop(t){if(active){update();drawSparks(t);requestAnimationFrame(loop)}}
new IntersectionObserver(function(es){var a=es[0].isIntersecting;if(a&&!active){active=true;measure();requestAnimationFrame(loop)}else if(!a){active=false}},{rootMargin:'100px 0px'}).observe(root);
window.addEventListener('resize',measure);
[].forEach.call(root.querySelectorAll('img'),function(i){i.addEventListener('load',placeMarks)});
rail.forEach(function(b,i){b.addEventListener('click',function(){var y=root.getBoundingClientRect().top+scrollY,span=root.offsetHeight-innerHeight;
  window.scrollTo({top:y+span*((INTRO+i+.3)/(INTRO+N)),behavior:'smooth'})})});
measure();update();
})();
