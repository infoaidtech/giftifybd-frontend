'use strict';
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
const medusaCatalog=JSON.parse($('#medusa-catalog').textContent);
const bn=document.documentElement.lang==='bn', t=(en,b)=>bn?b:en;
const num=n=>n.toLocaleString(bn?'bn-BD':'en-US'), tk=n=>'৳'+num(n);
const root=bn?'/bn/':'/en/', key=document.body.dataset.page;
const products=JSON.parse($('#catalog').textContent).map(([id,slug,price,en,bd,desc,descBn,tags,bengali])=>({id,slug,price,name:t(en,bd),tags:tags.split(' '),terms:[en,bd,tags,bengali].join(' ').toLowerCase()}));
const product=id=>products.find(p=>p.id===id);
const escapeText=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const modal=$('dialog'),panel=$('#panel');
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem('giftify-'+k))??d}catch{return d}};
let bag=[], saved=read('saved',[]).filter(product), area=Number(read('area',0))===1?1:0,qty=1;
let later=read('later',[]).filter(x=>product(x.id));
const zones=[t('Dhaka city','ঢাকা শহর'),t('Outside Dhaka','ঢাকার বাইরে')];
const deliveryEstimate=()=>medusaCart?.shipping_methods?.length?tk(medusaCart.shipping_total):t('Calculated after address','ঠিকানা দেওয়ার পর হিসাব হবে');
// A storage event is a read, never a reason to write a stale bag back to another tab.
function refresh(persist=true){
 if(persist)try{for(const [k,v] of Object.entries({saved,area,later}))localStorage.setItem('giftify-'+k,JSON.stringify(v))}catch{}
 $('#count').textContent=num(bag.reduce((sum,x)=>sum+x.qty,0));
 $('#saved').hidden=!saved.length; $('#saved').textContent=num(saved.length);
 all('[data-fav]').forEach(e=>e.setAttribute('aria-pressed',saved.includes(e.dataset.fav)));
 all('.area').forEach(e=>e.textContent=zones[area]);
 all('.estimate').forEach(e=>e.textContent=t('Delivery calculated at checkout','চেকআউটে ডেলিভারি খরচ দেখুন'));
 if(key){showTerms();$('#qty').textContent=num(qty);all('[data-qty]').forEach(e=>e.disabled=qty+Number(e.dataset.qty)<1||qty+Number(e.dataset.qty)>10)}
 window.updateAvailability?.();
 updateDeliveryActions();
}
function updateDeliveryActions(){
 all('article[data-key]').forEach(el=>{
  if(!fresh(el.dataset.key))return;
  el.querySelector('.quick').hidden=!!area;
  el.querySelector('.switchArea').hidden=!area;
 });
}
function show(title,html,zoom=false){
 modal.className='';
 $('#title').textContent=title; panel.innerHTML=html;modal.classList.toggle('zoom',zoom);
 if(!modal.open)modal.showModal();modal.scrollTop=0;
}
function btn(action,label,cls='btn'){return '<button class="'+cls+'" data-do="'+action+'">'+label+'</button>'}
const change=t('Change','পরিবর্তন'),priceLabel=t('Price range','দামের সীমা'),any=t('Any','যেকোনো');
const occasions={birthday:t('Birthday','জন্মদিন'),anniversary:t('Anniversary','বিবাহবার্ষিকী'),wedding:t('Wedding','বিয়ে'),eid:t('Eid','ঈদ')};
const people={partner:t('Partner','সঙ্গী'),family:t('Family','পরিবার'),friend:t('Friend','বন্ধু')};
const categories=JSON.parse($('#giftify-categories').textContent);
const prices={budget:t('Under ৳1,000','৳১,০০০-এর কম'),mid:t('৳1,000 to ৳2,000','৳১,০০০ থেকে ৳২,০০০'),high:t('Above ৳2,000','৳২,০০০-এর বেশি')};
const sorts={low:t('Price, low to high','দাম কম থেকে বেশি'),high:t('Price, high to low','দাম বেশি থেকে কম')};
function select(k,label,opts,first=any){return '<label>'+label+'<select id="s-'+k+'"><option value="">'+first+'</option>'+Object.entries(opts).map(([id,s])=>'<option value="'+id+'" '+(params.get(k)===id?'selected':'')+'>'+s+'</option>').join('')+'</select></label>'}
const labels={occ:t('Occasion','উপলক্ষ'),who:t('Who is it for?','কার জন্য?'),type:t('Gift type','উপহারের ধরন'),budget:priceLabel,sort:t('Sort by','সাজান')};
const range=giftDiscovery.priceRange(products);
const priceNames={low:t('Min price','সর্বনিম্ন দাম'),high:t('Max price','সর্বোচ্চ দাম')};
const rangeFill=value=>range.max===range.min?0:100*(value-range.min)/(range.max-range.min);
function priceSlider(finder=false){
 const pair=range.read(params),disabled=range.min===range.max?'disabled':'';
 const sides=['low','high'];
 const field=k=>`<label>${priceNames[k]}<span><i aria-hidden="true">৳</i>
  <input data-amount="${k}" type="text" inputmode="numeric" autocomplete="off" maxlength="14"
   aria-label="${priceNames[k]}" value="${num(pair[k])}" ${disabled}></span></label>`;
 const slider=k=>`<input type="range" data-handle="${k}" aria-label="${priceNames[k]}"
  min="${range.min}" max="${range.max}" value="${pair[k]}" step="1" aria-valuetext="${tk(pair[k])}"
  aria-valuemin="${k==='low'?range.min:pair.low}" aria-valuemax="${k==='high'?range.max:pair.high}" ${disabled}>`;
 return `<div class="priceLimit" role="group" aria-label="${priceLabel}" data-limit="${finder?'finder':'catalogue'}">
  <div class="limitTitle"><b>${priceLabel}</b><button type="button" data-reset-price aria-label="${t('Reset price range','দামের সীমা মুছুন')}">${t('Reset','মুছুন')}</button></div>
  <div class="priceFields">${field('low')}<span aria-hidden="true">–</span>${field('high')}</div>
  <div class="rangeTrack" style="--low:${rangeFill(pair.low)}%;--high:${rangeFill(pair.high)}%">${sides.map(slider).join('')}</div>
  <div class="limitEnds" aria-hidden="true"><span>${tk(range.min)}</span><span>${tk(range.max)}</span></div>
  <small class="priceFeedback" role="status"></small>
 </div>`;
}
const handle=(box,k)=>box.querySelector('[data-handle="'+k+'"]');
function selectedPrices(box){
 return {low:handle(box,'low').valueAsNumber,high:handle(box,'high').valueAsNumber};
}
function paintPrice(box,pair){
 const track=box.querySelector('.rangeTrack');
 for(const k of ['low','high']){
  const thumb=handle(box,k),field=box.querySelector('[data-amount="'+k+'"]');
  if(thumb.valueAsNumber!==pair[k])thumb.value=pair[k];
  thumb.setAttribute('aria-valuetext',tk(pair[k]));
  thumb.setAttribute('aria-valuemin',k==='low'?range.min:pair.low);
  thumb.setAttribute('aria-valuemax',k==='low'?pair.high:range.max);
  track.style.setProperty('--'+k,rangeFill(pair[k])+'%');
  if(field!==document.activeElement)field.value=num(pair[k]);
 }
}
function priceText({low,high}){
 if(low===high)return tk(low);
 if(low===range.min)return priceNames.high+' '+tk(high);
 if(high===range.max)return priceNames.low+' '+tk(low);
 return tk(low)+' – '+tk(high);
}
function setPrices(box,pair,commit=true){
 box.querySelector('.priceFeedback').textContent='';
 paintPrice(box,pair);
 if(box.dataset.limit==='finder')return;
 const old=range.read(params),legacy=params.has('budget');
 params.delete('budget');
 range.write(params,pair);
 if(commit)return updateCollection(params);
 const chip=$('#summary [data-reset-price]');
 if(legacy||!chip||(!params.has('minPrice')&&!params.has('maxPrice'))||
    products.some(p=>range.includes(old,p.price)!==range.includes(pair,p.price))){
  applyFilters();
 }else chip.textContent=priceText(pair)+' ×';
}
document.addEventListener('input',e=>{
 const el=e.target,k=el.dataset.handle;
 if(!k)return;
 const box=el.closest('[data-limit]');
 setPrices(box,range.move(selectedPrices(box),k,el.valueAsNumber),false);
});
document.addEventListener('change',e=>{
 if(e.target.dataset.handle&&e.target.closest('[data-limit]').dataset.limit==='catalogue')updateCollection(params);
});
document.addEventListener('focusin',e=>{
 if(e.target.dataset.amount)e.target.select();
});
document.addEventListener('keydown',e=>{
 const el=e.target,k=el.dataset.amount;
 if(!k||e.isComposing)return;
 if(e.key==='Enter'){e.preventDefault();el.blur()}
 if(e.key==='Escape'){
  e.preventDefault();el.value=num(selectedPrices(el.closest('[data-limit]'))[k]);el.blur();
 }
});
document.addEventListener('focusout',e=>{
 const el=e.target,k=el.dataset.amount;
 if(!k||!el.isConnected)return;
 const box=el.closest('[data-limit]'),before=selectedPrices(box);
 const n=el.value.trim()?range.parse(el.value):k==='low'?range.min:range.max;
 const pair=n===null?before:range.move(before,k,n);
 el.value=num(pair[k]);
 if(pair[k]!==before[k])setPrices(box,pair);
 box.querySelector('.priceFeedback').textContent=n===null?t('Enter a whole amount in taka.','পূর্ণ সংখ্যায় দাম লিখুন।'):
   n!==pair[k]?priceNames[k]+t(' adjusted to ',' নির্ধারিত হয়েছে ')+tk(pair[k]):'';
});
document.addEventListener('click',e=>{
 const reset=e.target.closest('[data-reset-price]');
 if(!reset)return;
 const box=reset.closest('[data-limit]');
 if(box)return setPrices(box,{low:range.min,high:range.max});
 params.delete('minPrice');params.delete('maxPrice');updateCollection(params);
});
// The shared rail accepts touches across its entire height. A coincident pair
// separates in the direction of the first drag, including at either endpoint.
document.addEventListener('pointerdown',e=>{
 const track=e.target.closest('.rangeTrack');
 if(!track||!e.isPrimary||e.button!==0||range.max===range.min)return;
 e.preventDefault();
 const box=track.closest('[data-limit]');
 if(document.activeElement?.dataset?.amount)document.activeElement.blur();
 const rect=track.getBoundingClientRect(),start=selectedPrices(box);
 const width=rect.width-20,origin=rect.left+10;
 const left=origin+width*rangeFill(start.low)/100,right=origin+width*rangeFill(start.high)/100;
 const x=e.clientX,near=Math.min(Math.abs(x-left),Math.abs(x-right))<=12;
 let side=left===right&&near?null:x<=(left+right)/2?'low':'high';
 const offset=near?x-(side==='high'?right:left):0;
 track.setPointerCapture(e.pointerId);
 const move=ev=>{
  if(ev.pointerId!==e.pointerId)return;
  if(!side){
   if(Math.abs(ev.clientX-x)<1)return;
   side=ev.clientX>x?'high':'low';
  }
  const thumb=handle(box,side);
  if(document.activeElement!==thumb)thumb.focus({preventScroll:true});
  const value=Math.round(range.min+(ev.clientX-origin-offset)/width*(range.max-range.min));
  const next=range.move(start,side,value);
  if(next[side]!==thumb.valueAsNumber)setPrices(box,next,false);
 };
 const finish=ev=>{
  if(ev.pointerId!==e.pointerId)return;
  track.removeEventListener('pointermove',move);
  track.removeEventListener('lostpointercapture',finish);
  if(box.dataset.limit==='catalogue')updateCollection(params);
 };
 track.addEventListener('pointermove',move);
 track.addEventListener('lostpointercapture',finish);
 move(e);
});
function filters(mode){
 const finder=mode==='finder';
 const keys=finder?['who','occ','budget']:['type','occ','who','budget','sort'];
 show(finder?t('Find a gift','উপহার খুঁজুন'):t('Filter gifts','ফিল্টার'),keys.map(k=>k==='budget'?priceSlider(true):select(k,labels[k],options[k],k==='sort'?t('Featured','বাছাই করা'):any)).join('')+btn(finder?'match':'apply',t('Show gifts','উপহার দেখুন'))+btn('clear',t('See all gifts','সব উপহার দেখুন'),'text'));
}
function areas(back='close'){
 show(t('Delivery area','ডেলিভারি এলাকা'),zones.map((z,k)=>'<button '+(k?'disabled ':'')+'data-zone="'+k+'" data-back="'+back+'" class="choice"><b>'+z+(k===area?' ✓':'')+'</b><span>'+(k?t('Not available yet','এখনও চালু হয়নি'):deliveryEstimate())+'</span></button>').join('')+'<small>'+t('Delivery services and cost are checked for your address.','আপনার ঠিকানার জন্য ডেলিভারি ও খরচ যাচাই করা হয়।')+'</small>');
}
const [palette,details,collections,offers]=JSON.parse($('#extra').textContent), shop=!!$('#sidebar'), home=!!$('.hero');
const shades=Object.fromEntries(Object.entries(palette).map(([c,v])=>[c,v[Number(bn)]]));
const choices={},colours=id=>details[id][0], colour=id=>choices[id]||colours(id)[0];
const href=(id,c=colour(id))=>root+'products/'+product(id).slug+'/?color='+c;
const fresh=id=>details[id][5];
const locality=t('Fresh gifts are available only in Dhaka city.','তাজা উপহার শুধু ঢাকা শহরে পাওয়া যায়।');
const options={type:categories,budget:prices,occ:occasions,who:people,color:shades,delivery:{national:t('Ships nationwide','সারা দেশে ডেলিভারি'),dhaka:t('Dhaka city only','শুধু ঢাকা শহর')}};
labels.type=t('Category','বিভাগ');labels.color=t('Colour','রং');labels.delivery=t('Delivery','ডেলিভারি');
const collectionTitles={featured:t('Featured Gifts','বাছাই করা উপহার'),'new-arrivals':t('New Arrivals','নতুন এসেছে'),'best-sellers':t('Best Sellers','সবচেয়ে বেশি বিক্রি')};
const searchIndex=new Map(products.map(p=>[p.id,giftDiscovery.index(p,palette,details[p.id])]));
let salesRank=collections['best-sellers'];
let slide=0,params=new URLSearchParams(location.search);
function choose(id,c){
 if(!colours(id).includes(c))c=colours(id)[0];
 choices[id]=c;window.updateAvailability?.();
 
 all('[data-key="'+id+'"]').forEach(el=>{
 el.querySelectorAll('[data-col]').forEach(e=>e.setAttribute('aria-pressed',String(e.dataset.col===c)));
 if(id===key){
  $('.colourName').textContent=shades[c];const selected=medusaCatalog.find(p=>p.key===id)?.variants.find(v=>v.id===c);$('#sku').textContent=selected?.sku||'';if(selected?.calculated_price)$('.info .price').textContent=tk(selected.calculated_price.calculated_amount);
  const images=catalogImages(id,c);$('.thumbs').classList.add('managed');$('.thumbs').innerHTML=images.map((url,i)=>'<button data-slide="'+i+'" aria-label="'+t('Image ','ছবি ')+num(i+1)+'"><img src="'+escapeText(url)+'" alt=""></button>').join('')+'<small id="caption"></small>';
  gallery(0); history.replaceState(null,'',href(id,c));
 }else{
  el.querySelector('a').href=href(id);el.querySelector('img').src=catalogImage(id,c);const selected=variantFor(id,c);const price=el.querySelector('.nowPrice');if(price&&selected?.calculated_price)price.textContent=tk(selected.calculated_price.calculated_amount);
  el.querySelector('img').alt=product(id).name+' · '+shades[c];
 }
 });
}
function gallery(n){
 const images=catalogImages(key,colour(key));
 n=Math.max(0,Math.min(n,images.length-1));slide=n;
 const video=$('video'),pic=$('#heroImg');video.pause();video.hidden=true;$('.full').hidden=false;
 pic.src=images[n];pic.alt=product(key).name+' · '+shades[colour(key)];pic.classList.remove('detailShot');
 all('[data-slide]').forEach(e=>e.setAttribute('aria-pressed',String(+e.dataset.slide===n)));
 $('#caption').textContent=num(n+1)+' / '+num(images.length);
}
if(key){
 choose(key,params.get('color'));
 let start;$('.visual').ontouchstart=e=>start=e.touches[0].clientX;
 $('.visual').ontouchend=e=>{let delta=e.changedTouches[0].clientX-start;if(Math.abs(delta)>55)gallery((slide+(delta>0?catalogImages(key,colour(key)).length-1:1))%catalogImages(key,colour(key)).length)};
 $('#note').oninput=e=>{
  const s=e.target.value;$('#proof').hidden=!s.trim();$('#proof span').textContent=s;$('#chars').textContent=num(s.length)+' / '+num(160);
 };
}
function showTerms(){
 if(!key)return;
 const unavailable=area&&fresh(key);
 $('.purchase').hidden=!!unavailable;
 $('.areaAction').hidden=!unavailable;
 $('#limit').hidden=!unavailable;$('#limit').textContent=locality;
 if(unavailable)$('.estimate').textContent=t('Unavailable here. Change delivery area.','এই এলাকায় ডেলিভারি নেই। এলাকা পরিবর্তন করুন।');
}
function collectionKey(){
 const id=params.get('collection');
 return shop&&Object.hasOwn(collections,id)?id:'';
}
function normalise(){
 if(params.has('occasion')){params.set('occ',params.get('occasion'));params.delete('occasion')}
 if(params.has('max')){params.set('maxPrice',params.get('max'));params.delete('max')}
 if(collectionKey())params.set('collection',collectionKey());else params.delete('collection');
 const alias=params.get('filter');params.delete('filter');
 for(const [group,vals] of Object.entries(options))if(Object.hasOwn(vals,alias))params.set(group,alias);
 for(const [k,v] of [...params])if(!(k==='minPrice'||k==='maxPrice'||k==='collection'||(k==='sort'&&Object.hasOwn(sorts,v))||(k==='q'&&v.trim())||(Object.hasOwn(options,k)&&Object.hasOwn(options[k],v))))params.delete(k,v);
 range.normalise(params);
}
function inGroup(p,k,v){
 if(k==='color')return colours(p.id).includes(v);
 if(k==='type')return details[p.id][1]===v||(v==='flowers'&&p.tags.includes('flowers'));
 if(k==='budget')return v==='budget'?p.price<1000:v==='mid'?p.price>=1000&&p.price<=2000:p.price>2000;
 if(k==='delivery')return v==='dhaka'?fresh(p.id):!fresh(p.id);
 return p.tags.includes(v);
}
function matching(ignore){
 const query=giftDiscovery.words((params.get('q')||'').slice(0,100));
 const group=collectionKey();
 const ids=group==='best-sellers'?salesRank:collections[group];
 const candidates=ids?ids.map(product):products;
 const limits=range.read(params);
 return candidates.filter(p=>range.includes(limits,p.price)&&giftDiscovery.matches(searchIndex.get(p.id),query)&&
   Object.keys(options).every(k=>k===ignore||!params.has(k)||params.getAll(k).some(v=>inGroup(p,k,v))));
}
function facets(mobile=false){
 const fields=Object.entries(options).map(([k,opts])=>k==='budget'?(mobile?'':priceSlider()):'<details data-group="'+k+'" '+(k==='type'||params.has(k)?'open':'')+'><summary>'+labels[k]+'</summary>'+Object.entries(opts).map(([v,s])=>'<label><input type="checkbox" data-groupkey="'+k+'" value="'+v+'">'+(k==='color'?'<i style="background:'+palette[v][2]+'"></i>':'')+s+'<small></small></label>').join('')+'</details>').join('');
 return (mobile?priceSlider():'')+fields+btn('clear',t('Clear all filters','সব ফিল্টার মুছুন'),'text');
}
function activeFields(){return [...params].filter(([k])=>!['sort','minPrice','maxPrice'].includes(k))}
function applyFilters(){
 if(key||!$("#grid"))return;
 normalise();
 const result=matching(),sort=params.get('sort');
 if(sort)result.sort((a,b)=>(sort==='low'?1:-1)*(a.price-b.price));
 all('#grid article').forEach(e=>e.hidden=true);
 for(const p of (home&&!params.size?result.slice(0,4):result)){
  const card=$('#grid article[data-key="'+p.id+'"]');card.hidden=false;$('#grid').append(card);
  const c=params.getAll('color').find(c=>colours(p.id).includes(c));
  const q=params.get('q')?.toLowerCase().trim();
  choose(p.id,c||colours(p.id).find(x=>x===q||palette[x].slice(0,2).some(name=>name.toLowerCase()===q))||colour(p.id));
 }
 all('.tabs button').forEach(e=>{const on=e.dataset.tab===(params.get('occ')||'');e.classList.toggle('on',on);e.setAttribute('aria-pressed',String(on))});
 if(home){
  const selected=params.get('occ');
  $('#viewFeatured').href=root+'shop/?'+(selected?'occ='+selected:'collection=featured');
  $('#viewFeatured').setAttribute('aria-label',t('View all','সব দেখুন')+' · '+(occasions[selected]||collectionTitles.featured));
 }
 if(!shop)return;
 const group=collectionKey();
 $('.shopTitle h1').textContent=collectionTitles[group]||t('All gifts','সব উপহার');
 const rankNote=$('#rankNote');if(rankNote)rankNote.hidden=group!=='best-sellers';
 $('#sort option').textContent=group?t('Collection order','সংগ্রহের ক্রম'):t('Featured','বাছাই করা');
 $('.search input').value=params.get('q')||'';
 $('#sort').value=sort||'';
 const count=num(result.length)+t(result.length===1?' gift':' gifts','টি উপহার');
 $('#matches').textContent=count;
 all('[data-limit="catalogue"]').forEach(el=>paintPrice(el,range.read(params)));
 if($('#panel [data-do="doneFilters"]'))$('#panel [data-do="doneFilters"]').textContent=t('Show ','দেখুন ')+count;
 all('[data-groupkey]').forEach(e=>{
  const k=e.dataset.groupkey;
  e.checked=params.getAll(k).includes(e.value);
  const n=matching(k).filter(p=>inGroup(p,k,e.value)).length;
  e.parentNode.querySelector('small').textContent=num(n);
  e.disabled=!n&&!e.checked;
 });
 const fields=activeFields();
 const priceChip=params.has('minPrice')||params.has('maxPrice')?'<button class="chip" data-reset-price>'+priceText(range.read(params))+' ×</button>':'';
 $('#summary').hidden=!fields.length&&!priceChip&&result.length>0;
 $('#summary').innerHTML=priceChip+fields.map(([k,v],j)=>'<button class="chip" data-chip="'+j+'">'+escapeText(k==='q'?'“'+v+'”':k==='collection'?collectionTitles[v]:options[k][v])+' ×</button>').join('')+(fields.length||priceChip?btn('clear',t('Clear all','সব মুছুন'),'text'):'')+(!result.length?'<div class="empty"><h2>'+t('No gifts match yet','কোনো উপহার মেলেনি')+'</h2><p>'+t('Remove a filter or try another search.','ফিল্টার সরান বা অন্যভাবে খুঁজুন।')+'</p>'+btn('clear',t('Explore all gifts','সব উপহার দেখুন'))+'</div>':'');
}
function updateCollection(v,local=false){
 if(!shop&&!local){location.assign(root+'shop/'+(v.size?'?'+v:''));return}
 params=v;normalise();history.replaceState(null,'',root+(shop?'shop/':'')+(params.size?'?'+params:''));
 applyFilters();
}
if(shop){
 $('#sidebar').innerHTML=facets();$('#sort').onchange=e=>{if(e.target.value)params.set('sort',e.target.value);else params.delete('sort');updateCollection(params)};
 document.addEventListener('change',e=>{
  const k=e.target.dataset.groupkey;
  if(!k)return;
  if(e.target.checked)params.append(k,e.target.value);else params.delete(k,e.target.value);
  updateCollection(params)
 });
}
function drawer(title,html,kind=''){
 show(title,html);modal.className='drawer '+kind;
}
function mobileFilters(){
 if(!shop)return updateCollection(new URLSearchParams());
 drawer(t('Filter gifts','উপহার বাছুন'),'<div class="mobfacets">'+facets(true)+'</div><div class="bottom">'+btn('doneFilters',t('See results','ফলাফল দেখুন'))+'</div>','filterDrawer');
 applyFilters();
}
function line(x,j,mode){
 const {id,qty,note}=x,p=product(id),unit=x.price??p.price,c=colours(id).includes(x.color)?x.color:colours(id)[0];
 const old=offers[id]?.[0];
 const markdown=mode==='review'&&old>unit?'<small class="lineSaving"><del>'+tk(old*qty)+'</del> −'+num(Math.round(100*(1-unit/old)))+'%</small>':'';
 const wish=mode==='saved',edit=mode==='cart',held=mode==='later';
 const restricted=area&&fresh(id);
 const warning=fresh(id)&&(edit||wish||held)?'<small class="zoneNote">'+options.delivery.dhaka+'</small>':'';
 const move=held?(restricted?btn('heldArea',t('Change area','এলাকা বদলান'),'text'):'<button class="text" data-restore="'+j+'">'+t('Move to bag','ব্যাগে ফেরান')+'</button>'):'';
 const wishAction=restricted?btn('wishArea',t('Change area','এলাকা বদলান'),'text'):'<button class="text" data-add="'+id+'">'+t('Add to bag','ব্যাগে রাখুন')+'</button>';
 return '<div class="line"><a aria-label="'+escapeText(p.name)+'" href="'+href(id,c)+'"><img src="'+escapeText(catalogImage(id,c))+'" alt=""></a><div><b><a href="'+href(id,c)+'">'+escapeText(p.name)+'</a></b><small>'+shades[c]+(wish?'':' · '+tk(unit)+' × '+num(qty))+'</small>'+(note?'<small>“'+escapeText(note)+'”</small>':'')+warning+move+(edit?'<span class="step"><button data-edit="'+j+'" data-delta="-1" aria-label="'+t('Decrease','কমান')+'" '+(qty<=1?'disabled':'')+'>−</button><b>'+num(qty)+'</b><button data-edit="'+j+'" data-delta="1" aria-label="'+t('Increase','বাড়ান')+'" '+(qty>=10?'disabled':'')+'>+</button></span>':'')+(wish?wishAction:'')+'</div><aside>'+tk(unit*(qty||1))+markdown+(edit||wish||held?'<button data-remove="'+j+'" data-mode="'+mode+'">'+t('Remove','সরান')+'</button>':'')+'</aside></div>';
}
function wishlist(){
 drawer(t('Saved gifts','পছন্দের উপহার'),'<div>'+(saved.length?saved.map((id,j)=>line({id,color:read('fav-'+id,colour(id))},j,'saved')).join(''):'<p>'+t('Tap a heart to save a gift here.','পছন্দের উপহার রাখতে হার্ট আইকন চাপুন।')+'</p>')+'</div><div class="bottom">'+btn('browse',t('Shop all gifts','সব উপহার দেখুন'))+'</div>','savedDrawer')
}
let current=[],direct=false,method='bkash',draft={};
const methods={bkash:t('bKash','বিকাশ'),nagad:t('Nagad','নগদ'),sslcommerz:'SSLCommerz'};
const subtotal=()=>current.reduce((sum,x)=>sum+x.qty*product(x.id).price,0);
const blocked=()=>area&&current.some(x=>fresh(x.id));
function laterSection(open=false){
 if(!later.length)return '';
 return '<details class="held" '+(open||!bag.length?'open':'')+'><summary>'+t('Saved for later','পরে কেনার জন্য রাখা')+' ('+num(later.length)+')</summary>'+later.map((x,j)=>line(x,j,'later')).join('')+'</details>';
}

