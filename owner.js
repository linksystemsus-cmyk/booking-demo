'use strict';
let store=load(),tab='leads',filter='All',past={};
const app=document.getElementById('app');
const B=()=>activeBrand(store);
const C=()=>B().draft;
const dirty=()=>JSON.stringify(B().draft)!==JSON.stringify(B().published);
const commit=()=>{save(store);render()};
/* every design change goes through edit() so it can be undone */
function edit(fn){const b=B(),before=clone(b.draft);fn(b.draft);b.draft=clean(b.draft);if(JSON.stringify(before)!==JSON.stringify(b.draft)){b.history.push(before);if(b.history.length>25)b.history.shift()}commit();reloadPreview()}
function undo(){const b=B();if(!b.history.length)return;b.draft=b.history.pop();commit();reloadPreview()}
function publish(){B().published=clone(B().draft);commit();toast('Published. The booking page now shows these changes.')}
function toast(m){const t=h('div',{class:'toast',role:'status'},m);document.body.append(t);setTimeout(()=>t.remove(),3200)}
function reloadPreview(){const f=document.querySelector('#pv iframe');if(f)f.contentWindow.location.reload()}
function showPreview(){
 const d=h('div',{id:'pv'},h('div',{class:'pvbar'},h('span',{},'Preview (not published)'),h('button',{class:'ghost',onclick:()=>d.remove()},'Close')),h('iframe',{src:'index.html?preview=1',title:'Preview'}));
 document.body.append(d);
}
const input=(label,value,onchange,attrs={})=>h('label',{},label&&h('span',{},label),h('input',{type:'text',value,...attrs,onchange:e=>onchange(e.target.value)}));
const area=(label,value,onchange)=>h('label',{},h('span',{},label),h('textarea',{rows:2,value,onchange:e=>onchange(e.target.value)}));
const select=(label,value,options,onchange)=>h('label',{},label&&h('span',{},label),h('select',{value,onchange:e=>onchange(e.target.value)},options.map(o=>Array.isArray(o)?h('option',{value:o[0]},o[1]):h('option',{value:o},o))));
const check=(label,value,onchange)=>{const c=h('input',{type:'checkbox',onchange:e=>onchange(e.target.checked)});c.checked=value;return h('label',{class:'check'},c,h('span',{},label))};
const btn=(label,fn,cls='ghost',attrs={})=>h('button',{type:'button',class:cls,onclick:fn,...attrs},label);
const panel=(title,...kids)=>h('section',{class:'panel'},title&&h('h2',{},title),...kids);
const move=(list,i,d)=>{const j=i+d;if(j<0||j>=list.length)return;[list[i],list[j]]=[list[j],list[i]]};
function tools_(key,i,len){return h('div',{class:'row'},btn('Up',()=>edit(c=>move(c[key],i,-1)),'ghost',{disabled:i===0}),btn('Down',()=>edit(c=>move(c[key],i,1)),'ghost',{disabled:i===len-1}),btn('Delete',()=>{if(confirm('Delete this? Undo brings it back.'))edit(c=>c[key].splice(i,1))},'danger'))}

