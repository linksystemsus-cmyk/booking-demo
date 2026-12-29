(() => {
const KEY = 'driveside-demo-v1';
const WAIT_MS = 60000, TRIP_MS = 75000;
const PROBLEMS = [['battery','Won\'t start','No arranca'],['tire','Flat tire','Ponchado'],['temp','Overheating','Se calienta'],['wrench','Other','Otro']];
const TURNS = [['Clicking','Hace clic'],['Total silence','Nada de ruido'],['Cranks, no start','Gira, no prende'],['Not sure','No sé']];
const ACCENT = {mech:'#c81e2c', detail:'#1662d4', tint:'#0b0b0d'};
const SVCS = [['mech','Mechanic','Mecánico'],['detail','Detailing','Detallado'],['tint','Tinting','Polarizado']];
const NOUN = {detail:{mechanic:'detailer', 'mecánico':'detallador'}, tint:{mechanic:'tinter', 'mecánico':'polarizador'}};
// Per-section content. Every pro here is made up for the demo.
const MENU = {
  detail:{
    head:['Detailing at your driveway.','Detallado en tu casa.'],
    sub:['A detailer brings water, power and supplies. See the price before you book.','El detallador trae agua, luz y productos. Ves el precio antes de reservar.'],
    ask:['What does it need?','¿Qué necesita?'],
    items:[['drop','Wash & wax','Lavado y cera'],['seat','Interior','Interior'],['spark','Full detail','Completo'],['lamp','Headlights','Faros']],
    sizeLabel:['Vehicle size','Tamaño'], sizes:[['Sedan','Sedán'],['SUV','SUV'],['Truck','Camioneta'],['Van','Van']],
    go:['Find a detailer','Buscar detallador'], near:['Detailers nearby','Detalladores cerca'],
    extra:['Pet hair removal','Quitar pelo de mascota'],
    quick:[['The car is in the driveway','El carro está en la entrada'],['Seats have some stains','Hay manchas en los asientos']]
  },
  tint:{
    head:['Window tint, done where you park.','Polarizado donde te estacionas.'],
    sub:['A tint installer comes to your home or work. See the price before you book.','El instalador va a tu casa o trabajo. Ves el precio antes de reservar.'],
    ask:['Which windows?','¿Qué vidrios?'],
    items:[['win','Front two','Delanteros'],['car','Sides & rear','Lados y atrás'],['shield','Windshield strip','Franja'],['peel','Remove old','Quitar viejo']],
    sizeLabel:['Shade','Tono'], sizes:[['Light','Claro'],['Medium','Medio'],['Dark','Oscuro'],['Not sure','No sé']],
    go:['Find a tinter','Buscar polarizador'], near:['Tinters nearby','Polarizadores cerca'],
    extra:['Remove old bubbled film','Quitar película vieja'],
    quick:[['The garage is open for shade','El garaje está abierto'],['Can you bring shade samples?','¿Puede traer muestras?']]
  }
};
const PROS = {
  detail:[
    {name:'Jasmine V.',shop:'Blue Bay Mobile Detail',ride:['Blue Ford Transit','Ford Transit azul'],eta:30,low:80,high:120},
    {name:'Andre P.',shop:'Curbside Shine Co.',ride:['White Sprinter van','Van Sprinter blanca'],eta:40,low:90,high:140},
    {name:'Sofia L.',shop:'Gloss House Mobile',ride:['Silver Ram ProMaster','Ram ProMaster gris'],eta:55,low:100,high:150}
  ],
  tint:[
    {name:'Rico A.',shop:'Night Shift Tint',ride:['Black Ford F-150','Ford F-150 negra'],eta:35,low:120,high:180},
    {name:'Tasha B.',shop:'Shade Lab Mobile',ride:['Black Nissan NV','Nissan NV negra'],eta:45,low:130,high:200},
    {name:'Kevin O.',shop:'Curb Glass Film Co.',ride:['Charcoal Honda Ridgeline','Honda Ridgeline gris'],eta:60,low:140,high:220}
  ]
};
const MECHS = [
  {name:'Luis R.',ride:['White Ford Ranger','Ford Ranger blanca'],eta:25,low:90,high:160},
  {name:'Marcus T.',ride:['Gray Toyota Tacoma','Toyota Tacoma gris'],eta:35,low:100,high:170},
  {name:'Dana K.',ride:['Blue Chevy van','Van Chevy azul'],eta:50,low:110,high:180}
];
const ICON = {
  battery:'<rect x="3" y="7" width="18" height="12" rx="2"/><path d="M7 7V4h3v3M14 7V4h3v3M6.5 13h4M13.5 13h4M15.5 11v4"/>',
  tire:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3.5"/><path d="M12 3v5.5M12 15.500V21M3 12h5.500M15.5 12H21"/>',
  temp:'<path d="M14 14.800V5a2 2 0 0 0-4 0v9.800a4 4 0 1 0 4 0zM12 9v8"/>',
  wrench:'<path d="M14.500 6.500a4 4 0 0 0-5.300 5L3.500 17.200a2.100 2.100 0 0 0 3 3l5.700-5.700a4 4 0 0 0 5-5.300l-2.700 2.700-2.800-.7-.7-2.800z"/>',
  drop:'<path d="M12 3s6 6.500 6 11a6 6 0 0 1-12 0c0-4.500 6-11 6-11z"/>',
  seat:'<path d="M7 3h3l1.500 10H18a2 2 0 0 1 2 2v2H8.500zM9 17v4M18 17v4"/>',
  spark:'<path d="M11 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2zM18.500 16v5M16 18.500h5"/>',
  lamp:'<path d="M13 5c-5 0-8 3-8 7s3 7 8 7zM16 8h5M16 12h5M16 16h5"/>',
  win:'<path d="M3 16l5-9h10l3 9zM12 7v9"/>',
  car:'<path d="M3 17v-4l3-6h12l3 6v4zM3 13h18M7 17v2M17 17v2"/>',
  shield:'<path d="M3 8c6-3 12-3 18 0l-2 10H5zM4 11c5-2 11-2 16 0"/>',
  peel:'<path d="M5 4h14v10l-6 6H5zM13 20v-6h6"/>',
  home:'<path d="M3 11l9-8 9 8M5.500 9.500V21h13V9.500"/>',
  list:'<path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6"/>',
  gear:'<circle cx="12" cy="12" r="3.200"/><path d="M12 2.500v3M12 18.500v3M2.500 12h3M18.500 12h3M5.300 5.300l2.100 2.100M16.600 16.600l2.100 2.100M5.300 18.700l2.100-2.100M16.600 7.400l2.100-2.100"/>',
  chat:'<path d="M21 12a8 8 0 0 1-11.700 7.100L4 20l1-4.800A8 8 0 1 1 21 12z"/>',
  phone:'<path d="M5 3h4l2 5-2.500 1.500a12 12 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2z"/>',
  pin:'<path d="M12 21s-7-6.200-7-11.500a7 7 0 0 1 14 0C19 14.800 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.500"/>',
  camera:'<path d="M4 8h3l2-3h6l2 3h3v12H4z"/><circle cx="12" cy="13.500" r="3.500"/>',
  alert:'<path d="M12 3l10 18H2zM12 10v5M12 18v.1"/>',
  play:'<path d="M7 4l13 8-13 8z"/>',
  van:'<path d="M2 6h11v10H2zM13 9h5l3 4v3h-8z"/><circle cx="6" cy="17" r="2"/><circle cx="17" cy="17" r="2"/>'
};
const ic = n => `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[n]}</svg>`;
let tour = null, more = false;
const fresh = () => ({svc:'mech',step:'request',problem:0,turnKey:0,road:false,photo:'',car:'',place:'Moreno Valley',custom:null,turn:0,failed:null,offer:null,deadline:0,tripStart:0,near:false,arrivedAt:0,extra:null,chat:[],rating:0});
let S = Object.assign({lang:'en',online:true,history:[],unread:{d:0,m:0}}, fresh(), load());
let role = location.hash === '#mechanic' ? 'mech' : 'driver';
let tab = 'home', dModal = null, mModal = null, draft = null, installEvent = null;

function load(){ try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } }
function save(){ try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} }
function set(patch){ Object.assign(S, patch); save(); render(); }
const t = (en, es) => {
  const x = S.lang === 'es' ? es : en, n = NOUN[S.svc];
  return n ? x.replace(/mechanic|mecánico/gi, m => { const w = n[m.toLowerCase()]; return m[0] === m[0].toUpperCase() ? w[0].toUpperCase() + w.slice(1) : w; }) : x;
};
const menu = () => MENU[S.svc];
const pros = () => S.svc === 'mech' ? MECHS : PROS[S.svc];
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $ = s => document.querySelector(s);
function toast(msg){ const el = $('#toast'); el.textContent = msg; el.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('show'), 2600); }
function buzz(){ try { navigator.vibrate && navigator.vibrate(60); } catch {} }

