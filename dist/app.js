'use strict';
const $ = s=>document.querySelector(s), $$ = s=>[...document.querySelectorAll(s)];
const ico=(name,size=22)=>'<svg width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[name]+'</svg>';
const esc=s=>String(s??'').replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]));
const money=x=>'R'+Number(x).toLocaleString('en-US',{minimumFractionDigits:Number.isInteger(+x)?0:2,maximumFractionDigits:2});
const round=n=>Math.round(n*100)/100;
const date=x=>new Date(x).toLocaleDateString('en-ZA',{day:'numeric',month:'short',year:'numeric'});
const localDay=()=>new Date().toLocaleDateString('sv-SE',{timeZone:'Africa/Johannesburg'});
const uniList=[['UNIZULU','University of Zululand'],['UKZN','University of KwaZulu-Natal'],['DUT','Durban University of Technology'],['MUT','Mangosuthu University of Technology'],['UNISA','University of South Africa'],['SAINTS','SAINTS']];
const categories={set:'Complete Sets',gown:'Graduation Gowns',cap:'Graduation Caps',hood:'Academic Hoods',tassel:'Tassels'};
const quals=['Diploma','PGCE','Degree','Honours',"Master’s"];
const faculties=['Arts & Humanities','Business & Management','Commerce','Education','Engineering','Health Sciences','Law','Science','Other / Not sure'];
const gownSizes=['XS','S','M','L','XL','XXL'],capSizes=['S','M','L','XL'];
const statusNames=['Order received','Preparing attire','Dispatched','Delivered'];
const wa='https://wa.me/27636673363';
const profileSample={name:'Thandi Mokoena',phone:'082 000 0000',email:'thandi@example.com',street:'10 Example Road',city:'Durban',province:'KwaZulu-Natal',postcode:'4001'};
const base=()=>({products:[
  ['set','Complete Graduation Set',1500,'set','A graduation gown, mortarboard, tassel and academic hood, chosen together for your ceremony.'],
  ['gown','Graduation Gown',800,'gown','A classic black academic gown with gathered shoulders and flowing sleeves. Choose your gown size by height.'],
  ['cap','Graduation Cap',300,'cap','A black square mortarboard with a gold tassel. Measure around your head to choose a comfortable fit.'],
  ['degree','Degree Hood',450,'hood','An academic hood for your bachelor’s qualification. We’ll check the colour against your institution and faculty.'],
  ['diploma','Diploma / PGCE Hood',400,'hood','For diploma and PGCE graduates. Choose your qualification and faculty for a colour check.'],
  ['honours','Honours Hood',500,'hood','A satin-trimmed hood for honours graduates. Select your institution and faculty to match your regalia.'],
  ['masters','Master’s Hood',600,'hood','A hood for master’s graduates, matched to your faculty and institution.'],
  ['tassel','Graduation Tassel',75,'tassel','A gold tassel to finish your mortarboard or keep as a reminder of graduation day.']
].map(([id,name,price,cat,desc],i)=>({id,name,price,cat,desc,stock:35-i*3,active:true})),unis:uniList.map(([code,name],i)=>({id:i+1,code,name})),cart:[],orders:[],profile:{},saved:[],promo:{amount:1300,end:'2026-12-31',on:true,deposit:30},coupons:[],log:[]});
const key='daylight-store-v1';
let db=base();try{db=JSON.parse(localStorage.getItem(key))||db}catch{}
let curUni='',curQual='',curFac='',shopCat='all',sort='default',query='',slide=0,qty=1,delivery='courier',payment='full',applied='',openTab='',timer;
const persist=()=>{try{localStorage.setItem(key,JSON.stringify(db))}catch{toast('Storage is unavailable. Changes will last until you leave.')}};
const log=msg=>{db.log.unshift([Date.now(),msg]);persist()};
const product=id=>db.products.find(p=>p.id===id);
const uni=id=>db.unis.find(u=>u.id===Number(id));
const activePromo=()=>product('set').active&&product('set').stock>0&&db.promo.on&&db.promo.end>=localDay()&&db.promo.amount<product('set').price;
const price=p=>p.id==='set'&&activePromo()?db.promo.amount:p.price;
const eligible=(p,q)=>!q||p.cat!=='hood'||({diploma:['Diploma','PGCE'],degree:['Degree'],honours:['Honours'],masters:['Master’s']}[p.id]||quals).includes(q);
const totalQty=id=>db.cart.filter(i=>i.id===id).reduce((s,i)=>s+i.qty,0);
const count=()=>db.cart.reduce((s,i)=>s+i.qty,0);
const logo=()=>`<a class="logo" href="#home" aria-label="Daylight Graduation Attires home"><img src="assets/daylight-logo.webp" alt="Daylight Graduation Attires" width="531" height="598"></a>`;
const ib=(icon,action,title,size=22,extra='')=>`<button class="iconbtn ${extra}" type="button" data-do="${action}" aria-label="${title}" title="${title}">${ico(icon,size)}</button>`;
const button=(label,action,icon='',type='primary')=>`<button type="button" class="btn ${type}" data-do="${action}">${icon?ico(icon,19):''}${label}</button>`;
const link=(label,path,icon='',type='primary')=>`<a class="btn ${type}" href="#${path}">${icon?ico(icon,19):''}${label}</a>`;
const options=(arr,sel)=>arr.map(a=>`<option ${String(sel)===String(a)?'selected':''}>${esc(a)}</option>`).join('');
const instOpts=v=>db.unis.map(u=>`<option value="${u.id}" ${String(v)===String(u.id)?'selected':''}>${esc(u.code)} · ${esc(u.name)}</option>`).join('');
const img=(id,alt='',cl='')=>`<img src="assets/${id}.webp" alt="${esc(alt)}" class="${cl}" loading="lazy">`;
const hint=(text,icon='Info')=>`<div class="hint">${ico(icon,19)}<div>${text}</div></div>`;
const eyebrow=t=>`<div class="eyebrow">${t}</div>`;
const field=(label,name,type='text',value='',attrs='required')=>`<label>${label}<input name="${name}" type="${type}" value="${esc(value)}" ${attrs}></label>`;
const select=(label,name,opts,first='')=>`<label>${label}<select required name="${name}">${first?`<option value="">${first}</option>`:''}${opts}</select></label>`;
const submit=(t,i='',cl='')=>`<button class="btn primary ${cl}" type="submit">${i?ico(i,19):''}${t}</button>`;
const page=()=>location.hash.slice(1).split('/')[0]||'home';
function toast(t){clearTimeout(timer);$('#toast').textContent=t;$('#toast').classList.add('show');timer=setTimeout(()=>$('#toast').classList.remove('show'),3200)}
function go(path){close();if(location.hash==='#'+path)render();else location.hash=path}
const menuLinks=[['Shop','shop'],['Institutions','institutions'],['Lay-by','layby'],['Size Guide','size'],['About Us','about'],['Contact','contact']];
function header(){
  const active=page();
  $('#announcement').innerHTML=`<a href="#product/set">${ico('Truck',18)}<span>${activePromo()?`Graduation Special · Full Set <b>${money(price(product('set')))}</b> <i></i> `:''}Free delivery on full sets</span></a>`;
  $('#site-header').innerHTML=`<div class="wrap navbar">
  ${ib('Menu','menu','Open navigation',24,'mobile')}${logo()}
  <nav aria-label="Main">${menuLinks.map(([name,k])=>`<div class="navitem"><a class="${active==k||k==='shop'&&active==='product'||active==='institution'&&k==='institutions'?'active':''}" href="#${k}">${name}</a>${k==='shop'||k==='institutions'?`<button class="drop" data-do="drop:${k}" aria-label="Open ${name} menu" aria-expanded="false">${ico('ChevronDown',15)}</button>
  <div class="dropdown">${k==='shop'?'<a href="#shop">Shop all products</a>'+Object.entries(categories).map(([id,n])=>`<a href="#shop/${id}">${n}</a>`).join(''):db.unis.map(u=>`<a href="#institution/${u.id}">${emblem(u)}${Object.hasOwn(schoolLogos,u.code)?esc(u.code):'College'}</a>`).join('')+'<a href="#institutions">All institutions</a>'}</div>`:''}</div>`).join('')}</nav>
  <div class="utilities">${ib('Search','search','Search products',23)}<a aria-label="My account" class="iconbtn person" href="#account">${ico('UserRound',23)}</a><a href="#account/saved" class="iconbtn wishlist" aria-label="Saved items">${ico('Heart',22)}<span id="savedCount">${db.saved.length||''}</span></a><button class="iconbtn bag" aria-label="Shopping bag, ${count()} items" data-do="cart">${ico('ShoppingBag',23)}<span id="count">${count()}</span></button></div></div>`
}
const looks=[8,3,13,5,6,10,2,12,1,7,14,9,4,11].map(i=>'look'+i);
const altText=['','Gold academic hood over a red jumpsuit','Blue suit with a matching academic hood','Green hood over a white dress','Graduate in a black gown with a gold tassel and orange hood','Graduate holding roses','Graduate raising her scroll','Mortarboard with a copper tassel','Graduate in a peach hood holding her scroll','Full-length black gown with orange hood','Graduate holding her cap below a crimson hood','Orange hood over a lime suit','Black gown with turquoise hood','Graduate in a fuchsia hood and matching tassel','Black gown over a red dress'];
const studio={set:'look8',gown:'look12',cap:'look7',hood:'look3'};
function shopLook(index){
 const p=product(['set','gown','cap'][index]);
 if(!p?.active)return '';
 return `<button class="shoplook" ${frameState(index)} data-do="quick:${p.id}" aria-label="Quick shop ${esc(p.name)}"><span class="lookplus">${ico('Plus',20)}</span><span>${esc(p.name)}<strong>${money(price(p))} ${price(p)!==p.price?'<del>'+money(p.price)+'</del>':''}</strong></span></button>`
}
const slides=[
 ['look13','Daylight Graduation Attires','Own your','moment.','Gowns, caps and hoods for your graduation day.','Shop Collection','shop'],
 ['look4','Gown, cap, tassel & hood','The Complete','Graduation Set.','Free delivery on full sets across South Africa.','Shop Full Set','product/set'],
 ['look7','Two-month lay-by','Plan for Your','Big Day.','Reserve a complete set and pay in instalments.','Explore Lay-by','layby']
];
const motionPreference=matchMedia('(prefers-reduced-motion: reduce)');
let autoplay=!motionPreference.matches,slideTimer,watchHero,visibleHero=false;
function playbackLabel(){
 const label=autoplay?'Pause slideshow':'Play slideshow';
 return `<button class="iconbtn playback" type="button" data-do="playback" aria-label="${label}" title="${label}"><svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="${autoplay?'M6 4h4v16H6zM14 4h4v16h-4z':'M6 3v18l15-9z'}"/></svg></button>`
}
const slideDurationMs=10000;
function scheduleSlide(){
 clearTimeout(slideTimer);
 const active=$('.track [aria-pressed=true]');
 active?.getAnimations().forEach(a=>a.cancel());
 const banner=$('.campaign');
 if(!banner||!autoplay||!visibleHero||document.hidden||$('#panel').open||banner.querySelector(':focus-visible:not(.playback)'))return;
 if(active&&!motionPreference.matches)active.animate([{backgroundSize:'0% 2px'},{backgroundSize:'100% 2px'}],{duration:slideDurationMs,easing:'linear'});
 slideTimer=setTimeout(()=>showSlide('+'),slideDurationMs);
}
function showSlide(arg){
 const banner=$('.campaign');
 if(!banner)return;
 const next=arg==='+'?slide+1:arg==='-'?slide-1:Number(arg);
 slide=(next+slides.length)%slides.length;
 banner.querySelectorAll('[data-frame]').forEach(node=>{
  const inactive=Number(node.dataset.frame)!==slide;
  node.inert=inactive;
  node.setAttribute('aria-hidden',String(inactive));
 });
 banner.querySelector('.pager span').textContent=String(slide+1).padStart(2,'0');
 banner.querySelectorAll('.track button').forEach((node,i)=>node.setAttribute('aria-pressed',String(i===slide)));
 scheduleSlide();
}
function bindSlideshow(){
 clearTimeout(slideTimer);watchHero?.disconnect();visibleHero=false;
 const banner=$('.campaign');
 if(!banner)return;
 watchHero=new IntersectionObserver(([entry])=>{
  if(entry.target!==$('.campaign'))return;
  visibleHero=entry.isIntersecting;scheduleSlide()
 });
 watchHero.observe(banner);
 banner.addEventListener('focusin',scheduleSlide);
 banner.addEventListener('focusout',()=>queueMicrotask(scheduleSlide));
}
function setPlayback(enabled){
 autoplay=enabled;
 const control=$('.campaign .playback');
 if(control){
  const focused=document.activeElement===control;
  control.outerHTML=playbackLabel();
  if(focused) $('.campaign .playback').focus({preventScroll:true})
 }
 scheduleSlide()
}
motionPreference.addEventListener?.('change',e=>setPlayback(!e.matches));
document.addEventListener('visibilitychange',scheduleSlide);
$('#panel').addEventListener('close',scheduleSlide);