/* ---- CRM ---- */
const due=l=>{const from=l.last||l.quoted;return l.status==='Open'&&from&&daysSince(from)>=4};
function approve(l){
 if(clashes(B().leads,l.date,l.time,l.dur||C().calendar.duration,l.id)&&!confirm('Another request holds this time. Approve anyway?'))return;
 l.bstate='approved';l.status='Booked';commit();toast('Approved. Let the customer know.');
}
function leadForm(lead){
 const isNew=!lead,c=C();
 const l=lead?clone(lead):{id:uid(),name:'',phone:'',email:'',ig:'',service:c.services[0]?.name||'',quote:'',status:'Open',quoted:today(),last:'',notes:'',date:'',time:'',bstate:'',answers:{},size:''};
 const f=(label,k,type='text')=>input(label,l[k],v=>l[k]=v,{type,oninput:e=>l[k]=e.target.value});
 const close=()=>d.remove();
 const d=h('div',{class:'modal'},h('form',{class:'sheet',onsubmit:e=>{e.preventDefault();
   if(!l.name.trim())return toast('Add a name.');
   const dur=l.dur||c.calendar.duration;
   if(l.date&&l.time){if(!l.bstate||l.bstate==='declined')l.bstate=l.status==='Closed'?l.bstate:'approved';l.dur=dur;
    if(holds(l)&&clashes(B().leads,l.date,l.time,dur,l.id))return toast('That time is already taken.')}
   else l.bstate='';
   l.ig=l.ig.replace(/^@/,'');
   const i=B().leads.findIndex(x=>x.id===l.id);if(i<0)B().leads.unshift(l);else B().leads[i]=l;close();commit()}},
  h('h2',{},isNew?'Add lead':'Edit lead'),f('Name','name'),f('Phone','phone','tel'),f('Email','email','email'),f('Instagram handle','ig'),f('Service','service'),
  c.sizes.length?select('Size or type',l.size,['',...new Set([...c.sizes.map(z=>z.name),l.size].filter(Boolean))],v=>l.size=v):null,
  c.questions.map(q=>input(q.label,l.answers[q.id]||'',v=>l.answers[q.id]=v,{oninput:e=>l.answers[q.id]=e.target.value})),
  f('Quote amount','quote'),select('Status',l.status,STATUSES,v=>l.status=v),f('Date quoted','quoted','date'),f('Last contact','last','date'),f('Appointment date','date','date'),f('Appointment time','time','time'),
  h('label',{},h('span',{},'Notes'),h('textarea',{rows:3,value:l.notes,oninput:e=>l.notes=e.target.value})),
  h('div',{class:'row'},h('button',{class:'primary',type:'submit'},'Save'),btn('Cancel',close),!isNew&&btn('Delete',()=>{if(confirm('Delete this lead?')){B().leads=B().leads.filter(x=>x.id!==l.id);close();commit()}},'danger'))));
 document.body.append(d);
}
function leadCard(l){
 const c=C();
 return h('article',{class:'lead'},h('div',{class:'row between'},h('b',{},l.name),h('span',{class:'tag '+l.status},l.status)),
  h('div',{},[l.service,l.size,l.quote].filter(Boolean).join(' · ')),
  h('div',{class:'muted'},[l.phone,l.email,l.ig&&'@'+l.ig].filter(Boolean).join(' · ')),
  c.questions.filter(q=>l.answers[q.id]).map(q=>h('div',{class:'muted'},q.label+': '+l.answers[q.id])),
  l.date&&h('div',{},'Appointment: '+niceDate(l.date)+' '+niceTime(l.time)+(l.bstate?' ('+l.bstate+')':'')),
  h('div',{class:'muted'},'Quoted '+(niceDate(l.quoted)||'not yet')+' · Last contact '+(niceDate(l.last)||'none')),
  l.notes&&h('div',{class:'muted'},l.notes),
  h('div',{class:'row'},l.bstate==='pending'&&btn('Approve',()=>approve(l),'primary'),l.bstate==='pending'&&btn('Decline',()=>{l.bstate='declined';l.status='Closed';commit()}),btn('Edit',()=>leadForm(l))));
}
function leadsTab(){
 const all=B().leads,shown=filter==='All'?all:all.filter(l=>l.status===filter);
 return [panel('Leads and requests',h('div',{class:'row'},btn('Add lead',()=>leadForm(),'primary'),all.some(l=>l.sample)&&btn('Remove sample leads',()=>{B().leads=all.filter(l=>!l.sample);commit()})),
  h('div',{class:'row'},['All',...STATUSES].map(s=>btn(s+' ('+(s==='All'?all.length:all.filter(l=>l.status===s).length)+')',()=>{filter=s;render()},'chip'+(filter===s?' on':'')))),
  shown.length?shown.map(leadCard):h('p',{class:'muted'},'No leads here yet.'))];
}
const fill=(t,l,c)=>t.replaceAll('{name}',l.name.replace(' (sample)','').split(' ')[0]).replaceAll('{business}',c.name).replaceAll('{service}',l.service).replaceAll('{quote}',l.quote||'your quote');
function followCard(l){
 const c=C();let channel=c.channel;const card=h('article',{class:'lead'});
 let text=fill(c.template,l,c);
 const draw=()=>{
  const box=h('textarea',{rows:4,value:text,'aria-label':'Draft',oninput:e=>{text=e.target.value;link()}});
  const a=h('a',{class:'button primary'});
  const need={Instagram:l.ig,Email:l.email,Text:l.phone}[channel];
  function link(){
   if(!need){a.removeAttribute('href');a.textContent='No '+({Instagram:'Instagram handle',Email:'email',Text:'phone number'}[channel])+' on this lead';a.classList.add('off');return}
   if(channel==='Email'){a.href='mailto:'+encodeURIComponent(l.email).replace('%40','@')+'?subject='+encodeURIComponent(fill(c.subject,l,c))+'&body='+encodeURIComponent(text);a.textContent='Open email'}
   else if(channel==='Text'){a.href='sms:'+l.phone.replace(/[^\d+]/g,'')+'?&body='+encodeURIComponent(text);a.textContent='Open Messages'}
   else{a.href=l.sample?'https://www.instagram.com/direct/inbox/':'https://ig.me/m/'+encodeURIComponent(l.ig);a.target='_blank';a.rel='noopener';a.textContent='Copy draft and open DM'}
  }
  a.addEventListener('click',()=>{if(channel==='Instagram'&&need){navigator.clipboard?.writeText(text).then(()=>toast(l.sample?'Draft copied. Sample lead, so only your inbox opens.':'Draft copied. Paste it in the DM.'),()=>toast('Could not copy. Select the draft and copy it.'))}});
  link();
  card.replaceChildren(h('div',{class:'row between'},h('b',{},l.name),h('span',{class:'tag Open'},daysSince(l.last||l.quoted)+' days')),
   h('div',{class:'muted'},[l.service,l.quote].filter(Boolean).join(' · ')+' · '+(l.last?'last contact ':'quoted ')+niceDate(l.last||l.quoted)),
   h('div',{class:'row'},['Instagram','Email','Text'].map(x=>btn(x,()=>{channel=x;draw()},'chip'+(x===channel?' on':'')))),box,
   h('div',{class:'row'},a,btn('Log follow-up',()=>{l.last=today();commit();toast('Logged. Back in 4 days if still Open.')})));
 };
 draw();return card;
}
function followTab(){
 const q=B().leads.filter(due);
 return [panel('Follow up ('+q.length+')',h('p',{class:'muted'},'Open leads with 4 or more days since the last contact, or since the quote if there has been none. Nothing sends on its own.'),q.length?q.map(followCard):h('p',{},'Nobody is due right now.')),
  panel('Draft settings',select('Preferred channel',C().channel,['Instagram','Email','Text'],v=>setBoth('channel',v)),input('Email subject',C().subject,v=>setBoth('subject',v)),area('Message template. Use {name}, {business}, {service}, {quote}.',C().template,v=>setBoth('template',v)))];
}
/* follow-up settings are dashboard-only, so they apply right away */
function setBoth(k,v){B().draft[k]=v;B().published[k]=v;commit()}