// Only the content region scrolls. The action buttons stay in the drawer's bottom row.
function orderDrawer(title,kind,content,primary,backAction,backText=t('Go back','ফিরে যান')){
 drawer(title,'<div class="orderScroll" tabindex="0" role="region" aria-labelledby="title">'+content+
  '</div><div class="orderActions">'+primary+btn(backAction,backText,'text')+'</div>',kind);
}
function cart(showHeld=false){
 if(cartState!=='ready')return cartStatus();
 current=bag;direct=false;
 if(!bag.length){saveBagCoupon('');agreed=false;draft={}}
 const title=t('Your bag','আপনার ব্যাগ')+' ('+num(bag.reduce((n,x)=>n+x.qty,0))+')';
 if(!bag.length)return drawer(title,'<p>'+t('Your bag is empty.','আপনার ব্যাগ খালি।')+'</p>'+laterSection(showHeld)+'<div class="bottom">'+btn('browse',t('Shop all gifts','সব উপহার দেখুন'))+'</div>');
 const items='<div>'+bag.map((x,j)=>line(x,j,'cart')).join('')+'</div>'+laterSection(showHeld);
 const prices='<div class="pricePanel">'+totals('bag')+
  (blocked()?btn('cartArea',t('Change delivery area','এলাকা পরিবর্তন করুন'),'outline'):'')+'</div>';
 const proceed=blocked()?btn('holdLocal',t('Save Dhaka-only gifts for later','শুধু ঢাকার উপহারগুলো পরে কিনব')):
  btn('checkout',t('Go to checkout','চেকআউট করুন'));
 orderDrawer(title,'bagReview',items+prices,proceed,'close',t('Continue shopping','আরও কিনুন'));
}