function frameState(i){
 return `data-frame="${i}" aria-hidden="${i!==slide}" ${i===slide?'':'inert'}`
}
function hero(){
 const pictures=slides.map(([pic],i)=>`<img class="${pic}" ${frameState(i)} fetchpriority="${i===slide?'high':'low'}" src="assets/${pic}.webp" alt="${altText[+pic.slice(4)]}">`).join('');
 const stories=slides.map(([,kicker,title,accent,line,cta,path],i)=>`<div class="story" ${frameState(i)}>
 <div class="eyebrow">${kicker}</div>
 <h1>${title}<br><em>${accent}</em></h1><p>${line}</p>
 <div class="buy">${link(cta,path)}<a href="#institutions">${ico('Landmark',19)}Find Your Institution</a></div></div>`).join('');
 const controls=`<div class="pager">${ib('ChevronLeft','slide:-','Previous slide',18)}${playbackLabel()}${ib('ChevronRight','slide:+','Next slide',18)}
 <span>0${slide+1}</span><div class="track">${slides.map((s,i)=>`<button aria-label="Show slide ${i+1}" aria-pressed="${i===slide}" data-do="slide:${i}"></button>`).join('')}</div>03</div>`;
 return `<div class="wrap spread">
 <div class="visual"><div class="sun"><span class="orbit" aria-hidden="true"></span></div>${pictures}</div>
 <div class="stories">${stories}</div>
 ${slides.map((_,i)=>shopLook(i)).join('')}${controls}</div>`
}
const accents={
 Award:'<path class="tick" d="m9.4 8 1.8 1.8 3.5-3.7" pathLength="1"/><path class="spark" d="M20 1v5m-2.5-2.5h5"/>',
 Truck:'<path class="speed" d="M-3 8h4m-6 4h5m-3 4h4" pathLength="1"/>',
 Wallet:'<g class="coin"><circle cx="12" cy="0" r="3.4" fill="#faf9f6"/><path d="M12 -1v2"/></g>',
 Headset:'<g class="voice"><path d="M10.5 12v2"/><path d="M12.5 11v4"/><path d="M14.5 12v2"/></g>'
};
function benefitIcon(name){
 return `<svg data-benefit="${name}" aria-hidden="true" width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" style="overflow:visible"><g class="symbol">${icons[name]}</g><g opacity="1" stroke-width="1.35">${accents[name]}</g></svg>`
}
let benefitWatch;
function bindBenefits(){
 benefitWatch?.disconnect();
 const strip=$('.benefits');
 if(!strip)return;
 const badges=[...strip.querySelectorAll('svg[data-benefit]')];
 function play(svg,delay=0){
  if(motionPreference.matches||!svg.animate)return;
  svg.getAnimations({subtree:true}).forEach(a=>a.cancel());
  const animate=(node,frames,ms=1100,offset=0)=>node.animate(frames,{duration:ms,easing:'ease-in-out',delay:delay+offset});
  const main=svg.querySelector('.symbol');
  switch(svg.dataset.benefit){
   case 'Award':
    animate(main,{transform:['rotate(0)','rotate(-10deg)','rotate(6deg)','rotate(0)']},570);
    animate(svg.querySelector('.tick'),{opacity:[0,1,1,1,0],strokeDashoffset:[1,1,0,0,0]},1220);
    animate(svg.querySelector('.spark'),{opacity:[0,1,0],transform:['scale(.2)','scale(1.15)','scale(.2)']},580,380);break;
   case 'Truck':
    animate(main,{transform:['translateX(0)','translateX(-2px)','translate(4px,-1px)','translateX(4px)','translateX(0)']});
    animate(svg.querySelector('.speed'),{opacity:[0,1,1,0],transform:['translateX(2px)','translateX(-1px)','translateX(-3px)']},650,200);break;
   case 'Wallet':
    animate(svg.querySelector('.coin'),{opacity:[0,1,1,0],transform:['translateY(-4px)','translateY(-3px)','translateY(0)','translateY(5px)']},740);
    animate(main,{transform:['translateY(0)','translateY(2px)','translateY(-.6px)','translateY(0)']},530,545);break;
   case 'Headset':
    svg.querySelectorAll('.voice path').forEach((bar,i)=>animate(bar,{opacity:[0,1,1,1,1,1,0],transform:['scaleY(.4)','scaleY(1.5)','scaleY(.6)','scaleY(1.8)','scaleY(.55)','scaleY(1.2)','scaleY(.4)']},1000,i*90));
    animate(main,{transform:['rotate(0)','rotate(-6deg)','rotate(0)']},650);break;
  }
 }
 badges.forEach(svg=>{
  const link=svg.closest('a');
  link.addEventListener('pointerenter',()=>play(svg));
  link.addEventListener('focus',()=>{if(link.matches(':focus-visible'))play(svg)});
 });
 benefitWatch=new IntersectionObserver(entries=>{
  for(const entry of entries)if(entry.isIntersecting)badges.forEach((svg,i)=>play(svg,i*235))
 },{threshold:.35});
 benefitWatch.observe(strip);
}
const benefits=[['Award','Premium Quality','Finely crafted academic attire','about'],['Truck','Free Delivery','On all complete sets','delivery'],['Wallet','Flexible Lay-by','Pay over 2 months','layby'],['Headset','Personal Support','Get help via WhatsApp','support']];
function shelf(id='featured'){
 const list=db.products.filter(p=>p.active&&(id==='featured'?['set','gown','cap','degree'].includes(p.id):p.cat===id));
 return list.length?cards(list):'<p>No products available in this category.</p>'
}
function home(){
 return `<section class="campaign" aria-roledescription="carousel" aria-label="Featured collections">${hero()}</section>
 <section class="wrap section categories"><div class="section-title"><h2>Shop the <em>Collection</em></h2><a class="textlink" href="#shop">View all products</a></div>
 <div class="shelfnav" aria-label="Product categories">${Object.entries({featured:'Featured',set:'Sets',gown:'Gowns',cap:'Caps',hood:'Hoods',tassel:'Tassels'}).map(([id,title])=>`<button data-do="shelf:${id}" aria-pressed="${id==='featured'}">${title}</button>`).join('')}</div>
 <div id="shelf" class="products" aria-live="polite">${shelf()}</div></section>
 <section class="benefits"><div class="wrap">${benefits.map(([ic,t,s,k])=>`<a ${k==='support'?'href="'+wa+'" target="_blank" rel="noopener"':'href="#'+k+'"'}>${benefitIcon(ic)}<div><strong>${t}</strong><span>${s}</span></div></a>`).join('')}</div></section>
 <section class="institution-band"><div class="wrap section"><div class="section-title"><div>${eyebrow('Universities & colleges')}<h2>Shop by <em>Institution</em></h2></div>${link('Find your institution','institutions','Landmark','line')}</div><div class="unis">${instTiles()}</div></div></section>
 <section class="wrap section"><div class="feature">${img('bundle','Graduation cap, hood, gown and scroll')}<div>${eyebrow(activePromo()?'Graduation special':'The full collection')}<h2>Complete <em>Graduation Set</em></h2><p>Get your gown, cap, tassel and academic hood together. Delivery is free, and you can pay over two months with lay-by.</p><div class="price">${money(price(product('set')))} ${activePromo()?'<del>'+money(product('set').price)+'</del>':''}</div><div class="actions">${link('Choose your set','product/set','ShoppingBag')}${link('How lay-by works','layby','','line')}</div></div></div></section>
 <section class="wrap section compact"><h2>How to <em>order</em></h2><div class="steps">${[['Landmark','Find your institution','Choose your university or college, qualification and faculty.'],['Ruler','Choose your attire','Select your set or separate pieces and check your size.'],['Wallet','Choose how to pay','Pay in full or select lay-by on a complete set.'],['PackageCheck','Track your order','Check your order status and payments in My Account.']].map(([i,t,s])=>`<div>${ico(i,30)}<h3>${t}</h3><p>${s}</p></div>`).join('')}</div></section>
 <section class="wrap section compact"><div class="between galleryhead"><h2>Graduation <em>Gallery</em></h2><div class="railnav">${ib('ChevronLeft','rail:prev','Previous portraits',20)}${ib('ChevronRight','rail:next','Next portraits',20)}</div></div><div class="gallery" aria-label="Graduation portraits">${looks.map((s,i)=>`<button data-do="gallery:${i}" aria-label="Enlarge graduation photo ${i+1}">${img(s,altText[+s.slice(4)])}</button>`).join('')}</div></section>
 <section class="wrap section faqs"><h2>Frequently asked <em>questions</em></h2><div>${faq()}</div></section>`
}
function faq(){return [['What comes with a complete set?','Each complete set includes a black graduation gown, a mortarboard, a tassel and the academic hood for your qualification.'],['How do I select my academic hood?','Start with your <a href="#institutions">institution</a>, then choose your qualification and faculty. The photos illustrate the style only. Confirm your faculty colours with Daylight before ordering.'],['What size should I order?','Use your height for the gown and your head circumference for the cap. Visit the <a href="#size">size guide</a> to see the sample measurements.'],['Can I pay in instalments?','Yes. Choose a complete set and select two-month lay-by at checkout. See <a href="#layby">lay-by details</a> for an example schedule.'],['How much does delivery cost?','Delivery is free for orders containing a complete set. For individual items, request a delivery quote or use the sample collection option.']].map(([q,a])=>`<details><summary>${q}${ico('Plus',19)}</summary><p>${a}</p></details>`).join('')}
function footer(){
 $('footer').innerHTML=`<div class="wrap"><div class="foot"><div>${logo()}<p>A Daylight Integrated Group (DiG) business.<br>South Africa</p></div>
 ${[['Shop',[['All products','shop'],['Complete sets','shop/set'],['Institutions','institutions'],['Lay-by','layby']]],['Customer care',[['My account','account'],['Size guide','size'],['Delivery','delivery'],['Returns & refunds','returns']]],['Daylight',[['About us','about'],['Contact us','contact'],['063 667 3363','tel:+27636673363'],['WhatsApp',wa]]]].map(([n,l])=>`<div><strong>${n}</strong>${l.map(([t,k])=>`<a href="${k.includes(':')?k:'#'+k}">${t}</a>`).join('')}</div>`).join('')}</div><div class="legal"><span>© 2026 Daylight Integrated Group</span><a href="#privacy">Privacy</a><a href="#terms">Terms</a></div></div>`
}