/* ---- Design ---- */
function logoFile(e){
 const f=e.target.files[0];if(!f)return;const img=new Image();
 img.onload=()=>{const s=Math.min(1,240/Math.max(img.width,img.height)),cv=h('canvas',{width:Math.max(1,Math.round(img.width*s)),height:Math.max(1,Math.round(img.height*s))});cv.getContext('2d').drawImage(img,0,0,cv.width,cv.height);URL.revokeObjectURL(img.src);edit(c=>c.logo=cv.toDataURL('image/png'))};
 img.onerror=()=>toast('That file is not an image this browser can read.');img.src=URL.createObjectURL(f);
}
function designTab(){
 const c=C();
 return [panel('Name and logo',input('Business name',c.name,v=>edit(c=>c.name=v)),h('label',{},h('span',{},'Logo'),h('input',{type:'file',accept:'image/*',onchange:logoFile})),c.logo&&h('div',{class:'row'},h('img',{src:c.logo,class:'logo',alt:'Logo'}),btn('Remove logo',()=>edit(c=>c.logo='')))),
  panel('Colors',COLORS.map(([k,label])=>h('div',{class:'color'},h('span',{},label),h('input',{type:'color','aria-label':label,value:c.colors[k],onchange:e=>edit(c=>c.colors[k]=e.target.value)}),h('input',{type:'text','aria-label':label+' hex code',value:c.colors[k],maxlength:7,onchange:e=>{let v=e.target.value.trim();if(v[0]!=='#')v='#'+v;if(!/^#[0-9a-f]{6}$/i.test(v))return toast('Use a 6 digit hex code like #0f766e.'),render();edit(c=>c.colors[k]=v.toLowerCase())}})))),
  panel('Fonts',select('Headings',c.fonts.heading,Object.keys(FONTS),v=>edit(c=>c.fonts.heading=v)),select('Everything else',c.fonts.body,Object.keys(FONTS),v=>edit(c=>c.fonts.body=v))),
  panel('Demo label',check('Show the label',c.showDemo,v=>edit(c=>c.showDemo=v)),input('Label text',c.texts.demoLabel??DEF_TEXT.demoLabel,v=>edit(c=>c.texts.demoLabel=v)))];
}
function wordsTab(){
 return [panel('Words on the booking page',h('p',{class:'muted'},'{business} is replaced with your business name. Service, option and question names are edited in their own tabs.'),TEXTS.filter(t=>t[0]!=='demoLabel').map(([k,label])=>input(label,C().texts[k]??DEF_TEXT[k],v=>edit(c=>c.texts[k]=v))))];
}
/* ---- Services + box layout ---- */
function layout(){
 const grid=h('div',{class:'grid layout'});
 C().services.forEach((s,i)=>{
  const el=h('div',{class:'box'},h('strong',{},s.name),h('span',{class:'sub'},s.shape==='square'?'Square':'Rectangle'));
  const size=(w,hh)=>{el.style.gridColumn='span '+w;if(s.shape==='square'){el.style.aspectRatio='1';el.style.minHeight=''}else el.style.minHeight=hh*40+'px'};
  size(s.w,s.h);
  for(const dir of ['x','y','xy']){
   if(s.shape==='square'&&dir!=='xy')continue;
   const grip=h('span',{class:'grip '+dir,title:'Drag to resize','aria-label':'Drag to resize '+s.name});
   grip.addEventListener('pointerdown',e=>{
    e.preventDefault();grip.setPointerCapture(e.pointerId);
    const x=e.clientX,y=e.clientY,col=grid.clientWidth/6,h0=el.offsetHeight;let w=s.w,hh=s.h;
    const mv=ev=>{if(dir!=='y')w=Math.min(6,Math.max(2,Math.round(s.w+(ev.clientX-x)/col)));if(dir!=='x'&&s.shape!=='square')hh=Math.min(8,Math.max(2,Math.round((h0+ev.clientY-y)/40)));size(w,hh)};
    const up=()=>{grip.removeEventListener('pointermove',mv);grip.removeEventListener('pointerup',up);grip.removeEventListener('pointercancel',up);if(w!==s.w||hh!==s.h)edit(c=>Object.assign(c.services[i],{w,h:hh}))};
    grip.addEventListener('pointermove',mv);grip.addEventListener('pointerup',up);grip.addEventListener('pointercancel',up);
   });
   el.append(grip);
  }
  grid.append(el);
 });
 return grid;
}
function servicesTab(){
 const c=C();
 return [panel('Box layout',h('p',{class:'muted'},'Drag a side or corner. Boxes snap to a grid sized for phones.'),layout()),
  panel('Services',check('Customers can pick more than one service',c.multi,v=>edit(c=>c.multi=v)),c.services.map((s,i)=>h('div',{class:'item'},input('Name',s.name,v=>edit(c=>c.services[i].name=v)),input('Description',s.desc,v=>edit(c=>c.services[i].desc=v)),input('Price ($). One number or a range like 35-40',s.price,v=>edit(c=>c.services[i].price=v)),select('Box shape',s.shape,[['rect','Rectangle'],['square','Square']],v=>edit(c=>c.services[i].shape=v)),tools_('services',i,c.services.length))),
  btn('Add service',()=>edit(c=>c.services.push({id:uid(),name:'New service',desc:'',price:'0',shape:'rect',w:3,h:3})),'primary'))];
}
function optionsTab(){
 const c=C();
 return [panel('Sizes or types',h('p',{class:'muted'},'Like Small / Medium / Large, or Sedan / SUV / Truck. Leave a price blank to use the service price. Delete them all to skip this step.'),
   c.sizes.map((z,i)=>h('div',{class:'item'},input('Name',z.name,v=>edit(c=>c.sizes[i].name=v)),c.services.map(s=>input(s.name+' price',z.prices[s.id]||'',v=>edit(c=>c.sizes[i].prices[s.id]=v),{placeholder:s.price})),tools_('sizes',i,c.sizes.length))),
   btn('Add size or type',()=>edit(c=>c.sizes.push({id:uid(),name:'New option',prices:{}})),'primary')),
  panel('Add-ons',c.addons.map((a,i)=>h('div',{class:'item'},input('Name',a.name,v=>edit(c=>c.addons[i].name=v)),input('Price ($)',a.price,v=>edit(c=>c.addons[i].price=v)),c.sizes.length?h('details',{},h('summary',{},'Different price by size'),c.sizes.map(z=>input(z.name,a.sizePrices[z.id]||'',v=>edit(c=>c.addons[i].sizePrices[z.id]=v),{placeholder:a.price}))):null,tools_('addons',i,c.addons.length))),
   btn('Add add-on',()=>edit(c=>c.addons.push({id:uid(),name:'New add-on',price:'0',sizePrices:{}})),'primary')),
  panel('Your form questions',c.questions.map((q,i)=>h('div',{class:'item'},input('Question',q.label,v=>edit(c=>c.questions[i].label=v)),select('Answer type',q.type,[['short','Short answer'],['long','Long answer'],['choice','Pick from a list'],['yesno','Yes or no']],v=>edit(c=>c.questions[i].type=v)),q.type==='choice'&&input('Choices, separated by commas',q.options.join(', '),v=>edit(c=>c.questions[i].options=v.split(',').map(x=>x.trim()).filter(Boolean))),check('Required',q.required,v=>edit(c=>c.questions[i].required=v)),tools_('questions',i,c.questions.length))),
   btn('Add question',()=>edit(c=>c.questions.push({id:uid(),label:'New question',type:'short',options:[],required:false})),'primary'))];
}
function calendarTab(){
 const cal=C().calendar,names=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];let pick='';
 return [panel('Open days and hours',h('p',{class:'muted'},'Publish to apply calendar changes to the booking page.'),cal.days.map((d,i)=>h('div',{class:'day'},check(names[i],d.open,v=>edit(c=>c.calendar.days[i].open=v)),d.open?h('div',{class:'row'},h('input',{type:'time','aria-label':names[i]+' opens',value:d.start,onchange:e=>edit(c=>c.calendar.days[i].start=e.target.value)}),h('span',{},'to'),h('input',{type:'time','aria-label':names[i]+' closes',value:d.end,onchange:e=>edit(c=>c.calendar.days[i].end=e.target.value)})):h('span',{class:'muted'},'Closed'))),
   input('Appointment length (minutes)',cal.duration,v=>edit(c=>c.calendar.duration=v),{type:'number',min:15,step:15})),
  panel('Days off',h('div',{class:'row'},h('input',{type:'date','aria-label':'Day to block',min:today(),onchange:e=>pick=e.target.value}),btn('Block day',()=>pick&&edit(c=>{if(!c.calendar.blocked.includes(pick))c.calendar.blocked.push(pick);c.calendar.blocked.sort()}),'primary')),
   cal.blocked.length?cal.blocked.map(d=>h('div',{class:'row between item'},h('span',{},niceDate(d)+', '+d.slice(0,4)),btn('Unblock',()=>edit(c=>c.calendar.blocked=c.calendar.blocked.filter(x=>x!==d))))):h('p',{class:'muted'},'No days blocked.'))];
}
/* ---- Brands ---- */
async function shareLink(){
 if(!window.CompressionStream)return toast('This browser is too old to make a link.');
 const c=clone(B().published);
 if(c.logo){const img=new Image();img.src=c.logo;await img.decode();const s=Math.min(1,96/Math.max(img.width,img.height)),cv=h('canvas',{width:Math.max(1,Math.round(img.width*s)),height:Math.max(1,Math.round(img.height*s))});cv.getContext('2d').drawImage(img,0,0,cv.width,cv.height);c.logo=cv.toDataURL('image/webp',.8);if(c.logo.length>12000)c.logo=''}
 delete c.template;delete c.subject;
 const url=new URL('index.html',location.href).href.replace(/index\.html$/,'')+'#s='+await pack({id:B().id,c});
 const box=h('textarea',{rows:5,readonly:true,value:url,'aria-label':'Demo link'});
 const d=h('div',{class:'modal'},h('div',{class:'sheet'},h('h2',{},'Demo link for '+B().published.name),h('p',{class:'muted'},'Opens the published booking page with this brand on any phone. Your leads are not in it. Bookings made from it stay on that phone.'),box,h('div',{class:'row'},btn('Copy link',()=>{box.select();navigator.clipboard?.writeText(url).then(()=>toast('Copied.'),()=>toast('Select the link and copy it.'))},'primary'),btn('Close',()=>d.remove()))));
 document.body.append(d);
}
function exportBrand(){
 const a=h('a',{href:URL.createObjectURL(new Blob([JSON.stringify({brand:B().draft,leads:B().leads},null,1)],{type:'application/json'})),download:(B().draft.name.replace(/\W+/g,'-')||'brand')+'.json'});a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
}
function importBrand(e){
 const f=e.target.files[0];if(!f)return;f.text().then(t=>{const p=JSON.parse(t);if(!p.brand)throw 0;const b=newBrand();b.draft=clean(p.brand);b.published=clone(b.draft);
  b.leads=(Array.isArray(p.leads)?p.leads:[]).filter(l=>l&&typeof l==='object').map(l=>{const o={id:uid(),answers:{},dur:Number(l.dur)||0,sample:!!l.sample};for(const k of ['name','phone','email','ig','service','quote','status','quoted','last','notes','date','time','bstate','size'])o[k]=String(l[k]??'');for(const [k,v] of Object.entries(l.answers||{}))o.answers[k]=String(v);if(!STATUSES.includes(o.status))o.status='Open';for(const k of ['quoted','last','date'])if(!/^\d{4}-\d\d-\d\d$/.test(o[k]))o[k]='';return o});
  store.brands.push(b);store.active=b.id;commit();toast('Brand loaded.')}).catch(()=>toast('That file is not a brand backup.'));
}
function addBrand(b){store.brands.push(b);store.active=b.id;commit()}
function brandsTab(){
 return [panel('Your brands',h('p',{class:'muted'},'The one marked Active is what the booking page shows on this device.'),store.brands.map(b=>h('div',{class:'item row between'},h('b',{},b.draft.name),b.id===store.active?h('span',{class:'tag Booked'},'Active'):btn('Switch to this',()=>{store.active=b.id;commit()}))),
   h('div',{class:'row'},btn('New blank brand',()=>{const n=prompt('Business name');if(n&&n.trim())addBrand(newBrand(n.trim().slice(0,60)))},'primary'),btn('Duplicate',()=>{const b=clone(B());b.id=uid();b.draft.name=(b.draft.name+' copy').slice(0,60);b.published=clone(b.draft);b.history=[];b.leads=sampleLeads();addBrand(b)}),store.brands.length>1&&btn('Delete active brand',()=>{if(confirm('Delete '+C().name+' and its leads? This cannot be undone.')){store.brands=store.brands.filter(b=>b.id!==store.active);store.active=store.brands[0].id;commit()}},'danger'))),
  panel('Show it to a shop',h('p',{class:'muted'},'Publish first, then make a link for this brand.'),btn('Make demo link',shareLink,'primary')),
  panel('Back up or move',h('p',{class:'muted'},'Everything is saved in this browser only. Clearing browser data erases it, so save a backup file. It includes your leads.'),h('div',{class:'row'},btn('Save backup file',exportBrand)),h('label',{},h('span',{},'Load a backup file'),h('input',{type:'file',accept:'application/json,.json',onchange:importBrand})))];
}
const TABS=[['leads','CRM',leadsTab],['follow','Follow up',followTab],['design','Design',designTab],['words','Words',wordsTab],['services','Services',servicesTab],['options','Options',optionsTab],['calendar','Calendar',calendarTab],['brands','Brands',brandsTab]];
function render(){
 const y=scrollY,q=B().leads.filter(due).length;
 app.replaceChildren(
  h('header',{class:'top'},h('div',{class:'row between'},h('b',{},'Owner dashboard'),select('',store.active,store.brands.map(b=>[b.id,b.draft.name]),v=>{store.active=v;commit()})),
   h('div',{class:'row'},btn('Preview',showPreview),btn('Undo',undo,'ghost',{disabled:!B().history.length}),btn(dirty()?'Publish':'Published',publish,'primary',{disabled:!dirty()}),h('a',{class:'button ghost',href:'./',target:'_blank'},'Booking page')),
   dirty()&&h('div',{class:'muted'},'You have changes customers cannot see yet.'),
   h('nav',{},TABS.map(([k,label])=>btn(label+(k==='follow'&&q?' ('+q+')':''),()=>{tab=k;render();scrollTo(0,0)},'chip'+(tab===k?' on':''))))),
  h('main',{},TABS.find(t=>t[0]===tab)[2]()));
 scrollTo(0,y);
}
render();
addEventListener('storage',()=>{if(!document.querySelector('.modal')){store=load();render()}});
