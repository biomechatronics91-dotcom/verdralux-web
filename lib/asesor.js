/* VERDRALUX · asesor de ventas con IA.
   Habla con /api/asesor (función de Netlify). La clave del modelo está solo en el servidor.
   Si el servidor no tiene clave configurada, el asesor no se muestra. */
(function(){
'use strict';
var EN=(document.documentElement.lang||'es').indexOf('en')===0;
var PRE=EN?'preventa-en.html':'preventa.html';
var PRIV=EN?'legal-en.html#privacidad':'legal.html#privacidad';
var L=EN?{
 fab:'ask the advisor',nav:'advisor',title:'VERDRALUX advisor',tag:'Automatic assistant, with AI when available · it can make mistakes. Messages answered by AI are processed by Anthropic via Netlify and are not stored.',
 hello:'Hi, I am the VERDRALUX advisor. I can tell you how the Four works, what the no-payment reservation includes, and help if you are a business or need something custom. What brings you here?',
 ph:'Write your message…',send:'send',close:'close',
 chips:['How does it work?','What does the pre-order include?','I am a business or retailer','I need something custom'],
 goto:'go to the reservation form →',think:'…',
 rate:'Too many messages in a row. Wait a few minutes and try again.',tope:'The advisor is resting for today. Leave your email on the waitlist and we will write to you.',
 busy:'The advisor is busy right now. Try again in a minute.',err:'I could not answer right now. Try again in a moment.',
 kT:'contact the VERDRALUX team',kN:'Name',kE:'Company (optional)',kM:'Email',kP:'Country',kTel:'Phone (optional)',kR:'Your request',
 kAge:'I confirm I am of legal age in my country of residence.',kPriv:'I agree to be contacted about this request and accept the <a href="'+PRIV+'" target="_blank" rel="noopener">privacy policy</a>.',
 kSend:'send to the team',kOk:'Sent. The team will reply to ',kBad:'Check your email and tick both boxes.',kFail:'It could not be sent. Try again.',
 sent:'[I sent the contact form to the team.]'
}:{
 fab:'pregunta al asesor',nav:'asesor',title:'Asesor VERDRALUX',tag:'Asistente automático, con IA cuando está disponible · puede equivocarse. Los mensajes que responde la IA se procesan con Anthropic a través de Netlify y no se guardan.',
 hello:'Hola, soy el asesor de VERDRALUX. Te cuento cómo funciona el Four, qué incluye la reserva sin pago y te ayudo si eres empresa o buscas algo a la medida. ¿Qué te trae por aquí?',
 ph:'Escribe tu mensaje…',send:'enviar',close:'cerrar',
 chips:['¿Cómo funciona?','¿Qué incluye la preventa?','Soy empresa o distribuidor','Quiero algo a la medida'],
 goto:'ir al formulario de reserva →',think:'…',
 rate:'Demasiados mensajes seguidos. Espera unos minutos y vuelve a intentarlo.',tope:'El asesor descansa por hoy. Deja tu correo en la lista de espera y te escribimos.',
 busy:'El asesor está ocupado ahora. Inténtalo en un minuto.',err:'No pude responder ahora. Inténtalo de nuevo en un momento.',
 kT:'contacto con el equipo VERDRALUX',kN:'Nombre',kE:'Empresa (opcional)',kM:'Correo electrónico',kP:'País',kTel:'Teléfono (opcional)',kR:'Tu solicitud',
 kAge:'Confirmo que soy mayor de edad en mi país de residencia.',kPriv:'Acepto que me contacten sobre esta solicitud y la <a href="'+PRIV+'" target="_blank" rel="noopener">política de privacidad</a>.',
 kSend:'enviar al equipo',kOk:'Enviado. El equipo te responderá a ',kBad:'Revisa tu correo y marca las dos casillas.',kFail:'No se pudo enviar. Inténtalo de nuevo.',
 sent:'[Envié el formulario de contacto al equipo.]'
};
var CSS='.vlx-fab{position:fixed;right:16px;bottom:16px;z-index:80;width:56px;height:56px;display:grid;place-items:center;border-radius:50%;border:1px solid #C7F03C;background:#0E0E0E;color:#C7F03C;cursor:pointer;box-shadow:0 8px 24px rgba(0,0,0,.5);padding:0}'
+'.vlx-fab svg{width:24px;height:24px}'
+'.has-vlx-nav .vlx-fab{display:none}'
+'.vlx-nav svg{width:16px;height:16px;margin-right:-4px}'
+'.vlx-nav[aria-expanded=true]{border-color:#C7F03C;color:#C7F03C}'
+'.vlx-fab:focus-visible,.vlx-p button:focus-visible,.vlx-p input:focus-visible{outline:2px solid #C7F03C;outline-offset:2px}'
+'.vlx-p{position:fixed;right:var(--gut,20px);top:88px;z-index:81;width:min(400px,calc(100vw - 24px));height:min(600px,calc(100vh - 108px));display:flex;flex-direction:column;background:#0E0E0E;border:1px solid rgba(255,255,255,.22);border-radius:18px;box-shadow:0 24px 60px rgba(0,0,0,.6);color:#F1F0EB;font:400 15px/1.5 "Space Grotesk",system-ui,sans-serif;overflow:hidden}'
+'.vlx-p[hidden],.vlx-fab[hidden],.vlx-c[hidden]{display:none!important}'
+'.vlx-h{display:flex;align-items:flex-start;gap:12px;padding:16px 18px;border-bottom:1px solid rgba(255,255,255,.11)}'
+'.vlx-h b{display:block;font:400 20px/1.1 "Anton",Impact,sans-serif;letter-spacing:.02em;text-transform:uppercase}'
+'.vlx-h small{display:block;color:#8C8A84;font-size:12px;line-height:1.35;margin-top:4px}'
+'.vlx-x{margin-left:auto;flex:none;width:36px;height:36px;border-radius:50%;border:1px solid rgba(255,255,255,.22);background:none;color:#F1F0EB;font-size:18px;cursor:pointer}'
+'.vlx-m{flex:1;overflow-y:auto;padding:16px 18px;display:flex;flex-direction:column;gap:10px;overscroll-behavior:contain}'
+'.vlx-b{max-width:88%;padding:10px 14px;border-radius:14px;white-space:pre-wrap;word-wrap:break-word}'
+'.vlx-b.a{background:#181818;border:1px solid rgba(255,255,255,.11);align-self:flex-start;color:#CFCDC6}'
+'.vlx-b.u{background:#C7F03C;color:#0A0A0A;align-self:flex-end}'
+'.vlx-go{align-self:flex-start;display:inline-block;padding:10px 16px;border-radius:999px;background:#C7F03C;color:#0A0A0A;font:600 12px/1.2 "Space Grotesk",sans-serif;letter-spacing:.05em;text-transform:uppercase;text-decoration:none}'
+'.vlx-c{display:flex;flex-wrap:wrap;gap:8px;padding:0 18px 10px}'
+'.vlx-c button{border:1px solid rgba(255,255,255,.22);background:none;color:#CFCDC6;border-radius:999px;padding:8px 12px;font:500 12.5px/1.2 "Space Grotesk",sans-serif;cursor:pointer}'
+'.vlx-ci{padding:0;align-self:flex-start}'
+'.vlx-c button:hover{border-color:#F1F0EB;color:#F1F0EB}'
+'.vlx-f{display:flex;gap:8px;padding:12px 14px;border-top:1px solid rgba(255,255,255,.11)}'
+'.vlx-f input{flex:1;min-width:0;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.3);color:#F1F0EB;font:500 15px/1.2 "Space Grotesk",sans-serif;padding:12px 14px;border-radius:8px}'
+'.vlx-f button{border:0;border-radius:8px;background:#C7F03C;color:#0A0A0A;font:600 12px/1 "Space Grotesk",sans-serif;letter-spacing:.06em;text-transform:uppercase;padding:0 14px;cursor:pointer}'
+'.vlx-f button:disabled{opacity:.5;cursor:wait}'
+'body:has(.nav.open) .vlx-fab{display:none}'
+'@media(max-width:980px){.has-vlx-nav .vlx-fab{display:grid}.vlx-p{top:auto;right:12px;bottom:12px;height:min(620px,calc(100vh - 24px))}}'

+'.vlx-k{align-self:stretch;background:#141414;border:1px solid rgba(199,240,60,.45);border-radius:14px;padding:14px;display:flex;flex-direction:column;gap:8px}'
+'.vlx-k b{font:600 12px/1.2 "Space Grotesk",sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#C7F03C}'
+'.vlx-k label{display:flex;flex-direction:column;gap:3px;font-size:12px;color:#8C8A84}'
+'.vlx-k input,.vlx-k textarea{background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.25);color:#F1F0EB;font:500 14px/1.35 "Space Grotesk",sans-serif;padding:8px 10px;border-radius:8px}'
+'.vlx-k textarea{min-height:72px;resize:vertical}'
+'.vlx-k .ck{flex-direction:row;align-items:flex-start;gap:8px;color:#CFCDC6}'
+'.vlx-k .ck input{margin-top:2px;accent-color:#C7F03C}'
+'.vlx-k a{color:#C7F03C}'
+'.vlx-k button{align-self:flex-start;border:0;border-radius:999px;background:#C7F03C;color:#0A0A0A;font:600 12px/1.2 "Space Grotesk",sans-serif;letter-spacing:.05em;text-transform:uppercase;padding:10px 16px;cursor:pointer}'
+'.vlx-k button:disabled{opacity:.5;cursor:wait}'
+'.vlx-k .msg{font-size:12.5px;color:#CFCDC6;margin:0}'
+'.vlx-k .msg.e{color:#ff7a5c}';

function el(t,c,txt){var e=document.createElement(t);if(c)e.className=c;if(txt!=null)e.textContent=txt;return e}
var KEY='vlx-asesor';
var busy=false,hist=[],box,fab,panel,inp,sendB,chips;
function save(){try{sessionStorage.setItem(KEY,JSON.stringify(hist.slice(-30)))}catch(_){}}
function load(){try{var h=JSON.parse(sessionStorage.getItem(KEY)||'[]');if(Array.isArray(h))hist=h.filter(function(x){return x&&(x.r==='u'||x.r==='a')&&typeof x.t==='string'})}catch(_){}}
function add(cls,t){var b=el('div','vlx-b '+cls,t);box.appendChild(b);box.scrollTop=box.scrollHeight;return b}
function addGo(f){
  var here=location.pathname.split('/').pop();
  var a=el('a','vlx-go',L.goto);a.href=PRE+'#reservar';
  a.addEventListener('click',function(ev){
    try{if(f)sessionStorage.setItem('vlx-finish',f)}catch(_){}
    if(here===PRE){ev.preventDefault();var fm=document.getElementById('reservar');
      if(f){var r=fm&&fm.querySelector('input[name=acab][value="'+f+'"]');if(r)r.checked=true}
      if(fm){fm.scrollIntoView({behavior:'smooth',block:'start'});var n=document.getElementById('r-nom');if(n)setTimeout(function(){n.focus({preventScroll:true})},600)}}
  });
  box.appendChild(a);box.scrollTop=box.scrollHeight;
}
var nK=0;
function fld(lab,name,type,val,req){var l=el('label');l.appendChild(document.createTextNode(lab));
  var i=type==='area'?el('textarea'):el('input');if(type!=='area')i.type=type;i.name=name;i.id='vlxk'+(++nK)+name;
  if(val)i.value=val;if(req)i.required=true;i.maxLength=type==='area'?1200:120;
  if(type==='email')i.autocomplete='email';if(name==='nombre')i.autocomplete='name';if(name==='telefono')i.autocomplete='tel';
  l.appendChild(i);return l}
function ck(html){var l=el('label','ck');var i=el('input');i.type='checkbox';l.appendChild(i);var s=el('span');s.innerHTML=html;l.appendChild(s);return l}
function addContact(d){
  d=d||{};var f=el('form','vlx-k');f.noValidate=true;
  f.appendChild(el('b',null,L.kT));
  f.appendChild(fld(L.kN,'nombre','text',d.nombre,true));
  f.appendChild(fld(L.kE,'empresa','text',d.empresa));
  f.appendChild(fld(L.kM,'email','email','',true));
  f.appendChild(fld(L.kP,'pais','text',d.pais));
  f.appendChild(fld(L.kTel,'telefono','tel',''));
  f.appendChild(fld(L.kR,'resumen','area',d.resumen,true));
  var a1=ck(L.kAge),a2=ck(L.kPriv);f.appendChild(a1);f.appendChild(a2);
  var bt=el('button',null,L.kSend);bt.type='submit';f.appendChild(bt);
  var m=el('p','msg');m.setAttribute('role','status');f.appendChild(m);
  f.addEventListener('submit',async function(e){
    e.preventDefault();
    var v=function(n){return (f.elements[n].value||'').trim()};
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v('email'))||!v('nombre')||!a1.querySelector('input').checked||!a2.querySelector('input').checked){m.className='msg e';m.textContent=L.kBad;return}
    bt.disabled=true;m.className='msg';m.textContent='…';
    try{
      await window.VLX.form('asesor-contacto',{tipo:d.tipo||'otro',nombre:v('nombre'),empresa:v('empresa'),email:v('email'),pais:v('pais'),telefono:v('telefono'),
        resumen:v('resumen'),idioma:EN?'en':'es',pagina:location.pathname,mayor_edad:'si',acepta_privacidad:'si'});
      try{window.VLX.hit('lead-asesor')}catch(_){}
      m.textContent=L.kOk+v('email')+'.';
      Array.prototype.forEach.call(f.elements,function(x){x.disabled=true});
      hist.push({r:'u',t:L.sent});save();
    }catch(err){m.className='msg e';m.textContent=L.kFail;bt.disabled=false}
  });
  box.appendChild(f);box.scrollTop=box.scrollHeight;
}
/* ---------- modo guiado (sin IA, sin costo): responde por temas con datos publicados ---------- */
function norm(s){return (s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')}
var G=[
 {id:'cultivo',k:/como cultiv|consejo.*cultiv|cuanto (rinde|produce|da)|rendimiento|cosecha.*gramos|gramos|dosis|nutrient|fertiliz|grow tip|how to grow|yield|dose|nutrient/,
  es:'No damos instrucciones de cultivo, rendimientos ni dosis. Lo que sí hace el Four es medir y ajustar luz, aire y riego dentro de los límites que tú fijas, y avisarte cuando la planta cierra su ciclo. ¿Te cuento cómo funciona?',
  en:'We do not give growing instructions, yields or doses. What the Four does is measure and adjust light, air and watering within the limits you set, and tell you when the plant finishes its cycle. Want to know how it works?',ch:['funciona','preventa']},
 {id:'legal',k:/legal|ley|permis|licencia|menor|edad|cannabis|marihuana|law|allowed|age|minor|license/,
  es:'Es un equipo para plantas de interior, solo para mayores de edad. Su uso con cannabis solo está previsto donde la ley lo permita, y cada comprador es responsable de cumplir la ley de su país. La edad se verifica al pagar y al entregar.',
  en:'It is equipment for indoor plants, for adults only. Use with cannabis is only intended where the law allows it, and each buyer is responsible for following the law in their country. Age is checked at payment and delivery.',ch:['preventa']},
 {id:'medida',k:/a la medida|a medida|personaliz|custom|8 modulos|ocho modulos|segundo bloque|edicion (especial|limitada)|grafica|volumen|bespoke|tailor|special edition|bulk/,
  es:'Atendemos pedidos a la medida: configuraciones como ampliar de 4 a 8 módulos con un segundo bloque, acabados o gráfica especial y pedidos por volumen. Precio, plazos y viabilidad los define el equipo en cada caso. Déjame tu solicitud y te responden con una propuesta.',
  en:'We take custom requests: configurations such as going from 4 to 8 modules with a second block, special finishes or graphics, and volume orders. Price, timing and feasibility are set by the team case by case. Leave your request and they will reply with a proposal.',act:'contacto:a_medida'},
 {id:'b_dist',k:/^distribucion o tienda$|^distribution or store$/,es:'Perfecto. Cuéntame en el formulario tu ciudad, tipo de tienda y volumen aproximado, y el equipo te escribe con condiciones.',en:'Great. Tell us your city, type of store and rough volume in the form, and the team will write to you with terms.',act:'contacto:distribuidor'},
 {id:'b_esp',k:/^hotel, oficina o interiorismo$|^hotel, office or interior design$/,es:'Buena opción: el Four está pensado como mueble para estar a la vista. Deja en el formulario el espacio y cuántas unidades imaginas.',en:'Good fit: the Four is designed as furniture to be on display. Leave the space and how many units you have in mind in the form.',act:'contacto:espacios'},
 {id:'b_marca',k:/^marca o colaboracion$|^brand or collaboration$/,es:'Nos interesan las ediciones especiales con marcas. Cuéntanos tu idea en el formulario y el equipo te contacta.',en:'We are interested in special editions with brands. Tell us your idea in the form and the team will contact you.',act:'contacto:marca'},
 {id:'b_prensa',k:/^prensa o inversion$|^press or investment$/,es:'Con gusto. Deja tus datos y el motivo en el formulario y el equipo te responde.',en:'Happy to. Leave your details and reason in the form and the team will reply.',act:'contacto:prensa'},
 {id:'empresa',k:/empresa|distribu|tienda|mayoreo|mayorista|dispensari|negocio|revend|b2b|retail|wholesale|business|store|reseller|distributor|dispensar/,
  es:'Trabajamos con distribuidores y tiendas donde la venta sea legal, interiorismo, hoteles y showrooms, marcas, prensa e inversión. Todavía no hay condiciones comerciales publicadas: el equipo prepara cada propuesta. ¿Qué tipo de negocio tienes?',
  en:'We work with distributors and stores where sale is legal, interior design, hotels and showrooms, brands, press and investors. There are no published trade terms yet: the team prepares each proposal. What kind of business are you?',ch:['b_dist','b_esp','b_marca','b_prensa']},
 {id:'precio',k:/precio|cuesta|cuanto vale|cuanto es|costo|deposito|pagar|pago|barato|caro|descuento|price|cost|how much|deposit|pay|discount/,
  es:'El precio y el depósito todavía no están cerrados. Se anuncian primero a quienes reservan y a la lista de espera. La reserva no cuesta nada y no te obliga a comprar: cuando se abra el pago, te escribimos antes que a nadie.',
  en:'Price and deposit are not set yet. They will be announced first to people who reserve and to the waitlist. Reserving costs nothing and does not commit you: when payment opens, we write to you first.',act:'reserva',ch:['preventa']},
 {id:'reservar',k:/reserv|apart|lo quiero|quiero uno|quiero comprar|comprar|compra|buy|reserve|order one|i want one/,
  es:'Reservar es gratis: dejas nombre, correo, país y acabado, sin pago y sin compromiso, y puedes cancelar cuando quieras.',
  en:'Reserving is free: you leave your name, email, country and finish, with no payment or commitment, and you can cancel any time.',act:'reserva'},
 {id:'preventa',k:/preventa|pre-?venta|que incluye|incluye|que trae|pre-?order|includ/,
  es:'La preventa incluye el mueble en el acabado que elijas (grafito, blanco o titanio), cápsulas vacías con sustrato y la app para iOS y Android. No incluye semillas. Hoy reservas sin pagar; al abrir el pago confirmas con un depósito y el resto se paga antes del envío.',
  en:'The pre-order includes the unit in your chosen finish (graphite, white or titanium), empty pods with substrate and the iOS and Android app. Seeds are not included. Today you reserve without paying; when payment opens you confirm with a deposit and pay the rest before shipping.',ch:['reservar','precio']},
 {id:'entrega',k:/envio|envian|entrega|cuando (sale|llega|esta)|fecha|pais|paises|mexico|espana|estados unidos|canada|ship|deliver|when|release|country|countries/,
  es:'Fecha de entrega, países, envío e impuestos todavía están por confirmar. Se avisa primero a quienes reservan. Si me dices tu país al reservar, el equipo lo tiene en cuenta.',
  en:'Delivery date, countries, shipping and taxes are still to be confirmed. People who reserve hear first. If you add your country when reserving, the team takes it into account.',ch:['reservar']},
 {id:'funciona',k:/como funciona|funciona|que hace|automat|sensor|inteligen|vigila|how does|how it works|what does it do|smart/,
  es:'Colocas tu semilla en una cápsula y el módulo la reconoce. Desde ahí mide sin descanso luz, temperatura, humedad, agua y fugas, ajusta ventilación, luz y riego dentro de tus reglas, te explica cada cambio en la app y te avisa cuando la planta está lista. La cosecha la decides tú.',
  en:'You put your seed in a pod and the module recognises it. From then on it constantly measures light, temperature, humidity, water and leaks, adjusts ventilation, light and watering within your rules, explains every change in the app and tells you when the plant is ready. You decide on the harvest.',ch:['tamano','app','preventa']},
 {id:'tamano',k:/medidas|tamano|dimension|cuanto mide|alto|ancho|grande|espacio|cabe|size|dimension|how big|tall|wide|fit|ficha|especificac|spec|consumo|electric|ruido|peso|watt|noise|weight/,
  es:'Medidas de referencia: 166 × 144 × 210 cm (finales por confirmar). Cuatro módulos de unos 60 × 60 cm con 150 cm libres, ampliable a 8. Depósito de unos 90 L. Consumo, ruido, peso y certificaciones aún por confirmar. La ficha técnica en PDF está en la sección «ficha» del inicio.',
  en:'Reference size: 166 × 144 × 210 cm (final size to be confirmed). Four modules of about 60 × 60 cm with 150 cm of clearance, expandable to 8. Water tank of about 90 L. Power, noise, weight and certifications still to be confirmed. The spec sheet PDF is in the "spec" section of the home page.',ch:['acabados','preventa']},
 {id:'capsulas',k:/capsul|semilla|variedad|cepa|genetica|seed|pod|strain/,
  es:'Las cápsulas se venden vacías, con sustrato y sin semilla: no vendemos semillas. Tú colocas la que hayas conseguido legalmente donde vives. Las cuatro series de etiqueta son un concepto y hoy no están a la venta.',
  en:'Pods are sold empty, with substrate and no seed: we do not sell seeds. You add one you obtained legally where you live. The four label series are a concept and are not on sale today.',ch:['funciona','preventa']},
 {id:'app',k:/app|internet|wifi|celular|movil|telefono inteligente|offline|sin conexion|phone|cloud|nube/,
  es:'La app para iOS y Android te avisa cuando la planta está lista y solo si algo se sale de rango, y explica cada ajuste. Funciona sin internet: las reglas corren en el equipo y la nube solo sincroniza la app y el historial.',
  en:'The iOS and Android app tells you when the plant is ready, alerts you only when something is out of range and explains every adjustment. It works without internet: rules run on the unit and the cloud only syncs the app and history.',ch:['funciona','preventa']},
 {id:'seguridad',k:/fuga|segur|derrame|inunda|incendio|leak|safe|flood|fire/,
  es:'Tiene bandeja de contención integral, seis sensores de fuga y reglas de seguridad que no se pueden apagar: cierra la válvula ante una fuga, pausa el riego y baja la luz si abres la puerta y avisa si el depósito está bajo. Ensayos y certificaciones, por confirmar.',
  en:'It has a full containment tray, six leak sensors and safety rules that cannot be switched off: it closes the valve on a leak, pauses watering and dims the light when the door opens, and warns when the tank is low. Testing and certifications to be confirmed.',ch:['funciona','preventa']},
 {id:'acabados',k:/acabado|color|grafito|blanco|titanio|vidrio|cristal|transparent|oscuro|translucid|finish|graphite|white|titanium|glass/,
  es:'Tres acabados de corona y zócalo: grafito, blanco o titanio. El vidrio cambia entre translúcido (pasa la luz, no la vista), transparente para enseñarlo y oscuro para la noche. Puedes elegir acabado al reservar.',
  en:'Three finishes for the crown and base: graphite, white or titanium. The glass switches between translucent (light through, no view), clear to show it off and dark for the night. You choose the finish when reserving.',act:'reserva'},
 {id:'garantia',k:/garantia|devoluc|reembols|soporte|warranty|return|refund|support/,
  es:'Garantía, devoluciones y reembolso del depósito están por confirmar y se publicarán antes de abrir el pago. La reserva actual no cobra nada.',
  en:'Warranty, returns and deposit refund terms are to be confirmed and will be published before payment opens. The current reservation charges nothing.',ch:['reservar']},
 {id:'contacto',k:/contact|correo|email|mail|hablar con|persona|humano|asesor real|llamar|telefono|whatsapp|human|call|talk to/,
  es:'El correo público aún no está publicado, pero puedes dejar tu mensaje aquí y el equipo te responde por correo.',
  en:'The public email is not published yet, but you can leave your message here and the team will reply by email.',act:'contacto:consulta'},
 {id:'saludo',k:/^(hola|buenas|buenos dias|buenas tardes|hey|hi|hello|que tal)\b/,
  es:'¡Hola! ¿Buscas un VERDRALUX Four para tu casa, o vienes por tu empresa o un pedido a la medida?',en:'Hi! Are you looking at a VERDRALUX Four for your home, or are you here for your business or a custom order?',ch:['funciona','empresa','medida']}
];
var GCH={es:{funciona:'¿Cómo funciona?',preventa:'¿Qué incluye la preventa?',reservar:'Quiero reservar',precio:'¿Cuánto cuesta?',empresa:'Soy empresa o distribuidor',medida:'Quiero algo a la medida',tamano:'Medidas y ficha',app:'La app',acabados:'Acabados y vidrio',
  b_dist:'Distribución o tienda',b_esp:'Hotel, oficina o interiorismo',b_marca:'Marca o colaboración',b_prensa:'Prensa o inversión',contacto:'Hablar con el equipo'},
 en:{funciona:'How does it work?',preventa:'What does the pre-order include?',reservar:'I want to reserve',precio:'How much is it?',empresa:'I am a business or retailer',medida:'I need something custom',tamano:'Size and specs',app:'The app',acabados:'Finishes and glass',
  b_dist:'Distribution or store',b_esp:'Hotel, office or interior design',b_marca:'Brand or collaboration',b_prensa:'Press or investment',contacto:'Talk to the team'}};
var GNO={es:'No tengo una respuesta exacta para eso. Puedo contarte cómo funciona, qué incluye la preventa o pasarle tu pregunta al equipo para que te responda por correo.',
 en:'I do not have an exact answer for that. I can tell you how it works, what the pre-order includes, or pass your question to the team so they reply by email.'};
function guion(q){
  var n=norm(q),best=null;
  for(var i=0;i<G.length;i++){if(G[i].k.test(n)){best=G[i];break}}
  var lg=EN?'en':'es';
  if(!best)return {t:GNO[lg],ch:['funciona','preventa','contacto'],act:null};
  return {t:best[lg],ch:best.ch||[],act:best.act||null};
}

var IA=false;
function addChips(ids){if(!ids||!ids.length)return;var d=el('div','vlx-c vlx-ci');ids.forEach(function(id){var t=GCH[EN?'en':'es'][id];if(!t)return;var bt=el('button',null,t);bt.type='button';bt.onclick=function(){d.remove();ask(t)};d.appendChild(bt)});box.appendChild(d);box.scrollTop=box.scrollHeight}
function doAct(a,q){if(!a)return;if(a==='reserva')addGo();else if(a.indexOf('contacto:')===0)addContact({tipo:a.slice(9),resumen:q})}
function local(q,b){var r=guion(q);b.textContent=r.t;hist.push({r:'a',t:r.t});save();doAct(r.act,q);addChips(r.ch)}
async function ask(q){
  q=(q||'').trim().slice(0,800);if(!q||busy)return;busy=true;sendB.disabled=true;chips.hidden=true;
  add('u',q);hist.push({r:'u',t:q});inp.value='';
  var b=add('a',L.think),txt='',acts=[],err=null;
  if(!IA){local(q,b);busy=false;sendB.disabled=false;inp.focus();return}
  try{
    var r=await fetch('/api/asesor',{method:'POST',headers:{'Content-Type':'application/json'},cache:'no-store',
      body:JSON.stringify({m:hist.slice(-24),lang:EN?'en':'es',p:location.pathname})});
    if(!r.ok){var j={};try{j=await r.json()}catch(_){}throw {code:j.error||'fallo'}}
    var rd=r.body.getReader(),dec=new TextDecoder(),buf='';
    for(;;){var c=await rd.read();if(c.done)break;buf+=dec.decode(c.value,{stream:true});
      var i;while((i=buf.indexOf('\n'))>=0){var line=buf.slice(0,i);buf=buf.slice(i+1);if(!line)continue;
        var o;try{o=JSON.parse(line)}catch(_){continue}
        if(o.t){txt+=o.t;b.textContent=txt;box.scrollTop=box.scrollHeight}
        else if(o.a)acts.push(o.a);else if(o.error)err=o.error}}
    if(err&&!txt)throw {code:err};
    txt=txt.trim();if(!txt)throw {code:'fallo'};
    b.textContent=txt;hist.push({r:'a',t:txt});save();
    acts.forEach(function(a){if(a.tipo==='reserva')addGo(a.acabado);else if(a.tipo==='contacto')addContact(a.datos)});
  }catch(e){
    /* sin IA disponible (tope, límite, error): responde el modo guiado */
    if(e&&e.code==='tope')IA=false;
    local(q,b);
  }
  busy=false;sendB.disabled=false;inp.focus();
}
function build(){
  var st=el('style');st.textContent=CSS;document.head.appendChild(st);
  var ICON='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/><path d="M8.5 11h.01M12 11h.01M15.5 11h.01"/></svg>';fab=el('button','vlx-fab');fab.type='button';fab.setAttribute('aria-haspopup','dialog');fab.setAttribute('aria-label',L.fab);fab.title=L.fab;fab.innerHTML=ICON;
  var navR=document.querySelector('.nav .r'),navB=null;if(navR){navB=el('button','btn vlx-nav');navB.type='button';navB.setAttribute('aria-haspopup','dialog');navB.setAttribute('aria-expanded','false');navB.innerHTML=ICON;navB.appendChild(document.createTextNode(L.nav));navR.insertBefore(navB,navR.firstChild);document.documentElement.classList.add('has-vlx-nav')}
  panel=el('section','vlx-p');panel.hidden=true;panel.setAttribute('role','dialog');panel.setAttribute('aria-label',L.title);
  var h=el('div','vlx-h'),ht=el('div');ht.appendChild(el('b',null,L.title));ht.appendChild(el('small',null,L.tag));h.appendChild(ht);
  var x=el('button','vlx-x','×');x.type='button';x.setAttribute('aria-label',L.close);h.appendChild(x);
  box=el('div','vlx-m');box.setAttribute('aria-live','polite');
  chips=el('div','vlx-c');L.chips.forEach(function(c){var bt=el('button',null,c);bt.type='button';bt.onclick=function(){ask(c)};chips.appendChild(bt)});
  var fm=el('form','vlx-f');inp=el('input');inp.type='text';inp.maxLength=800;inp.placeholder=L.ph;inp.setAttribute('aria-label',L.ph);
  sendB=el('button',null,L.send);sendB.type='submit';fm.appendChild(inp);fm.appendChild(sendB);
  fm.addEventListener('submit',function(e){e.preventDefault();ask(inp.value)});
  panel.appendChild(h);panel.appendChild(box);panel.appendChild(chips);panel.appendChild(fm);
  document.body.appendChild(fab);document.body.appendChild(panel);
  add('a',L.hello);
  load();if(hist.length){chips.hidden=true;hist.forEach(function(m){if(m.t.charAt(0)!=='[')add(m.r==='u'?'u':'a',m.t)})}
  var opener=fab;function open(src){opener=src;panel.hidden=false;fab.hidden=true;if(navB)navB.setAttribute('aria-expanded','true');inp.focus()}
  fab.onclick=function(){open(fab)};if(navB)navB.onclick=function(){panel.hidden?open(navB):x.onclick()};
  x.onclick=function(){panel.hidden=true;fab.hidden=false;if(navB)navB.setAttribute('aria-expanded','false');opener.focus()};
  panel.addEventListener('keydown',function(e){if(e.key==='Escape')x.onclick()});
}
async function start(){
  build();
  try{var r=await fetch('/api/asesor',{cache:'no-store'});if(r.ok){var j=await r.json();IA=!!j.ia}}catch(_){}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