function paymentTip(){
 return method==='cash'?t('The recipient pays the full amount at the door.','প্রাপক ডেলিভারির সময় পুরো টাকা দেবেন।'):t('You pay in advance. The recipient pays nothing.','আপনি আগেই টাকা দেবেন। প্রাপককে কিছু দিতে হবে না।')
}
function field(k,label,attrs=''){
 return '<label>'+label+'<input name="'+k+'" required maxlength="90" value="'+escapeText(draft[k]||'')+'" '+attrs+'></label>';
}
const checkoutTitles=[t('Delivery','ডেলিভারি'),t('Payment','পেমেন্ট'),t('Review','যাচাই')];
function orderSteps(step){
 return '<ol class="orderSteps">'+checkoutTitles.map((label,i)=>{
  const text='<span aria-hidden="true">'+(i<step?'✓':num(i+1))+'</span>'+label;
  return '<li '+(i===step?'aria-current="step"':'')+'>'+(i<step?btn(i?'payment':'editAddress',text,'pastStep'):'<div>'+text+'</div>')+'</li>';
 }).join('')+'</ol>';
}
function stageView(step,body){
 const heading=step===2?t('Review your order','অর্ডার যাচাই করুন'):t('Checkout','চেকআউট');
 const primary=[t('Continue to payment','পেমেন্ট পদ্ধতি বাছুন'),t('Review order','অর্ডার যাচাই করুন'),t('Continue to payment','পেমেন্টে এগিয়ে যান')][step];
 const back=[direct?'close':'cart','editAddress','payment'][step];
 const count=current.reduce((n,x)=>n+x.qty,0);
 const summary=`<aside class="giftBill" tabindex="-1"><h3>${t('Order summary','অর্ডারের হিসাব')} <span>(${num(count)})</span></h3>
  <div class="giftLines">${current.map((x,j)=>line(x,j,'review')).join('')}</div>
  ${totals(step===2?'review':'checkout')}</aside>`;
 const layout='<div class="orderLayout"><section class="orderDetails">'+body+'</section>'+summary+'</div>';
 const content=orderSteps(step)+(step===2?layout:'<form id="address" autocomplete="off">'+layout+'</form>');
 const footer=`<button type="button" class="due" data-do="breakdown"><span>${t('View order summary','অর্ডারের হিসাব দেখুন')}</span><b id="amountDue">${tk(orderCosts().total)}</b></button>
  ${btn(back,t('Go back','ফিরে যান'),'text')}
  ${step===2?btn('finish',primary):'<button class="btn" type="submit" form="address">'+primary+'</button>'}`;
 drawer(heading,
  '<div class="orderScroll" tabindex="0" role="region" aria-labelledby="title">'+content+'</div><div class="orderActions">'+footer+'</div>','flow '+(step===2?'review':'checkout'));
 all('#address [data-do]').forEach(e=>e.type='button');
 const title=$('#title');title.tabIndex=-1;title.focus({preventScroll:true});
}
async function checkout(){
 if(cartState!=='ready')return cartStatus();
 if(!current.length)return cart();
 if(checkoutBusy)return;
 checkoutBusy=true;
 try{await api('account')}catch(e){if(e.status===401){checkoutBusy=false;return checkoutSignIn()}show(t('Checkout unavailable','চেকআউট পাওয়া যাচ্ছে না'),'<p role="alert">'+escapeText(e.message)+'</p>'+btn('checkout',t('Retry','আবার চেষ্টা করুন')));return}finally{checkoutBusy=false}
 const issue=stockIssue(current);
 if(issue)return show(t('Check stock','স্টক যাচাই করুন'),'<p>'+escapeText(issue)+'</p>'+btn(direct?'close':'cart',t('Go back','ফিরে যান')));
 if(area)return drawer(t('Delivery area','ডেলিভারি এলাকা'),'<p>'+t('Only Dhaka city delivery is configured. Change your delivery area to continue.','শুধু ঢাকা শহরে ডেলিভারি চালু আছে। এগোতে ডেলিভারি এলাকা বদলান।')+'</p>'+btn('checkoutArea',change));
 const choices=zones.map((z,n)=>`<button type="button" class="choice zoneCard" data-zone="${n}" data-back="editAddress" aria-pressed="${n===area}" ${n?'disabled':''}>
  <span><b>${z}</b><small>${n?t('Not available yet','এখনও চালু হয়নি'):t('Cost checked for your address','ঠিকানা অনুযায়ী খরচ যাচাই হবে')}</small></span><b>${n?'—':deliveryEstimate()}</b></button>`).join('');
 stageView(0,`<h3>${t('Delivery details','ডেলিভারির তথ্য')}</h3>
 <small>${t('Demo only. Use fictional details. No payment or delivery.','শুধু ডেমো। নমুনা তথ্য দিন। টাকা নেওয়া বা উপহার পাঠানো হবে না।')}</small>
 <div class="zoneGrid">${choices}</div>
 <div class="shippingFields">
 ${field('recipient',t('Recipient name','প্রাপকের নাম'),'minlength="2"')}
 ${field('email',t('Email','ইমেইল'),'type="email"')}
 ${field('postal_code',t('Postal code','পোস্ট কোড'))}
 ${field('phone',t('Mobile number','মোবাইল নম্বর'),'type="tel" placeholder="01XXXXXXXXX" inputmode="tel"')}
 ${area?field('district',t('District','জেলা')):''}
 ${field('locality',t('Area, thana or upazila','এলাকা, থানা বা উপজেলা'))}
 ${field('street',t('House, road or village','বাড়ি, রাস্তা বা গ্রাম'),'minlength="3"')}
 </div>
 <label class="choice surprise"><span><b>${t('Send as a surprise','সারপ্রাইজ উপহার')}</b><small>${t('I’ll pay so the recipient won’t have to.','আমি পরিশোধ করব, প্রাপককে টাকা দিতে হবে না।')}</small></span>
 <input type="checkbox" name="surprise" ${draft.surprise?'checked':''}></label>`);
 const form=$('#address');
 form.oninput=e=>{
  const el=e.target;
  if(!el.name||el.type==='checkbox')return;
  let error=el.value.trim()?'':t('Enter a value','তথ্য দিন');
  if(el.name==='phone'&&!/^(?:[+]88|88)?01[3-9][0-9]{8}$/.test(el.value.replace(/[০-৯]/g,n=>n.charCodeAt(0)-2534).replace(/[\s-]/g,'')))error=t('Enter a Bangladesh mobile number, 01 followed by 9 digits.','সঠিক ১১ সংখ্যার মোবাইল নম্বর দিন।');
  el.setCustomValidity(error);
 };
 form.onsubmit=async e=>{
  e.preventDefault();
  for(const el of all('.shippingFields input'))el.dispatchEvent(new Event('input',{bubbles:true}));
  if(!form.reportValidity()||($('#coupon')?.value.trim()&&!await setCoupon()))return;
  capture();await prepareDelivery();
 };
}
function capture(){
 const form=$('#address');
 if(form?.elements.namedItem('recipient'))draft=Object.fromEntries(new FormData(form));
}
function destination(){
 return `<div class="destination"><div class="row"><b>${t('Deliver to','প্রাপকের ঠিকানা')}</b>${btn('editAddress',t('Edit delivery','ঠিকানা বদলান'),'text')}</div>
 <div>${escapeText(draft.recipient)} · ${escapeText(draft.phone)}</div>
 <div>${[draft.street,draft.locality,area?draft.district:zones[0]].map(escapeText).join(', ')}</div>
 <small>${escapeText(medusaCart?.shipping_methods?.[0]?.name||t('Delivery confirmed at checkout','চেকআউটে ডেলিভারি নিশ্চিত হবে'))}${draft.surprise?t(' · Surprise gift',' · সারপ্রাইজ উপহার'):''}</small></div>`;
}
function payment(){
 if(!draft.phone||blocked()||!current.length)return checkout();
 if(draft.surprise&&method==='cash')method='bkash';
 const icons={sslcommerz:'M2 5h20v14H2z M2 9h20 M5 15h4',cash:'M2 5h20v14H2z M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0 M5 9v1m14 4v1',bkash:'M7 2h10v20H7z M11 18h2',nagad:'M3 6h18v14H3z M3 6l14-4v4 M21 11h-6v4h6'};
 const choices=Object.entries(methods).map(([k,v])=>`<label class="choice paymentOption">
  <svg class="ico" aria-hidden="true" viewBox="0 0 24 24"><path d="${icons[k]}"/></svg>
  <b>${v}</b><input type="radio" name="method" value="${k}" ${k===method?'checked':''} ${draft.surprise&&k==='cash'?'disabled':''}></label>`).join('');
 stageView(1,`<h3>${t('Payment method','পেমেন্ট পদ্ধতি')}</h3>
 <small>${draft.surprise?t('Choose a prepaid option for a surprise gift.','সারপ্রাইজ উপহারের জন্য অগ্রিম পেমেন্ট বাছুন।'):t('Choose how to pay. This is a demo.','পেমেন্ট পদ্ধতি বেছে নিন। এটি একটি ডেমো।')}</small>
 <div class="payChoices">${choices}</div><small id="tip" aria-live="polite">${paymentTip()}</small>
 ${destination()}${termsPanel()}`);
 $('#address').oninput=e=>{if(e.target.name==='method'){method=e.target.value;$('#tip').textContent=paymentTip()}};
 $('#address').onsubmit=e=>{e.preventDefault();if(readyForOrder())confirmScreen()};
}
function confirmScreen(){
 if(blocked()||!draft.phone||!agreed)return payment();
 if(!medusaCart?.shipping_methods?.length)return checkout();
 reviewedCart=cartFingerprint();
 stageView(2,`<h3>${t('Final review','শেষবার যাচাই করুন')}</h3>
 ${destination()}<div class="destination"><div class="row"><b>${t('Payment method','পেমেন্ট পদ্ধতি')}</b>${btn('payment',t('Edit payment','পেমেন্ট বদলান'),'text')}</div>
 <div>${methods[method]}</div><small>${paymentTip()}</small></div>
 <small class="notice">${t('Payments are not live. This preview cannot place a paid order.','পেমেন্ট এখনও চালু হয়নি। এই প্রিভিউতে অর্থ পরিশোধ করা যাবে না।')}</small>`);
}
function action(a){
 if(window.savingTest)return;
 if(a==='doneFilters'||a==='close')return modal.close();
 if(a==='orders')return orders();
 if(a==='retryCart')return loadCart().then(ok=>{if(!ok)return cartStatus();if($('#giftify-design').dataset.action==='checkout')return checkout();cart()});
 if(a==='cart'){capture();return cart()}
 if(a==='heldArea')return areas('returnHeld');
 if(a==='wishArea')return areas('saved');
 if(a==='holdLocal')return holdLocal();
 if(a==='skipCode'){
  setCoupon(true);
  return $('#address').requestSubmit();
 }
 if(a==='applyCode'||a==='removeCode')return setCoupon(a==='removeCode');
 if(a==='checkout')return checkout();
 if(a==='editAddress')return checkout();
 if(a==='payment')return payment();
 if(a==='breakdown'){
  const bill=$('.giftBill');
  bill.focus({preventScroll:true});
  bill.scrollIntoView({block:'start',behavior:'instant'});return;
 }
 if(a==='finish')return finish();
 if(a==='checkoutArea'){capture();return areas('editAddress')}
 if(a==='filters')return mobileFilters();
 if(a==='clear'||a==='browse'){if(modal.open)modal.close();return updateCollection(new URLSearchParams())}
 if(a==='zoom'){
  show(product(key).name,'<button type="button" class="zoomPhoto" aria-pressed="false" aria-label="'+t('Magnify image','ছবি আরও বড় করুন')+'"><img src="'+$('#heroImg').src+'" alt="'+escapeText(product(key).name)+'"></button>',true);
  $('.zoomPhoto').onclick=e=>{const on=e.currentTarget.classList.toggle('magnify');e.currentTarget.setAttribute('aria-pressed',String(on));e.currentTarget.setAttribute('aria-label',on?t('Reduce image','ছবি ছোট করুন'):t('Magnify image','ছবি আরও বড় করুন'))};return
 }
 if(a==='shop')return show(t('Shop gifts','উপহার কিনুন'),'<a class="choice" href="'+root+'orders/">'+t('My orders','আমার অর্ডার')+'</a>'+btn('browse',t('All gifts','সব উপহার'),'choice')+btn('who',t('Shop by recipient','কার জন্য কিনছেন'),'choice')+Object.entries({...options.type,budget:prices.budget}).map(([k,v])=>'<a class="choice" href="'+root+'shop/?filter='+k+'">'+v+'</a>').join('')+btn('browse',t('More filters','আরও ফিল্টার'),'text'));
 if(a==='location'||a==='cartArea')return areas(a==='location'?'close':'cart');
 if(a==='saved')return wishlist();
 if(a==='occ'||a==='who')return show(labels[a],Object.entries(options[a]).map(([k,s])=>'<button class="choice" data-tab="'+k+'">'+s+'</button>').join(''));
 if(a==='finder')return filters(a);
 if(a==='match'){
  const v=new URLSearchParams();
  if(modal.open)modal.close();
  all('#panel select').forEach(s=>{if(s.value)v.set(s.id.slice(2),s.value)});
  range.write(v,selectedPrices($('#panel [data-limit="finder"]')));
  return updateCollection(v)
 }
 if(a==='shipping')return show(t('Delivery & returns','ডেলিভারি ও ফেরত'),'<p>'+zones[0]+' · '+deliveryEstimate()+'<br>'+zones[1]+' · '+t('Not available yet','এখনও চালু হয়নি')+'</p><p>'+t('Available delivery and the final charge are confirmed for your address at checkout.','চেকআউটে আপনার ঠিকানা অনুযায়ী ডেলিভারি ও চূড়ান্ত খরচ নিশ্চিত হবে।')+'</p>'+btn('location',change));
}
document.addEventListener('click',e=>{
 const button=e.target.closest('button');if(!button||window.savingTest)return;
 const d=button.dataset;
 if(d.do)action(d.do);
 if(d.fav){
  if(saved.includes(d.fav))saved=saved.filter(x=>x!==d.fav);
  else{saved.push(d.fav);try{localStorage.setItem('giftify-fav-'+d.fav,JSON.stringify(colour(d.fav)))}catch{}}
  refresh()
 }
 if(d.col){
  const id=button.closest('[data-key]').dataset.key;
  choose(id,d.col);
  if(saved.includes(id))try{localStorage.setItem('giftify-fav-'+id,JSON.stringify(d.col))}catch{}
 }
 if(d.slide!==undefined)gallery(Number(d.slide));
 if(d.tab!==undefined){
  const v=new URLSearchParams();if(d.tab)v.set(Object.hasOwn(people,d.tab)?'who':'occ',d.tab);
  const local=home&&!modal.open;
  if(modal.open)modal.close();updateCollection(v,local)
 }
 if(d.chip!==undefined){const [k,value]=activeFields()[+d.chip];params.delete(k,value);updateCollection(params)}
 if(d.qty){qty=Math.max(1,Math.min(10,qty+Number(d.qty)));refresh()}
 if(d.add||d.buy)add(d.add||d.buy,!!d.buy);
 if(d.zone!==undefined){
  if(button.classList.contains('zoneCard')){
   if(area===Number(d.zone))return;
   capture();
   const pending=$('#coupon')?.value;
   area=Number(d.zone);refresh();checkout();
   if(pending&&$('#coupon'))$('#coupon').value=pending;
   $('.zoneCard[aria-pressed=true]')?.focus();return;
  }
  area=Number(d.zone);refresh();
  if(d.back==='returnHeld')cart(true);else action(d.back)
 }
 if(d.restore!==undefined)return restoreItem(Number(d.restore));
 if(d.edit!==undefined)return changeQuantity(Number(d.edit),Number(d.delta));
 if(d.remove!==undefined){
  if(d.mode==='cart')return changeQuantity(Number(d.remove),0,true);
  const items=d.mode==='saved'?saved:d.mode==='later'?later:bag;
  items.splice(Number(d.remove),1);
  refresh();d.mode==='saved'?wishlist():cart();
  if(d.mode==='later'&&$('.held'))$('.held').open=true;
  const remaining=all('[data-remove][data-mode="'+d.mode+'"]');
  (remaining[Math.min(Number(d.remove),remaining.length-1)]||$('#coupon')||$('#panel button'))?.focus()
 }
});
modal.addEventListener('click',e=>{if(!window.savingTest&&e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()}});
modal.addEventListener('close',()=>{draft={};current=[];agreed=false;directCoupon='';method='bkash'});
modal.addEventListener('cancel',e=>{if(window.savingTest)e.preventDefault()});
$('.lang').addEventListener('click',e=>{e.currentTarget.href=location.pathname.replace(/^\/(en|bn)/,bn?'/en':'/bn')+location.search+location.hash});
async function sync(){
 const before=area;
 later=read('later',later).filter(x=>product(x.id));
 const beforeCart=JSON.stringify(bag);
 if(!await loadCart()){if(modal.open&&(modal.classList.contains('flow')||modal.classList.contains('bagReview'))){capture();cartStatus()}return}
 saved=read('saved',saved).filter(product);
 area=Number(read('area',area))===1?1:0;
 loadBagCoupon();refresh(false);
 if(!modal.open||window.savingTest)return;
 if(modal.classList.contains('bagReview'))return cart();
 if(!modal.classList.contains('flow'))return;
 // Never confirm at an old price if another tab edits the bag or delivery area.
 const changed=!direct&&beforeCart!==JSON.stringify(bag);
 if(changed||before!==area){
  capture();agreed=false;
  if(changed)return cart();
  checkout();
 }
}
window.addEventListener('pageshow',sync);window.addEventListener('storage',e=>{if(!e.key||['giftify-area','giftify-bag','giftify-saved','giftify-later'].includes(e.key))sync()});