const code = () => S.code || '4821';
let audio;
function chime(){
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)(); audio.resume();
    [880,1175].forEach((f,i) => { const o = audio.createOscillator(), g = audio.createGain(), at = audio.currentTime + i*.13; o.frequency.value = f; g.gain.setValueAtTime(.12, at); g.gain.exponentialRampToValueAtTime(.001, at+.25); o.connect(g).connect(audio.destination); o.start(at); o.stop(at+.26); });
  } catch {}
}
const codeCard = () => `<div class="code"><div><b>${t('Arrival code','Código de llegada')}</b><span>${t('Ask your mechanic to say it before you hand over keys.','Pídele al mecánico que lo diga antes de dar las llaves.')}</span></div><strong>${code()}</strong></div>`;
const mech = () => pros()[S.turn];
const initials = n => n.split(' ').map(w => w[0]).join('');
const where = () => S.custom ? t('My location','Mi ubicación') : S.place;
const jobText = () => [...(menu() ? [t(menu().items[S.problem][1], menu().items[S.problem][2]), t(...menu().sizes[S.turnKey])] : [t(PROBLEMS[S.problem][1], PROBLEMS[S.problem][2]), S.problem === 0 ? t(...TURNS[S.turnKey]).toLowerCase() : '']), where(), S.car.trim()].filter(Boolean).join(' · ');

function geo(){
  if (S.custom) {
    const at = S.custom, o = [[.035,-.04],[-.05,.06],[.09,.1]][S.turn];
    const from = [at[0]+o[0], at[1]+o[1]];
    const path = [from,[from[0]-o[0]*.15,from[1]-o[1]*.55],[from[0]-o[0]*.7,from[1]-o[1]*.65],at];
    return {at, path, miles:[4,7,11][S.turn]};
  }
  const p = window.ROUTES[S.place];
  return {at:p.at, path:p.routes[S.turn].path, miles:p.routes[S.turn].miles};
}
function along(path, f){
  const d = path.slice(1).map((p,i) => Math.hypot(p[0]-path[i][0], p[1]-path[i][1]));
  let left = d.reduce((a,b) => a+b, 0) * f;
  for (let i=0;i<d.length;i++){ if (left <= d[i]) { const r = d[i] ? left/d[i] : 0; return [path[i][0]+(path[i+1][0]-path[i][0])*r, path[i][1]+(path[i+1][1]-path[i][1])*r]; } left -= d[i]; }
  return path[path.length-1];
}
const progress = () => S.step === 'onway' ? Math.min(.96, (Date.now()-S.tripStart)/TRIP_MS) : ['arrived','extra','done'].includes(S.step) ? 1 : 0;
const etaLeft = () => Math.max(1, Math.ceil(S.offer.eta * (1-progress())));
const secsLeft = () => Math.max(0, Math.ceil((S.deadline-Date.now())/1000));