function intro(title,sub='',pre='',act=''){return `<div class="intro"><div>${pre?eyebrow(pre):''}<h1>${title}</h1>${sub?'<p>'+sub+'</p>':''}</div>${act}</div>`}
const crumbs=(title,mid='')=>`<div class="crumb"><a href="#home">Home</a>${ico('ChevronRight',14)}${mid}${title}</div>`;
const schoolLogos={UKZN:'UKZN.png',UNIZULU:'UNIZULU.png',DUT:'DUT.png',MUT:'MUT.png',UNISA:'UNISA.svg'};
function emblem(u){
 const file=Object.hasOwn(schoolLogos,u.code)?schoolLogos[u.code]:null;
 return file?`<img class="campusMark logo-${u.code}" src="assets/institutions/${file}" alt="${esc(u.name)} logo">`:`<span class="schoolName">${esc(u.code)}</span>`;
}
function covers(){
 return `<div class="covers">${[['set',5,'Full set'],['hood',3,'Hoods'],['cap',13,'Caps']].map(([id,num,label])=>`<a href="#shop/${id}" aria-label="Shop ${categories[id]}"><img src="assets/look${num}.webp" alt=""><span>${label}${ico('Plus',16)}</span></a>`).join('')}</div>`
}
function instTiles(){return db.unis.map(u=>`<a href="#institution/${u.id}"><div class="logoSlot">${emblem(u)}</div>${Object.hasOwn(schoolLogos,u.code)?`<strong>${esc(u.code)}</strong><span>${esc(u.name)}</span>`:'<strong>College</strong>'}</a>`).join('')}
function institutions(id){
 const u=uni(id);
 return `<div class="wrap page">${crumbs(u?esc(u.code):'Institutions',u?'<a href="#institutions">Institutions</a>'+ico('ChevronRight',14):'')}
 ${u?`<div class="insthero"><div class="crest">${emblem(u)}</div>${intro(esc(u.name),'Choose your qualification and faculty to see matching attire.',esc(u.code))}</div>
 <form id="finder" class="card actform">${select('Qualification','qual',options(quals,curQual),'Select qualification')}${select('Faculty','faculty',options(faculties,curFac),'Select faculty')}${submit('Find my attire','Search')}</form>
 ${hint('Academic hood colours vary by qualification and faculty. Photos are illustrative. <a target="_blank" rel="noopener" href="'+wa+'?text='+encodeURIComponent('Hello Daylight, please help me confirm my academic hood colour for '+u.name+'.')+'">Confirm colours with Daylight</a> before ordering.')}
 <div class="section-title top"><h2>Available attire</h2>${link('Shop '+esc(u.code),'shop','','line')}</div><div class="products">${cards(db.products.filter(p=>p.active&&eligible(p,curQual)))}</div>`:
 `${intro('Find Your Institution','Shop graduation attire for your university or college.','Institutions')}<div class="unis large">${instTiles()}</div><div class="help"><h3>Can’t find your institution?</h3><a class="btn line" href="${wa}" target="_blank" rel="noopener">${ico('MessageCircle',19)}Ask Daylight</a></div>`}</div>`
}
function cards(list){
 return list.length?list.map(p=>`<article class="productcard">
 <a href="#product/${p.id}"><div class="productphoto">${img(studio[p.cat]||p.cat,p.name)}${p.stock<1?'<b>Sold out</b>':price(p)!==p.price?'<b>Save '+money(p.price-price(p))+'</b>':''}</div>
 <h3>${esc(p.name)}</h3><div class="price">${money(price(p))} ${price(p)!==p.price?'<del>'+money(p.price)+'</del>':''}</div></a>
 <button class="quickbtn" data-do="quick:${p.id}">${ico('ShoppingBag',17)} Quick shop</button>
 ${ib('Heart','save:'+p.id,db.saved.includes(p.id)?'Remove from saved':'Save for later',20,'heart '+(db.saved.includes(p.id)?'liked':''))}</article>`).join(''):`<div class="empty wide">${ico('Search',38)}<h3>No products found</h3><p>Try a different qualification or reset the filters.</p>${button('Reset filters','clearfilters','','line')}</div>`
}
let budget='',inStock=false,filtersOpen=false;
const catalogueImages={set:[4,8],gown:[8,12],cap:[7,13],degree:[3,2],diploma:[2,1],honours:[10,3],masters:[1,10]};
function merchandise(p){
 const photos=catalogueImages[p.id]||[];
 return `<article class="piece piece-${p.id}">
 <a href="#product/${p.id}" aria-label="${esc(p.name)}, ${money(price(p))}">
 <div class="portrait">${photos.length?photos.map((n,i)=>img('look'+n,i?'':p.name,i?'alternate':'lead')).join(''):img(p.cat,p.name,'lead')}
 ${!p.stock?'<b>Sold out</b>':price(p)<p.price?'<b>Save '+money(p.price-price(p))+'</b>':''}</div>
 <div class="piececopy"><h3>${esc(p.name)}</h3><span>${money(price(p))} ${price(p)<p.price?'<del>'+money(p.price)+'</del>':''}</span></div></a>
 ${ib('Heart','save:'+p.id,db.saved.includes(p.id)?'Remove from saved':'Save for later',19,'heart '+(db.saved.includes(p.id)?'liked':''))}
 ${p.stock?`<button class="fast" data-do="quick:${p.id}" aria-label="Quick shop ${esc(p.name)}">${ico('Plus',18)}<span>Quick shop</span></button>`:''}</article>`
}
function shop(){
 const tabs={all:'All products',set:'Complete sets',gown:'Gowns',cap:'Caps',hood:'Hoods',tassel:'Tassels'};
 return `<div class="wrap boutique">
 <div class="collectionHead"><div class="editTitle">${eyebrow('Daylight graduation attires')}<h1>The Graduation <em>Edit</em></h1>
 <div class="campusPick"><span id="chosenMark">${uni(curUni)&&Object.hasOwn(schoolLogos,uni(curUni).code)?emblem(uni(curUni)):ico('Landmark',21)}</span><select id="institution" aria-label="Shop by institution"><option value="">Shop by institution</option>${instOpts(curUni)}</select></div></div>${covers()}</div>
 <div class="shopline"><div id="shopcats">${Object.entries(tabs).map(([id,t])=>`<button data-do="category:${id}" aria-pressed="${shopCat===id}">${t}</button>`).join('')}</div>
 <div class="tools"><span id="matches" role="status"></span>
 <button data-do="refine" aria-expanded="${filtersOpen}" aria-controls="refinement"><svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.7" fill="none"><path d="M2 7h4m5 0h11M2 17h11m5 0h4"/><circle cx="8.5" cy="7" r="2.5"/><circle cx="15.5" cy="17" r="2.5"/></svg>Filters<span id="filtercount"></span></button>
 <label class="ordering"><span id="orderingText"></span>${ico('ChevronDown',16)}
 <select id="sort" aria-label="Sort by"><option value="default">Featured</option><option value="asc" ${sort==='asc'?'selected':''}>Price: Low to high</option><option value="desc" ${sort==='desc'?'selected':''}>Price: High to low</option><option value="name" ${sort==='name'?'selected':''}>Product name</option></select></label></div></div>
 <div id="refinement" ${filtersOpen?'':'hidden'}><div class="fieldsearch">${ico('Search',19)}<input id="shopq" type="search" aria-label="Search collection" placeholder="Search products" value="${esc(query)}"></div>
 <select id="qual" aria-label="Qualification"><option value="">All qualifications</option>${options(quals,curQual)}</select>
 <select id="budget" aria-label="Price range"><option value="">All prices</option>${options(['Under R500','R500 to R999','R1,000 and above'],budget)}</select>
 <label class="stockcheck"><input type="checkbox" id="available" ${inStock?'checked':''}>In stock</label><button class="textlink" data-do="clearfilters">Clear all</button></div>
 <div id="results"></div>
 <div class="shophelp">${ico('GraduationCap',32)}<h2>Need help choosing?</h2><a href="#institutions" class="textlink">Find your institution</a><a href="#size" class="textlink">Size guide</a></div></div>`
}
function matches(q,cat='all',qual=''){
 const terms=q.trim().toLowerCase().split(/\s+/);
 return db.products.filter(p=>p.active&&(cat==='all'||p.cat===cat)&&eligible(p,qual)&&terms.every(w=>(p.name+' '+categories[p.cat]+' '+p.desc).toLowerCase().includes(w)))
}
function filter(){
 let arr=matches(query,shopCat,curQual).filter(p=>(!inStock||p.stock>0)&&(!budget||(budget==='Under R500'?price(p)<500:budget==='R500 to R999'?price(p)>=500&&price(p)<1000:price(p)>=1000)));
 const n=[query.trim(),curQual,budget,inStock].filter(Boolean).length;
 $('#filtercount').textContent=n?' ('+n+')':'';
 $('#orderingText').textContent=sort==='default'?'Sort by':$('#sort').selectedOptions[0].textContent;
 if(sort==='name')arr.sort((a,b)=>a.name.localeCompare(b.name));else if(sort!=='default')arr.sort((a,b)=>(price(a)-price(b))*(sort==='asc'?1:-1));
 $('#matches').textContent=arr.length+' product'+(arr.length!==1?'s':'');
 $('#results').innerHTML=arr.length?arr.map(merchandise).join(''):cards([])
}
function detail(p,quick=false){
 if(!p?.active)return empty('This item is currently unavailable.','Shop collection','shop');
 const g=['set','gown'].includes(p.cat),c=['set','cap'].includes(p.cat),h=['set','hood'].includes(p.cat),available=p.stock-totalQty(p.id),qs=quals.filter(q=>eligible(p,q));
 const form=` <form id="${quick?'quickItem':'item'}"  data-id="${p.id}" class="fields">
 ${select('Institution','uni',instOpts(curUni),'Select institution')}
 <div class="formgrid">${select('Qualification','qual',options(qs,qs.includes(curQual)?curQual:qs.length===1?qs[0]:''),qs.length===1?'':'Select qualification')}${select('Faculty','faculty',options(faculties,curFac),'Select faculty')}</div>
 ${g||c?`<div class="between"><b>Choose your size</b><button type="button" class="textlink" data-do="${quick?'inlineguide':'guide'}">${ico('Ruler',18)} Size guide</button></div><div class="formgrid">${g?select('Gown','gown',options(gownSizes),'Select size'):''}${c?select('Cap','cap',options(capSizes),'Select size'):''}</div>`:''}
 ${quick&&(g||c)?'<div hidden id="inlineguide">'+sizeTable()+'</div>':''}
 ${h?hint('Hood colour to be confirmed by faculty. <a href="'+wa+'" target="_blank" rel="noopener">Ask about colours</a>','GraduationCap'):''}
 ${available>0?`<div class="addrow">${stepper(quick?'quickqty':'qty',1,available)}${submit('Add to bag','ShoppingBag','grow')}</div>`:hint(p.stock===0?'Currently out of stock.':'All remaining stock is in your <a href="#cart">bag</a>.')}
 </form>`;
 if(quick)return `<div class="quicksummary">${img(studio[p.cat]||p.cat,p.name)}<div><h3>${esc(p.name)}</h3><div class="price">${money(price(p))} ${price(p)!==p.price?'<del>'+money(p.price)+'</del>':''}</div><a class="textlink" href="#product/${p.id}">View product details</a></div></div>${form}`;
 return `<div class="wrap page">${crumbs(esc(p.name),'<a href="#shop">Shop</a>'+ico('ChevronRight',14))}
 <div class="productview"><div class="productimages"><img id="mainpic" src="assets/${studio[p.cat]||p.cat}.webp" alt="${esc(p.name)}"><div class="thumbs">${(p.cat==='set'?['look8','bundle','set','look4','look5']:[studio[p.cat]||p.cat,p.cat]).map((pic,i)=>`<button type="button" data-do="pic:${pic}" class="${i===0?'chosen':''}" aria-label="View ${categories[pic]||altText[+pic.slice(4)]||'set details'}">${img(pic,p.name)}</button>`).join('')}</div></div>
 <div class="productinfo">${eyebrow(categories[p.cat])}<h1>${esc(p.name)}</h1>
 <div class="price">${money(price(p))} ${price(p)!==p.price?'<del>'+money(p.price)+'</del><span class="sale">Save '+money(p.price-price(p))+'</span>':''}</div>
 <p>${esc(p.desc)}</p>
 ${p.cat==='set'?'<a href="#layby" class="sethelp">'+ico('Truck',20)+' Free delivery & two-month lay-by</a>':''}
 ${form}</div></div>
 <div class="top"><h2>You may also like</h2><div class="products">${cards(db.products.filter(item=>item.id!==p.id&&item.active&&eligible(item,curQual)).slice(0,4))}</div></div></div>`
}
const stepper=(name,n,max)=>`<div class="stepper"><button type="button" aria-label="Decrease quantity" data-do="${name}:-" ${n<=1?'disabled':''}>${ico('Minus',16)}</button><span>${n}</span><button type="button" aria-label="Increase quantity" data-do="${name}:+" ${n>=max?'disabled':''}>${ico('Plus',16)}</button></div>`;
function addItem(f,data,quantity=qty){
 const p=product(f.dataset.id);
 if(!p.active||quantity+totalQty(p.id)>p.stock)return toast('There is not enough stock.');
 curUni=data.uni;curQual=data.qual;curFac=data.faculty;
 let match=db.cart.find(item=>item.id===p.id&&Object.entries(data).every(([k,v])=>item[k]===v));
 if(match)match.qty+=quantity;else db.cart.push({id:p.id,...data,qty:quantity});
 persist();qty=1;header();if(page()==='product')$('#main').innerHTML=detail(product(location.hash.split('/')[1]));openCart(true);$('.bag').classList.add('bump')
}
function empty(t,label='Shop collection',p='shop',icon='ShoppingBag'){return `<div class="empty">${ico(icon,44)}<h2>${t}</h2>${link(label,p)}</div>`}
function panel(title,html,kind='',back=''){
 const d=$('#panel');d.className=kind;
 d.innerHTML=`<div class="paneltop">${back?ib('ChevronLeft',back,'Go back'):''}<h2 id="dialogtitle">${title}</h2>${ib('X','close','Close',23)}</div><div class="panelbody">${html}</div>`;
 if(!d.open)d.showModal();scheduleSlide();d.scrollTop=0;document.body.classList.add('locked');
}
function close(){if($('#panel').open)$('#panel').close();document.body.classList.remove('locked');hideMenus()}
function hideMenus(){$$('.navitem.open').forEach(e=>{e.classList.remove('open');e.querySelector('button').setAttribute('aria-expanded','false')})}
function searchBox(){
 panel('Search',`<div class="fieldsearch">${ico('Search',20)}<input id="search" type="search" aria-label="Search" placeholder="Try gowns, hoods or UKZN…" autofocus></div><div id="searchresults"></div>`,'searchbox');
 $('#search').focus();searchResults('')
}
function searchResults(s){
 const arr=matches(s),us=db.unis.filter(u=>(u.name+' '+u.code).toLowerCase().includes(s.toLowerCase())&&s.trim());
 $('#searchresults').innerHTML=`${us.length?'<h3>Institutions</h3>'+us.map(u=>`<a href="#institution/${u.id}" class="result">${emblem(u)}${esc(u.name)}</a>`).join(''):''}
 ${arr.length?`<h3>${s?'Products':'Popular products'}</h3>`+arr.slice(0,s?8:4).map(p=>`<a href="#product/${p.id}" class="result">${img(studio[p.cat]||p.cat,p.name)}<strong>${esc(p.name)}</strong><span>${money(price(p))}</span></a>`).join(''):!us.length?'<p>No results. Try “gown” or “UNISA”.</p>':''}`
}
function sizeTable(){
 return `<p>Measure your height without shoes for the gown. For the cap, wrap a tape measure just above your eyebrows and ears.</p>${hint('These are example measurements. Confirm your fit with Daylight before ordering.','Ruler')}<div class="sizegrid">${[['Gown','Height',['Below 150','150–159','160–169','170–179','180–189','190+']],['Cap','Head',['52–54','55–56','57–58','59–61']]].map(([n,t,l])=>`<div><h3>${n}</h3><table><thead><tr><th>Size</th><th>${t} (cm)</th></tr></thead><tbody>${l.map((v,i)=>`<tr><td>${gownSizes[i+(n==='Cap'?1:0)]}</td><td>${v}</td></tr>`).join('')}</tbody></table></div>`).join('')}</div><a class="textlink" href="${wa}" target="_blank" rel="noopener">Ask Daylight for sizing help</a>`
}


