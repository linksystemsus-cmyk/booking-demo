'use strict';
(async()=>{
const app=document.getElementById('app');
const params=new URLSearchParams(location.search),preview=params.has('preview');
const demo=slugify(params.get('b')||'');
let shared=null,store,brand,cfg,leads;
if(demo&&!preview){
 try{const r=await fetch('demos/'+demo+'.json?t='+Date.now(),{cache:'no-store'});if(!r.ok)throw r.status;const p=await r.json();shared={id:demo,cfg:clean(p.c)}}
 catch(e){app.append(h('p',{class:'pad'},e===404?'This demo is not online yet. Try again in a minute or two.':'This demo could not load. Check your connection and reload.'));return}
}
else if(location.hash.startsWith('#s=')){
 try{const p=await unpack(location.hash.slice(3));shared={id:String(p.id||'x').replace(/\W/g,'').slice(0,40),cfg:clean(p.c)}}
 catch(e){app.append(h('p',{class:'pad'},'This demo link is incomplete or damaged. Ask for it again.'));return}
}
function refresh(){
 if(shared){cfg=shared.cfg;leads=sharedLeads(shared.id,cfg)}
 else{store=load();brand=activeBrand(store);cfg=clean(preview?brand.draft:brand.published);leads=brand.leads}
 theme(cfg);document.title=cfg.name+' | Book';
}
let sel,step,day,done;
const reset=()=>{sel={services:single()?[cfg.services[0].id]:[],size:'',addons:[],date:'',time:'',info:{},answers:{}};step=0;day='';done=false};
const isQuote=()=>!!(cfg.site&&cfg.site.quote);
const noPrices=()=>!!cfg.site&&cfg.services.every(s=>!s.price);
const single=()=>!!cfg.site&&cfg.services.length===1;
const steps=()=>[!single()&&'service',cfg.sizes.length&&'size',cfg.addons.length&&'addons',!isQuote()&&'time','details'].filter(Boolean);
const chosen=()=>cfg.services.filter(s=>sel.services.includes(s.id));
let error='';
const toForm=()=>cfg.site?document.getElementById('book').scrollIntoView():scrollTo(0,0);
function actions(){
 const x=cfg.site,tel=x.phone.replace(/[^\d+]/g,'');
 return h('div',{class:'hero'},x.badge&&h('p',{class:'badge'},x.badge),h('div',{class:'row'},x.book?h('a',{class:'button primary',href:x.book,target:'_blank',rel:'noopener'},x.cta||'Book online'):h('button',{type:'button',class:'primary',onclick:toForm},x.cta||'Book online'),tel&&h('a',{class:'button',href:'tel:'+tel},'Call '+x.phone)));
}
function sections(){
 const x=cfg.site;
 return h('div',{class:'site'},x.sections.map(s=>h('section',{},h('h2',{},s.title),s.text&&h('p',{},s.text),s.rows.length>0&&h('dl',{},s.rows.map(([a,b])=>h('div',{},h('dt',{},a),h('dd',{},b)))))),x.map&&h('a',{class:'button',href:x.map,target:'_blank',rel:'noopener'},'Get directions'));
}
function card(on,click,title,sub,price,extra){
 return h('button',{type:'button',class:'box'+(on?' on':''),'aria-pressed':on?'true':'false',onclick:click,...extra},h('strong',{},title),sub&&h('span',{class:'sub'},sub),price&&h('span',{class:'price'},price));
}
const toggle=(list,id)=>list.includes(id)?list.filter(x=>x!==id):[...list,id];
function serviceBoxes(){
 return h('div',{class:'grid'},cfg.services.map(s=>{
  const b=card(sel.services.includes(s.id),()=>{sel.services=cfg.multi?toggle(sel.services,s.id):[s.id];sel.time='';render()},s.name,s.desc,money(range(s.price))||'');
  b.style.gridColumn='span '+s.w;if(s.shape==='square')b.style.aspectRatio='1';else b.style.minHeight=(s.h*40)+'px';
  return b}));
}
function timeStep(){
 const days=[];for(let i=0;i<60&&days.length<30;i++){const d=addDays(i);if(slots(cfg,leads,d).length)days.push(d)}
 if(!days.includes(day))day=days[0]||'';
 if(!days.length)return h('p',{},T(cfg,'noTimes'));
 const open=slots(cfg,leads,day);
 return h('div',{},h('div',{class:'days'},days.map(d=>h('button',{type:'button',class:'chip'+(d===day?' on':''),onclick:()=>{day=d;sel.time='';sel.date='';render()}},niceDate(d)))),
  h('div',{class:'times'},open.map(t=>h('button',{type:'button',class:'chip'+(sel.date===day&&sel.time===t?' on':''),onclick:()=>{sel.date=day;sel.time=t;error='';render()}},niceTime(t)))));
}
function field(label,key,type,req,store_,auto){
 const bag=store_||sel.info;
 const input=type==='long'?h('textarea',{rows:3,maxlength:600,value:bag[key]||''}):h('input',{type,required:req,maxlength:120,autocomplete:auto,value:bag[key]||''});
 input.addEventListener('input',()=>bag[key]=input.value);
 return h('label',{},h('span',{},label),input);
}
function question(q){
 if(q.type==='choice'||q.type==='yesno'){
  const s=h('select',{required:q.required},h('option',{value:''},T(cfg,'choose')),(q.type==='yesno'?[['Yes',T(cfg,'yes')],['No',T(cfg,'no')]]:q.options.filter(Boolean).map(o=>[o,o])).map(([v,t])=>h('option',{value:v},t)));
  s.value=sel.answers[q.id]||'';s.addEventListener('change',()=>sel.answers[q.id]=s.value);
  return h('label',{},h('span',{},q.label+(q.required?' *':'')),s);
 }
 return field(q.label+(q.required?' *':''),q.id,q.type==='long'?'long':'text',q.required,sel.answers);
}
function photoField(){
 const note=h('small',{},sel.photos?sel.photos+' photo(s) picked':'');
 if(shared)return h('label',{},h('span',{},cfg.site.photo),h('input',{type:'file',disabled:true}),h('small',{},'Photo upload is turned off in this preview.'));
 return h('label',{},h('span',{},cfg.site.photo),h('input',{type:'file',accept:'image/*',multiple:true,onchange:e=>{sel.photos=e.target.files.length;note.textContent=sel.photos+' photo(s) picked'}}),note);
}
function details(){
 return h('div',{class:'fields'},field(T(cfg,'name')+' *','name','text',true,null,'name'),field(T(cfg,'phone')+' *','phone','tel',true,null,'tel'),field(T(cfg,'email'),'email','email',false,null,'email'),field(T(cfg,'instagram'),'ig','text'),cfg.questions.map(question),isQuote()&&cfg.site.photo&&photoField(),field(T(cfg,'notes'),'notes','long'),
  shared&&h('p',{class:'preview-note'},'Preview only. This form does not send anything to the business, so use made-up details.'),
  h('div',{class:'summary'},h('div',{},chosen().map(s=>s.name).join(', ')),!isQuote()&&h('div',{},niceDate(sel.date)+' at '+niceTime(sel.time))));
}
function problem(k){
 if(k==='service'&&!chosen().length)return T(cfg,'errService');
 if(k==='size'&&!sel.size)return T(cfg,'errSize');
 if(k==='time'&&!sel.time)return T(cfg,'errTime');
 if(k==='details'){
  if(!(sel.info.name||'').trim())return T(cfg,'errName');
  if((sel.info.phone||'').replace(/\D/g,'').length<10)return T(cfg,'errPhone');
  if(sel.info.email&&!/^\S+@\S+\.\S+$/.test(sel.info.email))return T(cfg,'errEmail');
  const q=cfg.questions.find(q=>q.required&&!(sel.answers[q.id]||'').trim());if(q)return T(cfg,'errAnswer')+' '+q.label;
 }
 return '';
}
function submit(){
 refresh();
 const dur=cfg.calendar.duration;
 if(!isQuote()&&!slots(cfg,leads,sel.date).includes(sel.time)){step=steps().indexOf('time');sel.time='';error=T(cfg,'errTaken');return render()}
 if(!preview){
  const z=cfg.sizes.find(x=>x.id===sel.size),i=sel.info;
  const lead={id:uid(),name:i.name.trim(),phone:i.phone.trim(),email:(i.email||'').trim(),ig:(i.ig||'').trim().replace(/^@/,''),
   service:[...chosen().map(s=>s.name),...cfg.addons.filter(a=>sel.addons.includes(a.id)).map(a=>a.name)].join(' + '),size:z?z.name:'',
   quote:isQuote()||noPrices()?'':estimate(cfg,sel),status:'Open',quoted:today(),last:'',notes:[i.notes,sel.photos&&sel.photos+' photo(s) picked (the demo does not upload them)'].filter(Boolean).join('. '),date:sel.date,time:sel.time,dur,bstate:isQuote()?'':'pending',
   answers:Object.fromEntries(cfg.questions.filter(q=>sel.answers[q.id]).map(q=>[q.id,sel.answers[q.id]]))};
  leads.unshift(lead);
  if(shared)try{localStorage.setItem('ls-shared-'+shared.id,JSON.stringify(leads))}catch(e){}
  else if(!save(store))return;
 }
 done=true;render();
}
function render(){
 const y=scrollY,all=steps();step=Math.min(step,all.length-1);const k=all[step];
 const head=h('header',{},shared?h('div',{class:'preview-note'},h('b',{},'Preview by Link Systems, not the official site.'),' Nothing you enter here is sent to the business.'):cfg.showDemo&&T(cfg,'demoLabel')&&h('div',{class:'demo'},T(cfg,'demoLabel')),
  h('div',{class:'brand'},cfg.logo&&h('img',{src:cfg.logo,alt:''}),h('span',{},cfg.name)),h('h1',{},T(cfg,'tagline')),h('p',{},T(cfg,'intro')));
 let body,bar=null;
 if(done)body=h('section',{class:'done'},h('h2',{},shared?'Preview only: nothing was sent':T(cfg,'doneTitle')),h('p',{},shared?cfg.name+' did not receive this. It shows how a request would look.':T(cfg,'doneBody')),!isQuote()&&[h('p',{},niceDate(sel.date)+' at '+niceTime(sel.time)+' ('+T(cfg,'waiting')+')'),!noPrices()&&[h('p',{},T(cfg,'estimate')+': '+estimate(cfg,sel)),h('p',{class:'muted'},T(cfg,'estimateNote'))]],
  preview?h('p',{class:'muted'},'Preview only. Nothing was saved.'):shared&&h('p',{class:'muted'},'The test request stays on this device.'),
  h('button',{class:'primary',onclick:()=>{reset();render()}},T(cfg,'again')));
 else{
  const content={service:serviceBoxes,size:()=>h('div',{class:'grid'},cfg.sizes.map(z=>{const prices=chosen().map(s=>money(svcPrice(cfg,s,z.id))&&(chosen().length>1?s.name+' ':'')+money(svcPrice(cfg,s,z.id))).filter(Boolean).join(', ');const b=card(sel.size===z.id,()=>{sel.size=z.id;error='';render()},z.name,'',prices);b.style.gridColumn='span 3';return b})),
   addons:()=>h('div',{},h('p',{class:'muted'},T(cfg,'addonsHint')),h('div',{class:'grid'},cfg.addons.map(a=>{const b=card(sel.addons.includes(a.id),()=>{sel.addons=toggle(sel.addons,a.id);render()},a.name,'',addonPrice(cfg,a,sel.size)?'+'+money(addonPrice(cfg,a,sel.size)):'');b.style.gridColumn='span 3';return b}))),
   time:timeStep,details}[k];
  const title={service:'stepService',size:'stepSize',addons:'stepAddons',time:'stepTime',details:'stepDetails'}[k];
  const form=h('form',{novalidate:true,onsubmit:e=>{e.preventDefault();error=problem(k);if(error)return render();if(k==='details')return submit();step++;render();toForm()}},
   h('div',{class:'progress'},all.map((_,i)=>h('i',{class:i<=step?'on':''}))),h('h2',{},T(cfg,title)),content(),
   error&&h('p',{class:'error',role:'alert'},error),
   h('div',{class:'bar'},!isQuote()&&!noPrices()&&h('div',{class:'est'},h('small',{},T(cfg,'estimate')),h('b',{},estimate(cfg,sel)),h('small',{},T(cfg,'estimateNote'))),
    h('div',{class:'row'},step>0&&h('button',{type:'button',class:'ghost',onclick:()=>{step--;error='';render()}},T(cfg,'back')),h('button',{type:'submit',class:'primary'},k==='details'&&shared?'Try it (nothing is sent)':T(cfg,k==='details'?'request':'next')))));
  body=form;
 }
 app.replaceChildren(head,...(cfg.site?[actions(),...(cfg.site.book?[]:[h('div',{id:'book'},body)]),sections()]:[body]),h('footer',{},T(cfg,'footer'),demo&&shared&&cfg.ownerLink&&h('p',{},h('a',{class:'button',href:'owner.html?demo='+demo},T(cfg,'ownerView')))));scrollTo(0,y);
}
refresh();reset();render();
addEventListener('storage',()=>{if(!shared&&!done){refresh();render()}});
})();
