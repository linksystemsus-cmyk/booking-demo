'use strict';
const KEY='ls-booking-v1';
const TEXTS=[
['demoLabel','Demo label','Demo by Link Systems'],
['tagline','Top headline','Your headline goes here'],
['intro','Intro line','Tell customers what you do in one line.'],
['stepService','Step 1 heading','Pick a service'],
['stepSize','Size/type heading','Pick a size or type'],
['stepAddons','Add-ons heading','Add-ons'],
['addonsHint','Add-ons hint','Optional. Pick any.'],
['stepTime','Date heading','Pick a date and time'],
['stepDetails','Details heading','Your details'],
['name','Name label','Name'],
['phone','Phone label','Phone'],
['email','Email label','Email (optional)'],
['instagram','Instagram label','Instagram handle (optional)'],
['notes','Notes label','Notes'],
['estimate','Estimate label','Estimated total'],
['estimateNote','Price note','Final price can change after we see the job.'],
['next','Next button','Next'],
['back','Back button','Back'],
['request','Request button','Request appointment'],
['noTimes','No times message','No open times on this day.'],
['doneTitle','Confirmation heading','Request received'],
['doneBody','Confirmation message','Nothing is confirmed until {business} approves it.'],
['again','Start over button','Book another'],
['footer','Footer line','Add your address, hours or policy here.'],
['choose','Dropdown placeholder','Choose'],['yes','Yes answer','Yes'],['no','No answer','No'],
['waiting','Waiting for approval note','waiting for approval'],
['errService','Message: no service picked','Pick a service to continue.'],['errSize','Message: no size picked','Pick one to continue.'],['errTime','Message: no time picked','Pick a time to continue.'],
['errName','Message: no name','Add your name.'],['errPhone','Message: bad phone','Add a 10 digit phone number.'],['errEmail','Message: bad email','Check the email address.'],['errAnswer','Message: question missed','Please answer:'],
['errTaken','Message: time just taken','That time was just taken. Pick another.'],['ownerView','Demo link: owner view button','See the owner view']];
const DEF_TEXT=Object.fromEntries(TEXTS.map(t=>[t[0],t[2]]));
const COLORS=[['bg','Background','#fbf6ec'],['text','Text','#173331'],['box','Boxes','#ffffff'],['button','Buttons','#0f766e'],['buttonText','Button text','#ffffff'],['accent','Highlight','#14897e']];
const FONTS={'System':'system-ui,-apple-system,sans-serif','Classic serif':'Georgia,serif','Inter':"'Inter',sans-serif",'Poppins':"'Poppins',sans-serif",'Nunito':"'Nunito',sans-serif",'Montserrat':"'Montserrat',sans-serif",'Oswald':"'Oswald',sans-serif",'Lora':"'Lora',serif",'Playfair Display':"'Playfair Display',serif"};
const STATUSES=['Open','Replied','Booked','Closed'];
const slugify=s=>String(s).toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f']/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,40);
const siteBase=()=>location.href.split(/[?#]/)[0].replace(/[^/]*$/,'');
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const clone=o=>JSON.parse(JSON.stringify(o));
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const today=()=>iso(new Date());
const addDays=n=>{const d=new Date();d.setDate(d.getDate()+n);return iso(d)};
const parseDay=s=>{const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
const daysSince=s=>Math.round((parseDay(today())-parseDay(s))/864e5);
const niceDate=s=>s?parseDay(s).toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'}):'';
const toMin=t=>{const [h,m]=String(t).split(':').map(Number);return h*60+m};
const hhmm=n=>String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');
const niceTime=t=>{if(!t)return'';const n=toMin(t),h=Math.floor(n/60),m=n%60;return((h%12)||12)+':'+String(m).padStart(2,'0')+(h<12?' AM':' PM')};

function blankConfig(name){
 return {name:name||'Your Business',logo:'',showDemo:true,ownerLink:true,multi:false,
 colors:Object.fromEntries(COLORS.map(c=>[c[0],c[2]])),fonts:{heading:'System',body:'System'},texts:{},
 services:[{id:'s1',name:'Service one',desc:'Short description',price:'50',shape:'rect',w:3,h:3},{id:'s2',name:'Service two',desc:'Short description',price:'80-100',shape:'rect',w:3,h:3}],
 sizes:[{id:'z1',name:'Small',prices:{}},{id:'z2',name:'Medium',prices:{s1:'60',s2:'100-120'}},{id:'z3',name:'Large',prices:{s1:'75',s2:'130-150'}}],
 addons:[{id:'a1',name:'Extra one',price:'10',sizePrices:{}}],
 questions:[{id:'q1',label:'Your custom question',type:'short',options:[],required:false}],
 calendar:{days:[0,1,2,3,4,5,6].map(i=>({open:i>0,start:'09:00',end:'17:00'})),duration:60,blocked:[]},
 channel:'Text',subject:'Following up from {business}',template:'Hi {name}, this is {business}. Just checking in on your {service} quote ({quote}). Want me to set up a time?'};
}
function sampleLeads(){
 const L=(n,i,status,q,last,service,quote)=>({id:uid()+i,sample:true,name:n+' (sample)',phone:'(951) 555-01'+String(i).padStart(2,'0'),email:n.toLowerCase()+'@example.com',ig:'sample_'+n.toLowerCase()+'_demo',service,quote,status,quoted:addDays(-q),last:last==null?'':addDays(-last),notes:'Made-up lead',date:'',time:'',bstate:'',answers:{},size:''});
 return [L('Avery',1,'Open',6,null,'Service one','$50'),L('Blair',2,'Open',11,5,'Service two','$80-100'),L('Casey',3,'Open',2,null,'Service one','$60'),L('Devon',4,'Replied',8,3,'Service two','$100-120'),L('Emery',5,'Booked',9,6,'Service one','$75')];
}
function newBrand(name){const c=blankConfig(name);return {id:uid(),published:c,draft:clone(c),history:[],leads:sampleLeads()}}
/* sample leads on a sent demo use that business's own service names */
function demoLeads(c){return sampleLeads().map((l,i)=>{const s=c.services[i%Math.max(1,c.services.length)];return s?{...l,id:'sample'+i,service:s.name,quote:c.site&&(c.site.quote||c.services.every(x=>!x.price))?(c.site.quote?['$8,500','$3,200','$14,000','$6,000','$2,400'][i%5]:''):money(range(s.price))||l.quote}:l})}
const sharedLeads=(id,c)=>{try{const v=JSON.parse(localStorage.getItem('ls-shared-'+id));if(Array.isArray(v))return v}catch(e){}return demoLeads(c)};

/* Everything from storage, a file or a shared link passes through here */
function clean(c){
 const b=blankConfig();c=c&&typeof c==='object'?c:{};
 const S=(v,d='',n=300)=>typeof v==='string'?v.slice(0,n):typeof v==='number'?String(v):d;
 const id=v=>/^[\w-]{1,40}$/.test(v)?v:uid();
 const arr=v=>Array.isArray(v)?v.slice(0,60).filter(x=>x&&typeof x==='object'):[];
 const map=v=>Object.fromEntries(Object.entries(v&&typeof v==='object'?v:{}).slice(0,80).map(([k,x])=>[k,S(x,'',30)]));
 const int=(v,lo,hi,d)=>{v=Math.round(Number(v));return Number.isFinite(v)?Math.min(hi,Math.max(lo,v)):d};
 const time=(v,d)=>/^\d\d:\d\d$/.test(v)?v:d;
 const cal=c.calendar||{};
 /* optional full-website sections; demos without them look as before */
 const site=c.site&&typeof c.site==='object'?{phone:S(c.site.phone,'',20),badge:S(c.site.badge,'',80),quote:!!c.site.quote,book:/^https:\/\/square\.site\/book\//.test(c.site.book)?c.site.book:'',cta:S(c.site.cta,'',30),map:/^https:\/\/www\.google\.com\/maps\//.test(c.site.map)?c.site.map:'',
  sections:arr(c.site.sections).map(x=>({title:S(x.title,'',80),text:S(x.text,'',600),rows:(Array.isArray(x.rows)?x.rows:[]).slice(0,20).map(r=>[S(r&&r[0],'',80),S(r&&r[1])])}))}:null;
 return {...(site&&{site}),ownerLink:c.ownerLink!==false,name:S(c.name,b.name,60),logo:/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(c.logo)?c.logo:'',showDemo:c.showDemo!==false,multi:!!c.multi,
 colors:Object.fromEntries(COLORS.map(([k,,d])=>[k,/^#[0-9a-f]{6}$/i.test((c.colors||{})[k])?c.colors[k]:d])),
 fonts:{heading:Object.hasOwn(FONTS,(c.fonts||{}).heading)?c.fonts.heading:'System',body:Object.hasOwn(FONTS,(c.fonts||{}).body)?c.fonts.body:'System'},
 texts:Object.fromEntries(Object.entries(c.texts||{}).filter(([k])=>k in DEF_TEXT).map(([k,v])=>[k,S(v,'',400)])),
 services:arr(c.services).map(s=>({id:id(s.id),name:S(s.name),desc:S(s.desc),price:S(s.price,'',30),shape:s.shape==='square'?'square':'rect',w:int(s.w,2,6,3),h:int(s.h,2,8,3)})),
 sizes:arr(c.sizes).map(s=>({id:id(s.id),name:S(s.name),prices:map(s.prices)})),
 addons:arr(c.addons).map(s=>({id:id(s.id),name:S(s.name),price:S(s.price,'',30),sizePrices:map(s.sizePrices)})),
 questions:arr(c.questions).map(q=>({id:id(q.id),label:S(q.label),type:['short','long','choice','yesno'].includes(q.type)?q.type:'short',options:(Array.isArray(q.options)?q.options:[]).slice(0,40).map(o=>S(o)),required:!!q.required})),
 calendar:{days:b.calendar.days.map((d,i)=>{const x=(cal.days||[])[i]||d;const times=(Array.isArray(x.times)?x.times:[]).filter(t=>/^\d\d:\d\d$/.test(t)).slice(0,30);
   return {open:!!x.open,start:time(x.start,d.start),end:time(x.end,d.end),...(times.length&&{times})}}),duration:int(cal.duration,15,600,60),blocked:(Array.isArray(cal.blocked)?cal.blocked:[]).filter(x=>/^\d{4}-\d\d-\d\d$/.test(x)).slice(0,200)},
 channel:['Instagram','Email','Text'].includes(c.channel)?c.channel:'Text',subject:S(c.subject,b.subject),template:S(c.template,b.template,1000)};
}
function load(){
 try{const s=JSON.parse(localStorage.getItem(KEY));if(s&&s.brands&&s.brands.length){if(!s.brands.some(b=>b.id===s.active))s.active=s.brands[0].id;return s}}catch(e){}
 const b=newBrand();const s={active:b.id,brands:[b]};save(s);return s;
}
function save(s){try{localStorage.setItem(KEY,JSON.stringify(s));return true}catch(e){alert('This device is out of storage space for the demo. Remove a logo or an old brand, then try again.');return false}}
const activeBrand=s=>s.brands.find(b=>b.id===s.active);
const T=(c,k)=>(c.texts[k]??DEF_TEXT[k]).replaceAll('{business}',c.name);

function range(str){const n=String(str||'').replace(/,/g,'').match(/\d+(\.\d+)?/g);if(!n)return null;const a=+n[0],b=n[1]?+n[1]:a;return [Math.min(a,b),Math.max(a,b)]}
const money=r=>!r?'':r[0]===r[1]?'$'+r[0]:'$'+r[0]+'-'+r[1];
const svcPrice=(c,s,size)=>{const z=c.sizes.find(x=>x.id===size);return range(z&&z.prices[s.id])||range(s.price)};
const addonPrice=(c,a,size)=>range(a.sizePrices[size])||range(a.price);
function estimate(c,sel){
 let lo=0,hi=0,any=false;const add=r=>{if(r){lo+=r[0];hi+=r[1];any=true}};
 c.services.filter(s=>sel.services.includes(s.id)).forEach(s=>add(svcPrice(c,s,sel.size)));
 c.addons.filter(a=>sel.addons.includes(a.id)).forEach(a=>add(addonPrice(c,a,sel.size)));
 return any?money([lo,hi]):'$0';
}
/* A time is taken while a request is pending or approved and the lead is not closed */
const holds=l=>l.date&&l.time&&(l.bstate==='pending'||l.bstate==='approved')&&l.status!=='Closed';
const clashes=(leads,date,time,dur,skip)=>leads.some(l=>l.id!==skip&&holds(l)&&l.date===date&&toMin(time)<toMin(l.time)+(l.dur||dur)&&toMin(l.time)<toMin(time)+dur);
function slots(c,leads,date){
 const d=c.calendar.days[parseDay(date).getDay()],dur=c.calendar.duration;
 if(!d.open||c.calendar.blocked.includes(date))return [];
 const out=[],now=new Date();
 const starts=d.times?d.times.map(toMin):[];
 if(!d.times)for(let t=toMin(d.start);t+dur<=toMin(d.end);t+=dur)starts.push(t);
 for(const t of starts){
  if(date===today()&&t<=now.getHours()*60+now.getMinutes())continue;
  if(!clashes(leads,date,hhmm(t),dur))out.push(hhmm(t));
 }
 return out;
}
/* DOM builder: text is always set as text, never as HTML */
function h(tag,attrs,...kids){
 const e=document.createElement(tag);
 for(const [k,v] of Object.entries(attrs||{})){
  if(v==null||v===false)continue;
  if(k.startsWith('on'))e.addEventListener(k.slice(2),v);
  else if(k==='value')e.dataset.v=v;
  else if(k==='class')e.className=v;
  else e.setAttribute(k,v===true?'':v);
 }
 e.append(...kids.flat(9).filter(x=>x!=null&&x!==false));
 if(attrs&&attrs.value!=null)e.value=attrs.value;
 return e;
}
function theme(c){
 const r=document.documentElement.style;
 for(const [k] of COLORS)r.setProperty('--'+k,c.colors[k]);
 r.setProperty('--fh',FONTS[c.fonts.heading]);r.setProperty('--fb',FONTS[c.fonts.body]);
 const g=[...new Set([c.fonts.heading,c.fonts.body])].filter(f=>!['System','Classic serif'].includes(f));
 let l=document.getElementById('gf');
 if(!l){l=h('link',{id:'gf',rel:'stylesheet'});document.head.append(l)}
 if(g.length)l.href='https://fonts.googleapis.com/css2?'+g.map(f=>'family='+f.replace(/ /g,'+')+':wght@400;700').join('&')+'&display=swap';else l.removeAttribute('href');
}
const b64=u=>{let s='';u.forEach(x=>s+=String.fromCharCode(x));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')};
async function pack(o){const s=new Blob([JSON.stringify(o)]).stream().pipeThrough(new CompressionStream('deflate-raw'));return b64(new Uint8Array(await new Response(s).arrayBuffer()))}
async function unpack(t){const u=Uint8Array.from(atob(t.replace(/-/g,'+').replace(/_/g,'/')),x=>x.charCodeAt(0));const s=new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate-raw'));return JSON.parse((await new Response(s).text()).slice(0,500000))}