let pageObserver;
function stagePage(main){
 pageObserver?.disconnect();
 if(motionPreference.matches||!window.IntersectionObserver)return;
 pageObserver=new IntersectionObserver(entries=>{
  for(const entry of entries){
   if(!entry.isIntersecting)continue;
   const node=entry.target;
   pageObserver.unobserve(node);
   if(motionPreference.matches||node.contains(document.activeElement))continue;
   const items=node.matches('.unis,.steps')?[...node.children]:[node];
   items.forEach((item,i)=>item.animate(
    [{opacity:0,transform:'translateY(21px)'},{opacity:1,transform:'translateY(0)'}],
    {duration:650,delay:i*55,easing:'cubic-bezier(.22,.74,.21,1)',fill:'backwards'}
   ));
  }
 },{threshold:.05});
 main.querySelectorAll('.section-title,.unis,.feature,.steps,.galleryhead,.gallery,.faqs,.productview,.intro,.shophelp').forEach(el=>pageObserver.observe(el));
}
function render(){
 close();window.scrollTo(0,0);
 const [path,id,extra]=location.hash.slice(1).split('/');
 const main=$('#main');
 qty=1;
 if(path==='home'||!path)slide=0;
 document.body.dataset.page=page();
 if(path!=='checkout'){payment='full';applied=''}
 if(path==='shop'&&openTab==='home'){curQual=curFac=curUni=''}
 if(path==='shop'){shopCat=Object.hasOwn(categories,id)?id:'all';if(!['shop','product'].includes(openTab)){query='';sort='default';budget='';inStock=false;filtersOpen=!!curQual}}
 if(path==='institution'&&uni(id)){if(curUni!==id){curQual='';curFac=''}curUni=id}
 header();footer();
 const routes={home,shop,product:()=>detail(product(id)),institutions:()=>institutions(),institution:()=>institutions(id),cart:()=>cartPage(),checkout:()=>checkout(),order:()=>orderPage(id,extra),account:()=>account(id)};
 const content=Object.hasOwn(routes,path)?routes[path]():path?information(path):home();
 main.innerHTML=content;openTab=page();bindSlideshow();bindBenefits();mountMotion();
 if(path==='shop')filter();
 stagePage(main);
 if(path==='checkout'&&db.cart.length)recalc();
 document.title=page()==='home'?'Daylight Graduation Attires | Graduation Gowns, Caps & Hoods South Africa':(main.querySelector('h1')?.textContent||'Shop')+' | Daylight Graduation Attires';
}
function saveItem(id,el){
 if(db.saved.includes(id)){db.saved=db.saved.filter(i=>i!==id);toast('Removed from saved items')}else{db.saved.push(id);toast('Saved to My Account')}
 persist();$('#savedCount').textContent=db.saved.length||'';
 if(page()==='account'){render();return}
 el.classList.toggle('liked',db.saved.includes(id));el.title=db.saved.includes(id)?'Remove from saved':'Save for later';el.setAttribute('aria-label',el.title);
}
function action(el){
 const [cmd,arg,val]=el.dataset.do.split(':');
 switch(cmd){
 case 'quick':panel('Quick shop',detail(product(arg),true),'drawer quick');break;
 case 'inlineguide':$('#inlineguide').hidden=!$('#inlineguide').hidden;break;
 case 'quickqty':{
 const step=el.closest('.stepper'),id=el.closest('form').dataset.id;
 step.outerHTML=stepper('quickqty',Number(step.querySelector('span').textContent)+(arg==='+'?1:-1),product(id).stock-totalQty(id));break}
 case 'shelf':$$('.shelfnav button').forEach(b=>b.setAttribute('aria-pressed',b===el));$('#shelf').innerHTML=shelf(arg);break;
 case 'menu':panel('Menu','<div class="mobilenav">'+[...menuLinks,['Saved items','account/saved'],['My Account','account'],['Shopping bag ('+count()+')','cart']].map(([t,p])=>`<a href="#${p}">${t}${ico('ChevronRight',19)}</a>`).join('')+'</div>','drawer left');break;
 case 'drop':{const n=el.closest('.navitem'),opened=n.classList.contains('open');hideMenus();if(!opened){n.classList.add('open');el.setAttribute('aria-expanded','true')}break}
 case 'slide':showSlide(arg);break;
 case 'playback':setPlayback(!autoplay);break;
 case 'close':close();break;
 case 'search':searchBox();break;
 case 'rail':{
 const rail=$('.gallery'),end=rail.scrollWidth-rail.clientWidth;
 const step=rail.children[1].offsetLeft-rail.children[0].offsetLeft;
 const delta=step*Math.max(1,Math.floor(rail.clientWidth/step));
 const left=arg==='next'?(rail.scrollLeft>=end-2?0:rail.scrollLeft+delta):(rail.scrollLeft<=2?end:rail.scrollLeft-delta);
 rail.scrollTo({left,behavior:motionPreference.matches?'instant':'smooth'});break}
 case 'gallery':panel('Graduation Gallery',img(looks[+arg],altText[+looks[+arg].slice(4)])+'<div class="between top">'+ib('ChevronLeft','gallery:'+((+arg+13)%14),'Previous photo')+'<span>'+(+arg+1)+' of 14</span>'+ib('ChevronRight','gallery:'+((+arg+1)%14),'Next photo')+'</div>','lightbox');break;
 case 'find':go('institutions');break;
 case 'refine':filtersOpen=!filtersOpen;$('#refinement').hidden=!filtersOpen;el.setAttribute('aria-expanded',filtersOpen);break;
 case 'category':go('shop'+(arg==='all'?'':'/'+arg));break;
 case 'clearfilters':budget='';inStock=false;curUni=curQual=curFac=query='';sort='default';go('shop');break;
 case 'save':saveItem(arg,el);break;
 case 'pic':$('#mainpic').src='assets/'+arg+'.webp';$$('.thumbs button').forEach(b=>b.classList.toggle('chosen',b===el));break;
 case 'guide':panel('Size guide',sizeTable());break;
 case 'qty':qty+=arg==='+'?1:-1;el.closest('.stepper').outerHTML=stepper('qty',qty,product($('#item').dataset.id).stock-totalQty($('#item').dataset.id));break;
 case 'cart':openCart();break;
 default:moreActions(cmd,arg,val,el)
 }
}
document.addEventListener('click',e=>{
 const a=e.target.closest('a'),b=e.target.closest('[data-do]');
 if(!e.target.closest('.navitem'))hideMenus();
 if(a&&a.hash&&a.getAttribute('href')?.startsWith('#')&&!a.matches('.skip')){e.preventDefault();go(a.hash.slice(1));return}
 if(e.target===$('#panel')){const r=e.target.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close();return}
 if(b&&!b.disabled){e.preventDefault();action(b)}
});
document.addEventListener('keydown',e=>{if(e.key==='Escape')hideMenus()});
$('#panel').addEventListener('close',()=>{if(!$('#panel').open)document.body.classList.remove('locked')});
document.addEventListener('input',e=>{
 let el=e.target;
 if(el.name==='code')el.setCustomValidity('');
 if(el.id==='shopq'){query=el.value;filter()}
 if(el.id==='search')searchResults(el.value);
 if(el.name==='deposit'||el.name==='paypart')recalc();
});
document.addEventListener('change',e=>{
 const t=e.target;
 if(t.id==='institution'){curUni=t.value;curFac='';$('#chosenMark').innerHTML=uni(curUni)&&Object.hasOwn(schoolLogos,uni(curUni).code)?emblem(uni(curUni)):ico('Landmark',21);filter()}
 if(t.id==='qual'){curQual=t.value;filter()}
 if(t.id==='budget'){budget=t.value;filter()}
 if(t.id==='available'){inStock=t.checked;filter()}
 if(t.id==='sort'){sort=t.value;filter()}
 if(t.name==='delivery'){delivery=t.value;recalc()}
 if(t.name==='payment'){payment=t.value;recalc()}

});
document.addEventListener('submit',e=>{
 e.preventDefault();const f=e.target,data=Object.fromEntries(new FormData(f).entries());
 if(f.id==='finder'){curQual=data.qual;curFac=data.faculty;query='';go('shop');return}
 if(f.id==='quickItem')return addItem(f,data,Number(f.querySelector('.stepper span').textContent));
 if(f.id==='item')return addItem(f,data);
 processForm(f,data)
});
window.addEventListener('hashchange',render);