let map, pin, van, line, shown = '', nearby = [];
function initMap(){
  if (!window.L) return;
  map = L.map('map', {zoomControl:false}).setView(window.ROUTES['Moreno Valley'].at, 13);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {maxZoom:19, attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'}).addTo(map);
  pin = L.marker(geo().at, {icon:L.divIcon({className:'',html:'<div class="pin"></div>',iconSize:[18,18]}), keyboard:false}).addTo(map);
}
function drawMap(){
  if (!map) return;
  const g = geo(), moving = ['offer','booked','onway'].includes(S.step);
  const key = JSON.stringify([g.at, S.turn, moving, tab, role]);
  pin.setLatLng(g.at);
  const idle = S.step === 'request' || S.step === 'waiting';
  nearby.forEach(n => n.remove()); nearby = [];
  if (idle) nearby = [[.012,-.017],[-.01,.014],[.017,.019]].map(o => L.marker([g.at[0]+o[0], g.at[1]+o[1]], {icon:L.divIcon({className:'',html:`<div class="van small">${ic('van')}</div>`,iconSize:[26,26]}), keyboard:false, interactive:false}).addTo(map));
  const el = pin.getElement(); if (el) el.firstChild.classList.toggle('searching', S.step === 'waiting');
  if (!moving) { if (van) { van.remove(); line.remove(); van = line = null; } }
  else {
    if (!van) {
      line = L.polyline(g.path, {color:ACCENT[S.svc], weight:4, opacity:.85}).addTo(map);
      van = L.marker(g.path[0], {icon:L.divIcon({className:'',html:`<div class="van">${ic('van')}</div>`,iconSize:[36,36]}), keyboard:false}).addTo(map);
    }
    line.setLatLngs(g.path); van.setLatLng(along(g.path, progress()));
  }
  const size = map.getContainer().clientHeight + '';
  if (key+size !== shown) { shown = key+size; map.invalidateSize(); if (moving) map.fitBounds(L.latLngBounds(g.path), {padding:[36,36], animate:false}); else map.setView(g.at, 13, {animate:false}); }
}

const brand = right => `<div class="brand"><img src="icon-192.png" alt="">Driveside <span class="badge">Demo</span></div>${right}`;
const rows = list => list.map(([a,b,c]) => `<div class="row ${c||''}"><span>${a}</span><b>${b}</b></div>`).join('');
const priceRows = () => menu() ? rows([[t('Total range','Total estimado'),`$${S.offer.low}–$${S.offer.high}`,'total']]) : rows([[t('Visit and check','Visita y revisión'),'$40'],[t('Likely repair','Reparación probable'),`$${S.offer.low-40}–$${S.offer.high-40}`],[t('Total range','Total estimado'),`$${S.offer.low}–$${S.offer.high}`,'total']]);
const whoCard = contact => `<div class="who"><div class="avatar">${initials(mech().name)}</div><div class="grow"><h2>${mech().name}</h2><div class="sub">${t(...mech().ride)} · ${geo().miles} mi</div></div>${contact ? `<button class="round" data-a="chat" aria-label="${t('Message','Mensaje')}">${ic('chat')}${S.unread.d ? '<i class="new"></i>' : ''}</button><button class="round" data-a="call" aria-label="${t('Call','Llamar')}">${ic('phone')}</button>` : ''}</div>`;
function track(){
  const i = {waiting:0,offer:0,booked:1,onway:2,arrived:3,extra:3,done:4}[S.step];
  return `<ol class="track">${[t('Asked','Pedido'),t('Booked','Cita'),t('On way','En camino'),t('Arrived','Llegó'),t('Done','Listo')].map((l,n) => `<li class="${n<=i?'on':''}">${l}</li>`).join('')}</ol>`;
}
function handoffNote(){
  if (!S.failed) return '';
  const n = pros()[S.failed.who].name;
  const why = {passed:t(`${n} can't take it.`,`${n} no puede.`), cancelled:t(`${n} cancelled.`,`${n} canceló.`), silent:t(`${n} didn't answer in time.`,`${n} no contestó a tiempo.`)}[S.failed.why];
  return `<div class="note"><b>${why}</b> ${S.step === 'none' ? '' : t('We moved you to the next mechanic automatically.','Pasamos tu pedido al siguiente mecánico.')}</div>`;
}
const cancelLink = () => `<button class="link" data-a="cancel">${S.step === 'waiting' || S.step === 'offer' ? t('Cancel request','Cancelar pedido') : t('Cancel booking','Cancelar cita')}</button>`;

const svcBar = () => `<div class="svcs">${SVCS.map(([k,en,es]) => `<button class="svc ${k}" data-a="svc" data-v="${k}" aria-pressed="${k===S.svc}">${S.lang === 'es' ? es : en}</button>`).join('')}</div>`;
const whereBlock = () => `<div class="label">${t('Where is the car?','¿Dónde está el carro?')}</div><div class="chips"><button class="chip" data-a="locate" aria-pressed="${!!S.custom}">${ic('pin')} ${t('Use my location','Usar mi ubicación')}</button>${Object.keys(window.ROUTES).map(p => `<button class="chip" data-a="place" data-v="${p}" aria-pressed="${!S.custom && p===S.place}">${p}</button>`).join('')}</div>`;
const extrasBlock = () => `<button class="add" data-a="more" aria-expanded="${more}">${ic('camera')} ${t('Add your car or a photo','Agrega tu carro o una foto')} <span>${more?'−':'+'}</span></button>
      ${more ? `<div class="label">${t('Your car and a photo (optional)','Tu carro y una foto (opcional)')}</div><input class="field" data-in="car" value="${esc(S.car)}" placeholder="2012 Chevy Malibu">
      <label class="btn alt">${ic('camera')} ${S.photo ? t('Change photo','Cambiar foto') : menu() ? t('Add a photo of your car','Agregar foto del carro') : t('Add a photo of the problem','Agregar foto del problema')}<input type="file" accept="image/*" data-in="photo" hidden></label>
      ${S.photo ? `<img class="photo" src="${S.photo}" alt="">` : ''}` : ''}`;
function sheet(){
  switch (S.step) {
    case 'request': if (menu()) return `${svcBar()}<h1>${t(...menu().head)}</h1><div class="sub">${t(...menu().sub)}</div>
      <div class="label">${t(...menu().ask)}</div><div class="grid">${menu().items.map((p,i) => `<button class="tile" data-a="problem" data-v="${i}" aria-pressed="${i===S.problem}"><b>${ic(p[0])}</b>${t(p[1],p[2])}</button>`).join('')}</div>
      <div class="label">${t(...menu().sizeLabel)}</div><div class="chips">${menu().sizes.map((k,i) => `<button class="chip" data-a="key" data-v="${i}" aria-pressed="${i===S.turnKey}">${t(...k)}</button>`).join('')}</div>
      ${S.svc === 'tint' ? `<div class="note">${t('California limits how dark front windows can be. Your installer confirms what is legal for your car.','California limita qué tan oscuros pueden ser los vidrios delanteros. El instalador confirma lo legal.')}</div>` : ''}
      ${whereBlock()}
      <div class="label">${t(...menu().near)}</div>${pros().map(p => `<div class="pro"><div class="avatar">${initials(p.name)}</div><div class="grow"><b>${p.name}</b><span>${p.shop}</span></div><div class="from"><b>$${p.low}+</b><span>${p.eta} min</span></div></div>`).join('')}
      <div class="sub" style="margin-top:8px">${t('Sample pros, made up for this demo.','Profesionales de ejemplo, inventados para la demo.')}</div>
      ${extrasBlock()}
      <button class="btn sticky" data-a="request">${t(...menu().go)}</button>`;
      return `${svcBar()}<button class="watch" data-a="tour">${ic('play')} ${t('Watch how it works','Ver cómo funciona')}</button><h1>${t('Car trouble? We come to you.','¿Falla tu carro? Vamos a ti.')}</h1><div class="sub">${t('No account needed. See the time and price before you book.','Sin cuenta. Ves hora y precio antes de reservar.')}</div>
      <div class="label">${t('What\'s wrong?','¿Qué pasa?')}</div><div class="grid">${PROBLEMS.map((p,i) => `<button class="tile" data-a="problem" data-v="${i}" aria-pressed="${i===S.problem}"><b>${ic(p[0])}</b>${t(p[1],p[2])}</button>`).join('')}</div>
      ${S.problem === 0 ? `<div class="label">${t('When you turn the key','Al girar la llave')}</div><div class="chips">${TURNS.map((k,i) => `<button class="chip" data-a="key" data-v="${i}" aria-pressed="${i===S.turnKey}">${t(...k)}</button>`).join('')}</div>` : ''}
      ${whereBlock()}
      <div class="chips" style="margin-top:8px"><button class="chip" data-a="road" aria-pressed="${S.road}">${ic('alert')} ${t('I\'m on a roadside or freeway','Estoy en la orilla o freeway')}</button></div>
      ${S.road ? `<div class="note bad"><b>${t('Get safe first.','Primero ponte a salvo.')}</b> ${t('If you are in traffic or feel unsafe, call 911.','Si estás en el tráfico o en peligro, llama al 911.')}</div>` : ''}
      ${extrasBlock()}
      <button class="btn sticky" data-a="request">${t('Get help now','Pedir ayuda ahora')}</button>`;
    case 'waiting': return `<h1>${S.turn ? t('Finding your backup','Buscando reemplazo') : t('Asking a mechanic nearby','Buscando mecánico cercano')}</h1>${track()}${handoffNote()}<div class="load"><i></i></div><div class="sub">${esc(jobText())}</div>${solo(t('Demo: get the mechanic\'s reply','Demo: que conteste el mecánico'))}${cancelLink()}`;
    case 'offer': return `<h1>${t(`${mech().name} can come`,`${mech().name} puede ir`)}</h1>${track()}${whoCard(false)}<div class="big">${S.offer.eta} min</div><div class="sub">${t('estimated arrival','llegada estimada')}</div>${priceRows()}<button class="btn" data-a="book">${t('Book this time and price','Reservar')}</button><div class="sub" style="margin-top:8px">${t('If they cancel, we find the next mechanic. You approve the new time and price.','Si cancela, buscamos otro. Tú apruebas la nueva hora y precio.')}</div>${cancelLink()}`;
    case 'booked': return `<h1>${t('Booked','Cita confirmada')}</h1>${track()}${whoCard(true)}<div class="sub">${t(`Waiting for ${mech().name} to confirm they\'re leaving.`,`Falta que ${mech().name} confirme que salió.`)}</div><div class="load"><i></i></div>${codeCard()}${solo(t('Demo: mechanic leaves now','Demo: el mecánico sale ya'))}${priceRows()}${cancelLink()}`;
    case 'onway': return `<div class="big"><span id="eta">${etaLeft()}</span> min</div><h2>${t(`${mech().name} is on the way`,`${mech().name} va en camino`)}</h2>${track()}${whoCard(true)}${codeCard()}${solo(t('Demo: skip to arrival','Demo: saltar a la llegada'))}<button class="btn alt" data-a="share">↗ ${t('Share my ETA','Compartir mi hora de llegada')}</button>${priceRows()}${cancelLink()}`;
    case 'arrived': case 'extra': return `<h1>${t(`${mech().name} is here`,`${mech().name} ya llegó`)}</h1>${track()}${whoCard(true)}${codeCard()}${S.step === 'arrived' ? solo(t('Demo: finish the job','Demo: terminar el trabajo')) : ''}${priceRows()}${S.extra ? rows([[esc(S.extra.what), `+$${S.extra.amount} ${S.extra.ok === null ? t('waiting','pendiente') : S.extra.ok ? t('approved','aprobado') : t('declined','rechazado')}`]]) : ''}<div class="note">${t('No extra work happens unless you approve the price here.','No se hace trabajo extra sin que apruebes el precio aquí.')}</div>`;
    case 'done': return `<h1>${t('All done','Listo')}</h1>${track()}<div class="card">${receipt()}</div><h2>${t(`How was ${mech().name}?`,`¿Qué tal ${mech().name}?`)}</h2><div class="stars">${[1,2,3,4,5].map(n => `<button class="${n<=S.rating?'on':''}" data-a="rate" data-v="${n}" aria-label="${n}">★</button>`).join('')}</div><button class="btn" data-a="restart">${t('Back to home','Volver al inicio')}</button>`;
    case 'none': return `<h1>${t('No mechanic confirmed','Ningún mecánico confirmó')}</h1>${handoffNote()}<div class="note bad">${menu() ? t('Nobody is free right now. Try again in a bit.','Nadie está libre ahora. Intenta más tarde.') : t('If you are somewhere unsafe, call 911, or call a tow truck or your roadside plan.','Si estás en peligro, llama al 911, o a una grúa o tu plan de asistencia.')}</div><button class="btn" data-a="restart">${t('Try again','Intentar de nuevo')}</button>`;
  }
}
const solo = label => tour ? '' : `<button class="solo" data-a="auto">${ic('play')} ${label}</button>`;
function receipt(){
  return rows([[t('Mechanic','Mecánico'), mech().name],[t('Job','Trabajo'), esc(jobText())],[t('Agreed range','Rango acordado'), `$${S.offer.low}–$${S.offer.high}`],[t('Extra work','Trabajo extra'), !S.extra ? t('None','Nada') : S.extra.ok ? `+$${S.extra.amount}` : t('Declined','Rechazado')],[t('Payment','Pago'), t('Not connected in demo','No conectado en demo')]]);
}

function driverPage(){
  if (tab === 'activity') return `<h1>${t('Activity','Actividad')}</h1><br>${S.history.length ? S.history.map(h => `<div class="card">${rows([[h.date, h.mech],[t('Job','Trabajo'), esc(h.job)],[t('Range','Rango'), h.price]])}</div>`).join('') : `<div class="sub">${t('Finished jobs show up here.','Aquí salen los trabajos terminados.')}</div>`}`;
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  return `<h1>${t('Settings','Ajustes')}</h1><br><div class="card"><h2>${t('Get the app','Descarga la app')}</h2><div class="sub">${standalone ? t('Installed. You\'re using it as an app.','Instalada.') : t('Put Driveside on your home screen. It opens full screen like an app.','Ponla en tu pantalla de inicio. Abre como app.')}</div>${standalone ? '' : `<button class="btn" data-a="install">${t('Install','Instalar')}</button>`}</div>
  <div class="card"><h2>${t('Language','Idioma')}</h2><button class="btn alt" data-a="lang">${S.lang === 'es' ? 'English' : 'Español'}</button></div>
  <div class="card"><h2>${t('About this demo','Sobre esta demo')}</h2><div class="sub">${t('Mechanics, prices and times are made up. No texts, calls or payments are sent. What you type and your photo stay on this device. Map images come from OpenStreetMap.','Mecánicos, precios y horas son inventados. No se mandan mensajes, llamadas ni pagos. Lo que escribes y tu foto se quedan en este aparato. El mapa es de OpenStreetMap.')}</div><button class="btn alt" data-a="wipe">${t('Reset demo','Reiniciar demo')}</button></div>`;
}

function mechPage(){
  const head = `<div class="card"><div class="step"><div><h2>${mech().name}</h2><div class="sub">${t(...mech().ride)}</div></div><button class="btn ${S.online?'ok':'alt'}" style="width:auto;margin:0;padding:10px 16px" data-a="online">${S.online ? t('● Online','● En línea') : t('Offline','Desconectado')}</button></div></div>`;
  const earned = S.history.length;
  const money = S.history.reduce((a,h) => a + (parseInt(String(h.price).replace('$',''),10) || 0), 0);
  const idle = msg => head + `<div class="card"><h2>${msg}</h2><div class="sub">${S.online ? t('New jobs pop up here. Send one from the driver\'s phone.','Los trabajos salen aquí. Manda uno desde el teléfono del conductor.') : t('Go online to get jobs.','Conéctate para recibir trabajos.')}</div></div><div class="stats"><div class="card"><b>${earned}</b><span>${t('Jobs done','Trabajos')}</span></div><div class="card"><b>$${money}+</b><span>${t('Booked (sample)','Reservado (ejemplo)')}</span></div></div>`;
  if (['request','none'].includes(S.step)) return idle(S.online ? t('Waiting for jobs','Esperando trabajos') : t('You\'re offline','Estás desconectado'));
  if (S.step === 'done') return idle(t('Job finished','Trabajo terminado'));
  const job = `<div class="card"><div class="label" style="margin-top:0">${S.step === 'waiting' ? t('New job','Trabajo nuevo') : t('Current job','Trabajo actual')} · ${geo().miles} mi</div><h2>${esc(jobText())}</h2>${S.road ? `<div class="note bad">${t('Driver is on a roadside or freeway.','El conductor está en la orilla o freeway.')}</div>` : ''}${S.photo ? `<img class="photo" src="${S.photo}" alt="">` : ''}</div>`;
  const msg = `<button class="btn alt" data-a="mchat">${ic('chat')} ${t('Message driver','Mensaje al conductor')}${S.unread.m ? ' •' : ''}</button>`;
  const quit = `<button class="link" data-a="mcancel">${t('Cancel on this driver','Cancelar este trabajo')}</button>`;
  const clock = label => `<div class="timer"><i id="bar" style="width:${Math.min(100, secsLeft()/WAIT_MS*100000)}%"></i></div><div class="note">${label} <b><span id="secs">${secsLeft()}</span> s</b> ${t('(shortened for the demo)','(corto para la demo)')}</div>`;
  if (S.step === 'waiting') {
    if (!draft || draft.turn !== S.turn) draft = {turn:S.turn, eta:mech().eta, low:mech().low, high:mech().high};
    const ctl = (l,k,v) => `<div class="step"><span>${l}</span><div class="ctl"><button class="round" data-a="adj" data-v="${k},-" aria-label="${l} −">−</button>${v}<button class="round" data-a="adj" data-v="${k},+" aria-label="${l} +">+</button></div></div>`;
    return head + job + `<div class="card">${ctl(t('I can be there in','Llego en'),'eta',draft.eta+' min')}${ctl(t('Low price','Precio bajo'),'low','$'+draft.low)}${ctl(t('High price','Precio alto'),'high','$'+draft.high)}<button class="btn" data-a="offer">${t('Send offer','Enviar oferta')}</button><button class="btn alt" data-a="pass">${t('Pass','No tomar')}</button></div>` + clock(t('Answer within','Contesta en'));
  }
  if (S.step === 'offer') return head + job + `<div class="card"><h2>${t('Offer sent','Oferta enviada')}</h2><div class="sub">${S.offer.eta} min · $${S.offer.low}–$${S.offer.high}. ${t('Waiting for the driver to book.','Esperando que reserve.')}</div><div class="load"><i></i></div></div>` + quit;
  const nav = `<a class="btn alt" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=${geo().at[0]},${geo().at[1]}">${ic('pin')} ${t('Open directions','Abrir ruta')}</a>`;
  if (S.step === 'booked') return head + job + `<button class="btn" data-a="go">${t('I\'m on my way','Voy en camino')}</button>${nav}${msg}${clock(t('Confirm within','Confirma en'))}${quit}`;
  if (S.step === 'onway') return head + job + `<div class="card">${rows([[t('Arriving in','Llegas en'), `<span id="meta">${etaLeft()}</span> min`]])}</div><button class="btn" data-a="arrive">${t('I\'ve arrived','Ya llegué')}</button>${nav}${!S.near && S.offer.eta > 10 ? `<button class="btn alt" data-a="near">${t('I\'m 10 minutes out','Estoy a 10 minutos')}</button>` : ''}${msg}${quit}`;
  return head + job + `<div class="note">${t('Tell the driver your arrival code:','Dile al conductor tu código:')} <b>${code()}</b></div><div class="card">${priceRows()}</div>${S.step === 'extra' ? `<div class="note">${t('Waiting for the driver to approve the extra work.','Esperando aprobación.')}</div>` : `${S.extra ? '' : `<button class="btn alt" data-a="askextra">+ ${t('Found something else','Encontré algo más')}</button>`}<button class="btn" data-a="finish">${t('Finish job','Terminar trabajo')}</button>`}${msg}`;
}

function modal(kind, me){
  if (!kind) return '';
  if (kind === 'chat') {
    const quick = me === 'd' ? menu() ? menu().quick.map(q => t(...q)) : [t('I\'m by the front door','Estoy en la puerta'),t('It\'s the silver car','Es el carro gris')] : [t('Running 5 minutes late','Voy 5 minutos tarde'), menu() ? t('Please unlock the car','Abre el carro, por favor') : t('Pop the hood for me','Abre el cofre')];
    return `<div><h2>${me === 'd' ? mech().name : t('Driver','Conductor')}</h2>${S.chat.map(c => `<div class="msg ${c.by===me?'me':''}">${esc(c.text)}</div>`).join('') || `<div class="sub">${t('Messages stay on this device.','Los mensajes se quedan en este aparato.')}</div>`}<div class="chips" style="margin-top:10px">${quick.map(q => `<button class="chip" data-a="quick" data-v="${esc(q)}">${q}</button>`).join('')}</div><form class="send" data-by="${me}"><input class="field" name="m" placeholder="${t('Message','Mensaje')}" autocomplete="off"><button class="btn">${t('Send','Enviar')}</button></form><button class="link" data-a="close">${t('Close','Cerrar')}</button></div>`;
  }
  if (kind === 'why') return `<div><h2>${t('Why Driveside','Por qué Driveside')}</h2>${[
    [t('Someone actually shows up','Sí llega alguien'), t('If a mechanic bails, the job moves to the next one.','Si uno cancela, el trabajo pasa al siguiente.')],
    [t('Price before you book','Precio antes de reservar'), t('Time and price range up front, no account needed.','Hora y rango de precio, sin cuenta.')],
    [t('No surprise charges','Sin sorpresas'), t('Extra work only happens if the driver approves it.','El trabajo extra solo con tu aprobación.')],
    [t('English and Spanish','Inglés y español'), t('One tap switches the whole app.','Un toque cambia toda la app.')]
  ].map((w,n) => `<div class="why"><i>${n+1}</i><div><b>${w[0]}</b><span>${w[1]}</span></div></div>`).join('')}<button class="btn" data-a="close">${t('Try it yourself','Pruébala')}</button></div>`;
  if (kind === 'ask') return `<div><h2>${t('Extra work','Trabajo extra')}</h2><form data-extra><div class="label">${t('What did you find?','¿Qué encontraste?')}</div><input class="field" name="what" value="${menu() ? t(...menu().extra) : t('Corroded battery cable','Cable de batería corroído')}" required maxlength="80"><div class="label">${t('Extra price ($)','Precio extra ($)')}</div><input class="field" name="amt" type="number" min="1" max="5000" value="60" required><button class="btn">${t('Ask driver to approve','Pedir aprobación')}</button></form><button class="link" data-a="close">${t('Close','Cerrar')}</button></div>`;
  if (kind === 'approve') return `<div><h2>${t('Approve extra work?','¿Aprobar trabajo extra?')}</h2><div class="sub">${mech().name}: ${esc(S.extra.what)}</div><div class="big">+$${S.extra.amount}</div><button class="btn" data-a="extra" data-v="1">${t('Approve','Aprobar')}</button><button class="btn alt" data-a="extra" data-v="0">${t('No, only the original job','No, solo el trabajo original')}</button></div>`;
  if (kind === 'install') {
    const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
    return `<div><h2>${t('Install Driveside','Instalar Driveside')}</h2><div class="sub" style="margin-top:8px">${ios ? t('On iPhone: open this page in Safari, tap Share, then "Add to Home Screen".','En iPhone: abre en Safari, toca Compartir y "Agregar a inicio".') : t('In Chrome: open the menu (⋮), then "Add to Home screen" or "Install app". On iPhone use Safari: Share, then "Add to Home Screen".','En Chrome: menú (⋮) y "Instalar app". En iPhone: Safari, Compartir, "Agregar a inicio".')}</div><button class="btn" data-a="close">${t('Got it','Entendido')}</button></div>`;
  }
}

function fill(el, html){ if (el.dataset.h !== html) { el.dataset.h = html; el.innerHTML = html; } el.hidden = !html; }
function render(){
  document.documentElement.lang = S.lang;
  const d = $('#driver'), m = $('#mech');
  document.body.dataset.svc = S.svc;
  d.classList.toggle('active', role === 'driver'); m.classList.toggle('active', role === 'mech');
  d.querySelector('.cap').textContent = t('Driver\'s phone','Teléfono del conductor');
  m.querySelector('.cap').textContent = t('Mechanic\'s phone (demo)','Teléfono del mecánico (demo)');
  const ping = {driver: ['offer','extra'].includes(S.step) || S.unread.d, mech: ['waiting','booked'].includes(S.step) || S.unread.m};
  fill($('#switch'), [['driver',t('Driver app','Conductor')],['mech',t('Mechanic app','Mecánico')]].map(([r,l]) => `<button data-a="role" data-v="${r}" aria-pressed="${role===r}">${l}${role!==r && ping[r] ? '<span class="dot"></span>' : ''}</button>`).join(''));
  fill(d.querySelector('.bar'), brand(`<button class="pill" data-a="lang">${S.lang === 'es' ? 'EN' : 'ES'}</button>`));
  fill(m.querySelector('.bar'), brand(`<span class="pill">${t('Mechanic','Mecánico')}</span>`));
  const home = tab === 'home';
  d.querySelector('.map').hidden = !home;
  const sh = d.querySelector('.sheet'), pg = d.querySelector('.page');
  const top = sh.scrollTop;
  fill(sh, home ? sheet() : ''); sh.scrollTop = sh.dataset.step === S.step ? top : 0; sh.dataset.step = S.step;
  fill(pg, home ? '' : driverPage());
  fill(d.querySelector('.tabs'), [['home','home',t('Home','Inicio')],['activity','list',t('Activity','Actividad')],['settings','gear',t('Settings','Ajustes')]].map(([k,i,l]) => `<button data-a="tab" data-v="${k}" aria-current="${tab===k?'page':'false'}"><b>${ic(i)}</b>${l}</button>`).join(''));
  const needApprove = S.step === 'extra';
  fill(d.querySelector('.modal'), modal(needApprove ? 'approve' : dModal, 'd') || '');
  fill(m.querySelector('.page'), mechPage());
  fill(m.querySelector('.modal'), modal(mModal, 'm') || '');
  fill($('#tour'), tour ? `<div class="bars">${STORY.map((_,n) => `<i class="${n<=tour.i?'on':''}"></i>`).join('')}</div><p>${tour.caption}</p><button data-a="stoptour">${t('Exit','Salir')}</button>` : '');
  document.body.classList.toggle('touring', !!tour);
  drawMap();
}

function nextMech(why){
  buzz(); chime(); dModal = mModal = null;
  const failed = {who:S.turn, why};
  if (S.turn + 1 >= pros().length) return set({step:'none', failed});
  set({step:'waiting', turn:S.turn+1, failed, offer:null, near:false, chat:[], unread:{d:0,m:0}, deadline:Date.now()+WAIT_MS});
}
function message(by, text){
  text = text.trim().slice(0, 300); if (!text) return;
  S.chat.push({by, text});
  const other = by === 'd' ? 'm' : 'd';
  if (!(other === 'd' ? dModal === 'chat' : mModal === 'chat')) S.unread[other] = 1;
  set({});
}
async function share(){
  const text = t(`My car help: ${mech().name}, about ${etaLeft()} minutes out. ${jobText()}. (Driveside demo, not a real booking.)`, `Mi ayuda: ${mech().name}, a unos ${etaLeft()} minutos. ${jobText()}. (Demo, no es real.)`);
  try { if (navigator.share) return await navigator.share({text}); await navigator.clipboard.writeText(text); toast(t('Copied. Paste it in a text.','Copiado. Pégalo en un mensaje.')); }
  catch (e) { if (e.name !== 'AbortError') toast(t('Sharing is not available here.','No se puede compartir aquí.')); }
}

// Guided walkthrough: plays the whole story, including a mechanic bailing.
const STORY = [
  [() => { tab = 'home'; more = false; dModal = mModal = null; set(Object.assign(fresh(), {place:'Moreno Valley'})); }, 'driver', 'A car won\'t start. No account: just say what\'s wrong.', 'Un carro no arranca. Sin cuenta: solo di qué pasa.', 3200],
  [() => actions.request(), 'driver', 'One tap asks a mechanic nearby.', 'Un toque pide un mecánico cercano.', 2600],
  [() => { draft = {turn:0, eta:25, low:90, high:160}; render(); }, 'mech', 'The mechanic sets his own time and price.', 'El mecánico pone su hora y precio.', 3200],
  [() => actions.offer(), 'driver', 'The driver sees both before booking.', 'El conductor ve ambos antes de reservar.', 3200],
  [() => actions.book(), 'driver', 'Booked. But then the mechanic bails…', 'Reservado. Pero el mecánico cancela…', 2800],
  [() => nextMech('cancelled'), 'driver', 'Here\'s the edge: the job jumps to the next mechanic by itself.', 'La ventaja: el trabajo pasa solo al siguiente mecánico.', 4200],
  [() => { draft = {turn:1, eta:35, low:100, high:170}; actions.offer(); }, 'driver', 'New time and price. The driver approves it.', 'Nueva hora y precio. El conductor aprueba.', 3200],
  [() => { actions.book(); actions.go(); }, 'driver', 'Live tracking until help arrives.', 'Seguimiento en vivo hasta que llegue.', 6000],
  [() => actions.arrive(), 'driver', 'He\'s here.', 'Ya llegó.', 2400],
  [() => set({step:'extra', extra:{what:t('Corroded battery cable','Cable de batería corroído'), amount:60, ok:null}}), 'driver', 'No surprise charges: extra work needs a yes.', 'Sin sorpresas: el trabajo extra necesita un sí.', 3800],
  [() => actions.extra('1'), 'mech', 'Approved. The mechanic finishes the job.', 'Aprobado. El mecánico termina.', 2600],
  [() => actions.finish(), 'driver', 'Done. Now try it yourself.', 'Listo. Ahora pruébalo tú.', 4000]
];
function runTour(i){
  if (i >= STORY.length) { stopTour(true); dModal = 'why'; return render(); }
  const [act, who, en, es, ms] = STORY[i];
  tour = {i, caption:t(en, es)}; role = who; act(); render();
  tour.timer = setTimeout(() => runTour(i+1), ms);
}
function stopTour(reset){
  if (!tour) return;
  clearTimeout(tour.timer); tour = null; role = 'driver';
  if (reset) { dModal = mModal = null; set(fresh()); } else render();
}
const actions = {
  auto: () => {
    if (S.step === 'waiting') { if (!draft || draft.turn !== S.turn) draft = {turn:S.turn, eta:mech().eta, low:mech().low, high:mech().high}; actions.offer(); }
    else if (S.step === 'booked') actions.go();
    else if (S.step === 'onway') actions.arrive();
    else if (S.step === 'arrived') actions.finish();
  },
  svc: v => { draft = null; more = false; set({svc:v, problem:0, turnKey:0, road:false, photo:''}); $('#driver .sheet').scrollTop = 0; },
  tour: () => { S.svc = 'mech'; S.problem = 0; S.turnKey = 0; S.historyBefore = S.history.slice(); S.online = true; runTour(0); },
  stoptour: () => stopTour(true),
  more: () => { more = !more; render(); },
  role: v => { role = v; history.replaceState(null, '', v === 'mech' ? '#mechanic' : location.pathname); render(); },
  tab: v => { tab = v; render(); },
  lang: () => set({lang: S.lang === 'es' ? 'en' : 'es'}),
  problem: v => set({problem:+v}), key: v => set({turnKey:+v}), road: () => set({road:!S.road}),
  place: v => set({place:v, custom:null}),
  locate: () => {
    if (!navigator.geolocation) return toast(t('Location is not available. Pick a city.','Ubicación no disponible. Elige ciudad.'));
    toast(t('Finding you…','Buscando…'));
    navigator.geolocation.getCurrentPosition(p => set({custom:[p.coords.latitude, p.coords.longitude]}), () => toast(t('Couldn\'t get your location. Pick a city.','No pudimos ubicarte. Elige ciudad.')), {timeout:10000});
  },
  request: () => { buzz(); draft = null; set({code:String(1000 + Math.floor(Math.random()*9000)), step:'waiting', turn:0, failed:null, offer:null, extra:null, chat:[], rating:0, near:false, unread:{d:0,m:0}, deadline:Date.now()+WAIT_MS}); if (!S.online) toast(t('The mechanic is offline. Set them online.','El mecánico está desconectado.')); },
  adj: v => { const [k,s] = v.split(','), by = s === '+' ? 1 : -1; const stepBy = k === 'eta' ? 5 : 10; draft[k] = Math.max(k === 'eta' ? 5 : 40, Math.min(k === 'eta' ? 180 : 2000, draft[k] + by*stepBy)); if (draft.high < draft.low) { if (k === 'low') draft.high = draft.low; else draft.low = draft.high; } render(); },
  offer: () => { buzz(); chime(); set({step:'offer', failed:null, offer:{eta:draft.eta, low:draft.low, high:draft.high}}); },
  pass: () => nextMech('passed'),
  book: () => { buzz(); set({step:'booked', deadline:Date.now()+WAIT_MS}); },
  go: () => { buzz(); chime(); set({step:'onway', tripStart:Date.now()}); },
  near: () => { set({near:true, tripStart:Date.now() - TRIP_MS*(1 - 10/S.offer.eta)}); toast(t('Driver told: 10 minutes out','Conductor avisado: 10 minutos')); },
  arrive: () => { buzz(); chime(); set({step:'arrived'}); },
  mcancel: () => nextMech('cancelled'),
  askextra: () => { mModal = 'ask'; render(); },
  extra: v => { S.extra.ok = v === '1'; set({step:'arrived'}); },
  finish: () => { buzz(); dModal = mModal = null; tab = 'home'; S.history.unshift({date:new Date().toLocaleDateString(), mech:mech().name, job:jobText(), price:`$${S.offer.low}–$${S.offer.high}${S.extra && S.extra.ok ? ' + $'+S.extra.amount : ''}`}); S.history = tour ? S.historyBefore : S.history.slice(0,10); set({step:'done'}); },
  rate: v => set({rating:+v}),
  cancel: () => { dModal = mModal = null; set(Object.assign(fresh(), {svc:S.svc, car:S.car, place:S.place, custom:S.custom})); toast(t('Canceled','Cancelado')); },
  restart: () => set(Object.assign(fresh(), {svc:S.svc, place:S.place, custom:S.custom})),
  wipe: () => { dModal = mModal = null; tab = 'home'; set(Object.assign(fresh(), {history:[], online:true})); toast(t('Demo reset','Demo reiniciada')); },
  online: () => set({online:!S.online}),
  chat: () => { dModal = 'chat'; S.unread.d = 0; set({}); },
  mchat: () => { mModal = 'chat'; S.unread.m = 0; set({}); },
  quick: (v, el) => message(el.closest('#driver') ? 'd' : 'm', v),
  close: (v, el) => { if (el.closest('#driver')) dModal = null; else mModal = null; render(); },
  call: () => toast(t('Calls aren\'t connected in this demo.','Las llamadas no están conectadas en la demo.')),
  share,
  install: async () => { if (installEvent) { installEvent.prompt(); installEvent = null; } else { dModal = 'install'; render(); } }
};
document.addEventListener('click', e => { const el = e.target.closest('[data-a]'); if (!el) return; if (tour && el.dataset.a !== 'stoptour') return toast(t('Tap Exit to take over.','Toca Salir para usarla.')); actions[el.dataset.a](el.dataset.v, el); });
document.addEventListener('input', e => { if (e.target.dataset.in === 'car') { S.car = e.target.value; save(); } });
document.addEventListener('change', e => {
  if (e.target.dataset.in !== 'photo' || !e.target.files[0]) return;
  const img = new Image(), url = URL.createObjectURL(e.target.files[0]);
  img.onload = () => { const k = Math.min(1, 640/Math.max(img.width,img.height)), c = document.createElement('canvas'); c.width = img.width*k; c.height = img.height*k; c.getContext('2d').drawImage(img,0,0,c.width,c.height); URL.revokeObjectURL(url); set({photo:c.toDataURL('image/jpeg',.75)}); };
  img.onerror = () => toast(t('That photo didn\'t load.','No se pudo cargar la foto.'));
  img.src = url;
});
document.addEventListener('submit', e => {
  e.preventDefault(); const f = e.target;
  if (f.dataset.by) message(f.dataset.by, f.elements.m.value);
  else if ('extra' in f.dataset) { mModal = null; set({step:'extra', extra:{what:f.elements.what.value.trim(), amount:Math.round(+f.elements.amt.value), ok:null}}); buzz(); }
});
addEventListener('storage', e => { if (e.key === KEY) { Object.assign(S, load()); render(); } });
addEventListener('resize', () => drawMap());
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvent = e; });
setInterval(() => {
  if ((S.step === 'waiting' || S.step === 'booked') && Date.now() > S.deadline) return nextMech('silent');
  const s = $('#secs'); if (s) s.textContent = secsLeft();
  const bar = $('#bar'); if (bar) bar.style.width = Math.min(100, secsLeft()/WAIT_MS*100000) + '%';
  if (S.step === 'onway') { for (const id of ['#eta','#meta']) { const el = $(id); if (el) el.textContent = etaLeft(); } }
}, 500);
initMap(); render();
(function glide(){ if (van && S.step === 'onway') van.setLatLng(along(geo().path, progress())); requestAnimationFrame(glide); })();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