function openCart(added=false){
 panel('Shopping bag ('+count()+')',(added?hint('Added to your bag.','Check'):'')+bagContents(true),'drawer')
}
function lineItem(i,n,edit=false){
 const p=product(i.id),v=i.unit??price(p);
 return `<div class="lineitem">${img(studio[p.cat]||p.cat,p.name)}<div class="grow"><div class="between"><a href="#product/${p.id}"><strong>${esc(i.name||p.name)}</strong></a><b>${money(round(i.qty*v))}</b></div>
 <p>${esc([uni(i.uni)?.code,i.qual,i.faculty,i.gown&&'Gown '+i.gown,i.cap&&'Cap '+i.cap].filter(Boolean).join(' · '))}</p>
 ${edit?`<div class="between">${stepper('bagqty:'+n,i.qty,p.stock-totalQty(i.id)+i.qty)}<button type="button" class="textlink" data-do="remove:${n}">Remove</button></div>`:'<small>Qty: '+i.qty+'</small>'}</div></div>`
}
const hasSet=()=>db.cart.some(i=>i.id==='set');
const subtotal=()=>round(db.cart.reduce((s,i)=>s+i.qty*price(product(i.id)),0));
const canPlan=()=>db.cart.length>0&&db.cart.every(i=>i.id==='set');
const unavailable=()=>db.cart.some(i=>!product(i.id).active||product(i.id).stock<totalQty(i.id));
function bagContents(drawer=false){
 if(!count())return empty('Your bag is empty');
 return `<div class="${drawer?'':'split'}"><div>${db.cart.map((i,n)=>lineItem(i,n,true)).join('')}</div>
 <div class="${drawer?'top':'card'} flow"><div class="between"><h3>Subtotal</h3><h3>${money(subtotal())}</h3></div>${unavailable()?hint('One or more items are unavailable. Remove them or reduce the quantity before checkout.'):hint(hasSet()?'Your order qualifies for free delivery.':'Choose delivery or collection at checkout.','Truck')}
 ${!unavailable()?link('Checkout','checkout','ShoppingBag'):''}${drawer?button('Continue shopping','continue','','line'):link('Continue shopping','shop','','line')}</div></div>`
}
function cartPage(){return '<div class="wrap page">'+crumbs('Shopping bag')+intro('Shopping bag')+bagContents()+'</div>'}
const provinces=['Eastern Cape','Free State','Gauteng','KwaZulu-Natal','Limpopo','Mpumalanga','Northern Cape','North West','Western Cape'];
const demoMsg='Demo only. Use sample details. Orders and payments are simulated and saved in this browser only.';
function contactInputs(v){
 return `<div class="formgrid">${field('Full name','name','text',v.name,'required minlength="2" maxlength="80"')}${field('Mobile number','phone','tel',v.phone,'required pattern="[+ 0-9]{10,18}" title="Use at least 10 digits, including area code"')}</div>${field('Email address','email','email',v.email)}`
}
function addressInputs(v){
 return `${field('Street address','street','text',v.street)}${field('City or town','city','text',v.city)}<div class="formgrid">${select('Province','province',options(provinces,v.province),'Select province')}${field('Postal code','postcode','text',v.postcode,'required inputmode="numeric" pattern="[0-9]{4}" title="Enter four digits"')}</div>`
}
function choice(name,val,selected,t,desc,disable=false){return `<label class="choice"><input type="radio" name="${name}" value="${val}" ${disable?'disabled':''} ${selected===val?'checked':''}><span>${t}<small>${desc}</small></span></label>`}
function totals(){
 const sub=subtotal(),coupon=db.coupons.find(c=>c.code===applied),discount=round(sub*(coupon?.percent||0)/100),fee=hasSet()||delivery==='collect'?0:95,total=round(sub+fee-discount),minimum=round(total*db.promo.deposit/100);
 return {sub,fee,discount,total,minimum}
}
function monthEnd(start,n=2){const d=new Date(start),day=d.getDate();d.setDate(1);d.setMonth(d.getMonth()+n+1);d.setDate(0);d.setDate(Math.min(day,d.getDate()));return d.getTime()}
function checkout(){
 if(!count())return empty('Your bag is empty');
 if(unavailable())return cartPage();
 if(!canPlan())payment='full';
 const v=db.profile;
 return `<div class="wrap page">${crumbs('Checkout','<a href="#cart">Shopping bag</a>'+ico('ChevronRight',14))}${intro('Checkout','','',link('Edit bag','cart','ShoppingBag','line'))}
 <form id="checkout" autocomplete="off" class="split">
 <div class="stack">
 <div class="card fields"><div class="between"><h3>Contact details</h3>${button('Use sample details','sample','','line small')}</div>${hint(demoMsg)}${contactInputs(v)}</div>
 <div class="card fields"><h3>Delivery</h3>${choice('delivery','courier',delivery,'Courier delivery',hasSet()?'Free with your complete set':'R95 example delivery fee')}${choice('delivery','collect',delivery,'Collection','Free · Arrange collection with Daylight')}<fieldset id="address" class="fields">${addressInputs(v)}</fieldset></div>
 <div class="card fields"><h3>Payment</h3>${choice('payment','full',payment,'Pay in full','Simulate a single payment')}${choice('payment','layby',payment,'Two-month lay-by',canPlan()?'Start with a '+db.promo.deposit+'% deposit or more (demo)':'Only available for complete sets purchased separately',!canPlan())}
 <div id="instalments" class="fields">${field('Deposit today (R)','deposit','number',totals().minimum,'step="0.01" required')}<p id="schedule"></p></div>
 ${select('Demo payment method','method',options(['PayFast','Yoco','EFT']))}</div></div>
 <aside class="card stack sticky"><h3>Order summary</h3>${db.cart.map((i,n)=>lineItem(i,n)).join('')}
 <div class="apply"><input aria-label="Discount code" placeholder="Discount code" name="code" value="${esc(applied)}">${button(applied?'Remove':'Apply','apply','','line small')}</div>
 <div id="summary"></div>${submit('Place demo order','BadgeCheck','full')}<p class="note">No payment will be taken. No order will be sent to Daylight.</p></aside></form></div>`
}
function recalc(){
 const f=$('#checkout');if(!f)return;
 const {sub,fee,discount,total,minimum}=totals(),plan=payment==='layby',dp=f.elements.deposit;
 $('#address').disabled=$('#address').hidden=delivery==='collect';
 $('#instalments').hidden=dp.disabled=!plan;
 if(dp.min!==String(minimum))dp.value=minimum;
 dp.min=minimum;dp.max=round(total-.01);
 let now=plan?Number(dp.value)||0:total;
 $('#schedule').textContent='Minimum '+money(minimum)+'. Pay the remaining '+money(Math.max(0,round(total-now)))+' by '+date(monthEnd(Date.now()))+'.';
 $('#summary').innerHTML=summary('Subtotal',money(sub))+(discount?summary('Discount','−'+money(discount)):'')+summary('Delivery',fee?money(fee):'Free')+summary('Total',money(total),true)+(plan?summary('Deposit today',money(now))+summary('Outstanding',money(Math.max(0,round(total-now)))):'')
}
function summary(t,val,strong=false){return `<div class="summaryline ${strong?'strong':''}"><span>${t}</span><b>${val}</b></div>`}
function placeOrder(data){
 const checkoutForm=$('#checkout');
 if(checkoutForm?.elements?.code?.value.trim()&&!applied){
  checkoutForm.querySelector('[data-do="apply"]').click();return
 }
 if(!db.cart.length||unavailable())return go('cart');
 const t=totals(),now=Date.now(),dp=payment==='full'?t.total:round(+data.deposit);
 if(payment==='layby'&&(!canPlan()||dp<t.minimum||dp>=t.total))return toast('Check the deposit amount.');
 const id='DL'+String(now).slice(-7);
 const items=db.cart.map(i=>({...i,name:product(i.id).name,unit:price(product(i.id))}));
 items.forEach(i=>product(i.id).stock-=i.qty);
 const {name,email,phone,street,city,province,postcode}=data;
 db.profile={...db.profile,name,email,phone,...(delivery==='courier'?{street,city,province,postcode}:{})};
 db.orders.unshift({id,time:now,items,...t,delivery,payment,profile:{...db.profile},due:monthEnd(now),payments:[{time:now,amount:dp,method:data.method}],status:0});
 db.cart=[];payment='full';applied='';log('Demo order '+id+' placed');go('order/'+id+'/thanks')
}
const paid=o=>round(o.payments.reduce((s,p)=>s+p.amount,0));
const balance=o=>round(o.total-paid(o));
const order=id=>db.orders.find(o=>o.id===id);
function paymentBox(id){
 const o=order(id);
 if(!o||balance(o)<=0)return;
 panel('Lay-by payment',`<form class="fields" id="repay" data-id="${id}"><p>Order ${id} · Balance <strong>${money(balance(o))}</strong></p>${field('Amount (R)','amount','number',balance(o),'required step="0.01" min="0.01" max="'+balance(o)+'"')}${select('Demo method','method',options(['PayFast','Yoco','EFT']))}${hint('No real payment will be made.')}${submit('Record demo payment','Wallet')}</form>`)
}
function orderList(arr){return arr.length?arr.map(o=>`<article class="card orderrow">${img(product(o.items[0].id).cat,o.items[0].name)}<div class="grow"><h3>${o.id}</h3><p>${date(o.time)} · ${o.items.reduce((s,i)=>s+i.qty,0)+' item(s)'}</p><b>${money(o.total)}</b></div><div class="flow"><span class="tag">${balance(o)?'Lay-by · '+money(balance(o))+' due':statusNames[o.status]}</span>${link('View order','order/'+o.id,'','line small')}</div></article>`).join(''):empty('No orders yet')}
function orderPage(id,mode){
 const o=order(id);if(!o)return empty('Order not found','My orders','account');
 const due=balance(o),who=o.profile;
 return `<div class="wrap page">${crumbs(id,'<a href="#account">My account</a> / ')}
 ${intro(mode==='thanks'?'Demo order confirmed':'Order '+id,id+' · '+date(o.time),'Daylight Graduation Attires',button('Print invoice','print','Printer','line'))}
 ${mode==='thanks'?hint('Your order was saved to <a href="#account">My Account</a> on this device. No real payment or order was sent.','CircleCheck'):''}
 <div class="split top"><div class="stack"><div class="card"><h3>Order progress</h3><div class="tracker">${statusNames.map((x,i)=>`<div class="${o.status>=i?'done':''}">${ico('CircleCheck',23)}<span>${o.delivery==='collect'&&i>=2?['Ready for collection','Collected'][i-2]:x}</span></div>`).join('')}</div>
 ${due?hint('Preparation starts after the full balance is paid.'):''}</div>
 <div class="card"><h3>Order items</h3>${o.items.map((i,n)=>lineItem(i,n)).join('')}${summary('Subtotal',money(o.sub))}${o.discount?summary('Discount','−'+money(o.discount)):''}${summary('Delivery',money(o.fee))}${summary('Order total',money(o.total),true)}</div>
 <div class="card flow"><h3>${o.delivery==='collect'?'Collection':'Delivery address'}</h3><p>${esc(who.name)} · ${esc(who.phone)}<br>${o.delivery==='collect'?'Arrange collection with Daylight':esc([who.street,who.city,who.province,who.postcode].join(', '))}</p></div></div>
 <aside class="stack"><div class="card flow"><h3>${o.payment==='layby'?'Two-month lay-by':'Payment details'}</h3>${summary('Paid',money(paid(o)))}${summary('Outstanding',money(due),true)}<progress value="${paid(o)}" max="${o.total}"></progress>
 ${due?`<p>Balance due by ${date(o.due)}</p>${button('Make a payment','pay:'+id,'Wallet')}`:'<div class="tag">Paid in full</div>'}
 <h3 class="top">Payment history</h3>${o.payments.map(p=>summary(date(p.time)+' · '+esc(p.method),money(p.amount))).join('')}</div>
 ${link('My orders','account','ClipboardList','line')}${link('Continue shopping','shop','','line')}</aside></div></div>`
}


function account(tab){
 const sub=tab||'orders',p=db.profile;
 const plans=db.orders.filter(o=>o.payment==='layby'),payments=db.orders.flatMap(o=>o.payments.map(i=>({...i,id:o.id}))).sort((a,b)=>b.time-a.time);
 let body=orderList(db.orders);
 if(sub==='layby')body=plans.length?plans.map(o=>`<div class="card flow"><div class="between"><a class="textlink" href="#order/${o.id}">${o.id}</a><span class="tag">${balance(o)?'Due '+date(o.due):'Paid in full'}</span></div>
 <h3>${money(balance(o))} outstanding</h3><progress value="${paid(o)}" max="${o.total}"></progress><p>${money(paid(o))} of ${money(o.total)} paid</p>${balance(o)?button('Make a payment','pay:'+o.id,'Wallet'):link('View order','order/'+o.id,'','line')}</div>`).join(''):empty('No lay-by plans','Explore lay-by','layby','Wallet');
 if(sub==='payments')body=payments.length?table(['Order','Date','Method','Amount'],payments.map(i=>['<a class="textlink" href="#order/'+i.id+'">'+i.id+'</a>',date(i.time),esc(i.method),money(i.amount)])):empty('No payments yet');
 if(sub==='saved')body=db.saved.length?'<div class="products">'+cards(db.saved.map(product).filter(p=>p.active))+'</div>':empty('No saved products','Browse collection','shop','Heart');
 if(sub==='profile')body=`<form id="profile" autocomplete="off" class="card fields"><div class="between"><h3>My details</h3>${button('Use sample details','sample','','line small')}</div>${contactInputs(p)}<h3>Saved address</h3>${addressInputs(p)}${submit('Save changes','Save')}</form>`;
 return `<div class="wrap page">${crumbs('My account')}${intro(p.name?'Hello, '+esc(p.name.split(' ')[0]):'My Account','Manage your orders, lay-by and saved items.','Customer dashboard',link('Contact support','contact','Headset','line'))}
 ${tabs('account',sub,{orders:'My orders',layby:'My lay-by',payments:'Payments',saved:'Saved items',profile:'Profile & address'})}
 ${hint(demoMsg)}<div class="stack top">${body}</div></div>`
}
function information(path){
 const value=price(product('set')),d=round(value*db.promo.deposit/100),rest=round(value-d);
 const content={
  size:['Size Guide','Use a soft tape measure to check your gown and cap sizes.',sizeTable()],
  layby:['Two-month Lay-by','Choose a complete set now and pay in instalments before delivery.',
  `<div class="feature calc">${img('bundle','Graduation set')}<div>${eyebrow('Example payment plan')}<h2>Complete <em>Graduation Set</em></h2>${summary('Order total',money(value))}${summary('Today · '+db.promo.deposit+'% deposit',money(d))}${summary('Month one',money(round(rest/2)))}${summary('Month two',money(round(rest-round(rest/2))))}${link('Choose your set','product/set','ShoppingBag')}</div></div>
   <h2>How lay-by works</h2><p>Add a complete set to your bag and select lay-by at checkout. You can pay more than the minimum deposit, make partial payments in <a href="#account/layby">My lay-by</a> and check the balance at any time.</p><p>In this example the balance is due within two months. Your set is prepared after the final payment, so allow time for delivery before your ceremony.</p>${hint('Sample terms only. The minimum deposit, cancellation rules and payment schedule need confirmation from Daylight.')}<p>Already have an order? <a href="#account/layby">View your lay-by agreements</a>.</p>`],
  about:['About Daylight','Graduation attire for universities and colleges across South Africa.',`<div class="feature">${img('family','A graduate celebrating with her family')}<div>${eyebrow('Our story')}<h2>Made for graduation day</h2><p>Daylight Graduation Attires, a division of Daylight Integrated Group (DiG), supplies gowns, caps, academic hoods and accessories to graduates across South Africa.</p><p>From choosing a gown length to checking your faculty colours, our team can help you find the right attire for your ceremony.</p>${link('Explore the collection','shop')}</div></div><h2>How we can help</h2><p>Browse by <a href="#institutions">university or college</a>, check your measurements in the <a href="#size">size guide</a> or talk to us about <a href="#layby">lay-by</a>.</p>`],
  contact:['Contact Us','Need help with sizing, hood colours or an order?',`<div class="formgrid"><a class="card flow" href="${wa}" target="_blank" rel="noopener">${ico('MessageCircle',33)}<h3>Chat on WhatsApp</h3><p>063 667 3363</p></a><a class="card flow" href="tel:+27636673363">${ico('Phone',33)}<h3>Call Daylight</h3><p>063 667 3363</p></a></div><h2>Prepare a WhatsApp enquiry</h2><form id="contact" class="fields">${select('Topic','topic',options(['Choosing graduation attire','Hood colours','Sizing','Lay-by','My order','Delivery','Other']))}<label>Your message<textarea name="message" required maxlength="700" rows="4" placeholder="How can we help?"></textarea></label><p>You can review the message in WhatsApp before sending it.</p>${submit('Open WhatsApp','MessageCircle')}</form><h2>Frequently asked <em>questions</em></h2>${faq()}`],
  delivery:['Delivery & collection','Complete graduation sets include free delivery.',`<h3>Courier delivery</h3><p>Orders containing a full set have no delivery charge. For separate items, checkout uses a sample fee of R95. Contact Daylight to confirm coverage, fees and timing for your address before you buy.</p><h3>Collection</h3><p>The collection option in the demo has no fee. Confirm available locations directly with Daylight.</p><h3>Lay-by</h3><p>In the prototype, lay-by orders move to preparation once your full balance is paid.</p>`],
  returns:['Returns & refunds','Check your order details before your ceremony.','<p>For a sizing issue or an incorrect or damaged item, contact Daylight with the order number and a description of the problem. Return windows, collection arrangements and refund timing are not yet confirmed. This demo does not process returns or issue refunds.</p>'],
  privacy:['Privacy','How this prototype handles information.','<p>Enter fictional information only. Your bag, profile, address, saved items, orders and demo payments are stored in your browser. There is no login or server account.</p><p>Use the reset button below to clear your local store data. WhatsApp and phone links open external services. A production privacy policy is still required.</p>'+button('Reset demo data','reset','','line')],
  terms:['Terms','Storefront prototype for design review.','<p>This is a demonstration, not a live shop. The checkout does not take payments, create binding orders, reserve real inventory or send personal details to Daylight. Delivery fees, sizing and lay-by conditions shown here are illustrative. Confirm these details directly with the business.</p><p><a href="#delivery">Delivery</a> · <a href="#returns">Returns</a> · <a href="#layby">Lay-by</a></p>']
 };
 if(!Object.hasOwn(content,path))return empty('Page not found','Go home','home');
 const [t,sub,html]=content[path];
 return `<div class="wrap page article">${crumbs(t)}${intro(t,sub)}${html}${path!=='contact'?'<div class="actions top">'+link('Shop collection','shop','ShoppingBag')+link('Contact Daylight','contact','Headset','line')+'</div>':''}</div>`
}
const tabs=(root,k,data)=>`<div class="tabs">${Object.entries(data).map(([id,t])=>`<a class="${id===k?'selected':''}" href="#${root}/${id}">${t}</a>`).join('')}</div>`;
const table=(heads,rows)=>`<div class="scrolltable"><table><thead><tr>${heads.map(x=>'<th>'+x+'</th>').join('')}</tr></thead><tbody>${rows.map(r=>'<tr>'+r.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')}</tbody></table></div>`;
function moreActions(cmd,arg,val,el){
 switch(cmd){
 case 'continue':close();if(['cart','checkout'].includes(page()))go('shop');break;
 case 'bagqty':case 'remove':{
  if(!db.cart[arg])return;
  const item=db.cart[arg];
  if(cmd==='remove')db.cart.splice(+arg,1);
  else if(val==='+'&&totalQty(item.id)<product(item.id).stock)item.qty++;
  else if(val==='-'&&item.qty>1)item.qty--;
  persist();header();
  if(page()==='cart'||page()==='checkout'){if(page()==='checkout')go('cart');else render()}else{openCart();if(page()==='product')$('#main').innerHTML=detail(product(location.hash.split('/')[1]))}
  break
 }
 case 'sample':{const form=el.closest('form');for(const [n,v] of Object.entries(profileSample))if(form.elements.namedItem(n))form.elements.namedItem(n).value=v;break}
 case 'apply':{
  const input=$('#checkout').elements.code;
  if(applied){applied='';input.value='';el.textContent='Apply'}
  else{
   const code=input.value.trim().toUpperCase();
   if(!db.coupons.some(c=>c.code===code)){input.setCustomValidity('That discount code is not active.');input.reportValidity();input.oninput=()=>input.setCustomValidity('');return}
   input.setCustomValidity('');applied=code;el.textContent='Remove'
  }
  input.readOnly=!!applied;recalc();break
 }
 case 'pay':paymentBox(arg);break;
 case 'print':window.print();break;
 case 'reset':panel('Reset demo store?',`<div class="fields"><p>This removes the demo orders, profile, saved items and changes you made in this browser. The original catalogue will be restored.</p>${button('Reset demo data','confirmreset','RefreshCcw')}${button('Cancel','close','','line')}</div>`);break;
 case 'confirmreset':db=base();persist();curQual=curFac=curUni=query=applied='';delivery='courier';payment='full';go('home');toast('Demo store reset');break
 }
}
function processForm(f,d){
 if(f.elements?.phone&&!/^([+]27|0)[0-9]{9}$/.test(d.phone.replace(/[ ()-]/g,''))){
  const input=f.elements.phone;input.setCustomValidity('Use a South African number, for example 082 000 0000.');input.reportValidity();input.oninput=()=>input.setCustomValidity('');return
 }
 const id=f.dataset.id;
 if(f.id==='checkout')return placeOrder(d);
 if(f.id==='repay'){
 const o=order(id),amt=round(+d.amount);
 if(!o||amt<=0||amt>balance(o))return;
 o.payments.push({time:Date.now(),amount:amt,method:d.method});log('Demo payment of '+money(amt)+' on '+id);render();toast(balance(o)?'Payment recorded':'Paid in full');return
 }
 if(f.id==='profile'){db.profile=d;persist();render();toast('Profile saved');return}
 if(f.id==='contact'){window.open(wa+'?text='+encodeURIComponent(d.topic+': '+d.message),'_blank','noopener');return}
}

function positionChat(){
 const chat=document.querySelector('.chat'), tabs=document.querySelector('.categories .shelfnav');
 const resting=tabs && innerWidth<=1100 && (innerWidth<=720 ? tabs.getBoundingClientRect().bottom>innerHeight-65 : scrollY<100);
 chat.classList.toggle('resting',!!resting)
}
window.addEventListener('scroll',positionChat,{passive:true});
window.addEventListener('resize',positionChat);
window.addEventListener('hashchange',positionChat);
render();
positionChat();
