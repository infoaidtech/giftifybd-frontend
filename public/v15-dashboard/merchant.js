// Catalogue editor for the private GiftifyBD store.
export function merchant({t,bn,esc,icon,num,root,toast,done}){
 const $=s=>document.querySelector(s),d=$('dialog');
 const local=r=>bn&&r.bn?r.bn:r.en;
 const uid=prefix=>prefix+crypto.randomUUID().slice(0,8);
 const published=t('Published','প্রকাশিত'),draft=t('Draft','খসড়া');
 const edit=t('Edit','সম্পাদনা'),cancel=t('Cancel','বাতিল'),save=t('Save changes','পরিবর্তন সংরক্ষণ');
 const tabs=[t('Details','বিবরণ'),t('Variants & stock','ভ্যারিয়েন্ট ও মজুত'),t('Media','ছবি ও ভিডিও'),t('Organize','বিন্যাস'),t('Gift details','উপহার'),t('SEO & share','এসইও ও শেয়ার')];
 const addCategory=t('Add category','বিভাগ যোগ করুন'),addProduct=t('Add product','পণ্য যোগ করুন');
 const close=`<button type="button" class="ib" data-act="exit" aria-label="${cancel}">${icon('close')}</button>`;
 const uploads=new Set();
 let state,record,active=0,dirty=false,busy=false,kind;
 const blankVariant=(i=0)=>({key:uid('v'),en:i?'':'Standard',bn:'',hex:'#b51e54',sku:'GB-'+uid('v').toUpperCase(),price:0,stock:0,image:''});
 const blank=()=>({id:uid('gift-'),slug:'',en:'',bn:'',desc:'',descBn:'',local:false,status:'draft',category:state.data.categories[0]?.id||'',variants:[blankVariant()],images:[],video:''});
 const action=(a,label,cls='btn',i='')=>`<button type="button" class="${cls}" data-act="${a}" data-i="${i}">${label}</button>`;
 const opt=(value,text,selected)=>`<option value="${esc(value)}" ${value===selected?'selected':''}>${esc(text)}</option>`;
 const input=(name,label,v,max=100,req=false,type='text')=>`<label class="field"><span>${label}${req?' *':''}</span>${type==='area'?`<textarea name="${name}" maxlength="${max}" rows="3">${esc(v)}</textarea>`:`<input type="${type}" name="${name}" value="${esc(v)}" maxlength="${max}" ${type==='number'?`min="${name.endsWith('price')?1:0}" max="${name.endsWith('price')?99999999:9999999}" step="1" inputmode="numeric"`:''} ${req?'required':''}>`}</label>`;
 const loc=(p)=>(p.handle||p.slug)?root+'products/'+(p.handle||p.slug)+'/':root+'gift.html?id='+p.id;
 function prepare(result){
  state=result;
  const {products,categories}=state.data;
  const items=products.map(p=>({...p,name:local(p),img:p.images[0],category:local(categories.find(c=>c.id===p.category)),colors:p.variants.map(v=>v.key),price:Math.min(...p.variants.map(v=>v.price))}));
  const inventory=products.flatMap(p=>p.variants.map(v=>({id:p.id+'.'+v.key,name:local(p),sku:v.sku,product:p.id,color:local(v),held:v.held||0,branch:v.branch||0,available:v.stock,price:v.price})));
  return {items,inventory};
 }
 function path(c){
  const names=[];
  while(c){names.unshift(local(c));c=state.data.categories.find(x=>x.id===c.parent)}
  return names.join(' › ');
 }
 function categories(){
  if(!state)return '';
  const list=state.data.categories.map(c=>{
   const matches=state.data.products.filter(p=>p.category===c.id||p.categories?.includes(c.id));
   const image=matches.find(p=>p.images[0])?.images[0];
   return `<div class="categoryRow">${image?`<img class="photo" src="${esc(image)}" alt="">`:`<span class="blankImg">${icon('categories')}</span>`}<div class="grow"><strong>${esc(path(c))}</strong><small>${esc(bn?c.en:c.bn)}</small></div><span>${num(matches.length)} ${t('products','পণ্য')}</span><button class="btn" data-category="${c.id}">${edit}</button></div>`;
  }).join('');
  return `<div class="heading"><h1>${t('Categories','বিভাগ')}</h1><button class="btn primary" data-category="">＋ ${addCategory}</button></div>
  <section class="card"><div class="bar"><h2>${t('Product categories','পণ্যের বিভাগ')} · ${num(state.data.categories.length)}</h2><a class="link" href="#products">${t('Products','পণ্য')} ${icon('right')}</a></div>${list}</section>`;
 }
 function header(title){
  return `<div class="bar"><div><small>GiftifyBD / ${kind==='category'?t('Categories','বিভাগ'):t('Products','পণ্য')}</small><h2 id="sheetTitle">${title}</h2></div>${close}</div>`;
 }
 const categoryFields=(c,prefix='')=>`<div class="fields">${input(prefix+'en',t('Category name','বিভাগের নাম'),c.en,64,true)}${input(prefix+'bn',t('Bangla name','বাংলা নাম'),c.bn,64)}</div>`;
 function showCategory(id){
  record=structuredClone(state.data.categories.find(c=>c.id===id)||{id:uid('cat-'),en:'',bn:''});
  const used=state.data.products.some(p=>p.category===id||p.categories?.includes(id))||state.data.categories.some(c=>c.parent===id);
  dirty=false;kind='category';
  d.className='editor categoryEdit';
  d.innerHTML=header(id?t('Edit category','বিভাগ সম্পাদনা'):addCategory)+`<div class="edBody">${categoryFields(record)}
  <label class="field"><span>${t('Parent category','মূল বিভাগ')}</span><select name="parent">${opt('',t('Top level','প্রধান বিভাগ'),record.parent)}${state.data.categories.filter(c=>c.id!==id).map(c=>opt(c.id,path(c),record.parent)).join('')}</select></label>
  <p>${used?t('Renaming updates all linked products. Move products to another category before deleting.','নাম বদলালে সংশ্লিষ্ট পণ্যগুলোও আপডেট হবে। মুছতে আগে পণ্য অন্য বিভাগে সরান।'):t('Categories appear in your shop filters.','বিভাগ স্টোরের ফিল্টারে দেখা যাবে।')}</p></div>
  <div class="edFoot"><div role="alert"></div>${id&&!used&&state.data.categories.length>1?action('removeCategory',t('Delete','মুছুন'),'danger'):''}<span></span>${action('exit',cancel)}${action('commitCategory',id?save:addCategory,'btn primary')}</div>`;
  if(!d.open)d.showModal();d.querySelector('input').focus();
 }
 function details(){
  const p=record;
  return `<h3>${t('Product information','পণ্যের তথ্য')}</h3>
   <div class="fields">${input('en',t('Product title','পণ্যের নাম'),p.en,100,true)}${input('bn',t('Bangla title','বাংলা নাম'),p.bn)}</div>
   ${input('desc',t('Description','বিবরণ'),p.desc,1600,false,'area')}
   ${input('descBn',t('Bangla description','বাংলা বিবরণ'),p.descBn,1600,false,'area')}
   `;
 }
 function organize(){
  const p=record;
  return `<h3>${t('Organization','বিন্যাস')}</h3>
   <div class="fields"><label class="field"><span>${t('Category','বিভাগ')} *</span><select name="category">${state.data.categories.map(c=>opt(c.id,path(c),p.category)).join('')}${opt('new','＋ '+addCategory,p.category)}</select></label>
   <label class="field"><span>${t('Delivery area','ডেলিভারি এলাকা')}</span><select name="local">${opt('0',t('Nationwide','সারা দেশ'),String(+p.local))}${opt('1',t('Dhaka city only','শুধু ঢাকা শহর'),String(+p.local))}</select></label></div>
   <div id="catFields" ${p.category!=='new'?'hidden':''}>${categoryFields(p.newCat,'newCat.')}</div><hr><h3>${t('Additional categories','অন্যান্য বিভাগ')}</h3><div class="fields">${state.data.categories.map(c=>`<label class="extra"><input type="checkbox" data-extra="${c.id}" ${p.categories?.includes(c.id)?'checked':''}> ${esc(path(c))}</label>`).join('')}</div>`;
 }
 function variants(){
  const p=record;
  return `<div class="vHead"><h3>${t('Product options','পণ্যের বিকল্প')}</h3>${p.axes.length<3?action('axis',t('＋ Add option','＋ বিকল্প যোগ করুন')):''}</div>
  ${p.axes.map((a,i)=>`<div class="optionLine">${input('axes.'+i+'.name',t('Option','বিকল্প'),a.name,32)}${input('axes.'+i+'.values',t('Values separated by commas','কমা দিয়ে মান লিখুন'),a.values,300)}${action('dropAxis','×','btn',i)}</div>`).join('')}
  ${p.axes.length?action('generate',t('Generate combinations','ভ্যারিয়েন্ট তৈরি করুন')):''}<hr>
  <div class="vHead"><h3>${tabs[1]} · ${num(p.variants.length)}</h3>${action('variant','＋ '+t('Add variant','ভ্যারিয়েন্ট যোগ করুন'))}</div>
  <p>${t('Set a price before publishing. Enter physical counts by location. Reservations reduce the available quantity.','প্রকাশের আগে দাম দিন। প্রতি স্থানের মোট মজুত লিখুন। সংরক্ষিত পণ্য বিক্রয়যোগ্য সংখ্যা থেকে বাদ যাবে।')}</p>
  <div id="variantsList">${p.variants.map((v,i)=>{
   const k='variants.'+i+'.';
   const branchAvailable=state.locations?.length>1;
   return `<section class="variantBox">
   <div class="vHead"><strong>${t('Variant','ভ্যারিয়েন্ট')} ${num(i+1)}</strong>${p.variants.length>1&&!v.held?action('removeVariant',t('Remove','সরান'),'danger',i):''}</div>
   <div class="fields names">${input(k+'en',t('Option name','বিকল্পের নাম'),v.en,60,true)}${input(k+'bn',t('Bangla name','বাংলা নাম'),v.bn,60)}${input(k+'hex',t('Colour','রং'),v.hex,7,false,'color')}</div>
   <div class="fields numbers">${input(k+'sku','SKU',v.sku,64,true)}${input(k+'price',t('Price (৳)','দাম (৳)'),v.price||'',8,true,'number')}</div>
   <div class="fields">${input(k+'primary',esc(state.locations?.find(l=>l.name.toLowerCase().includes('giftify'))?.name||state.locations?.[0]?.name||t('Primary location','প্রধান স্থান')),v.primary??v.stock,7,true,'number')}${input(k+'branch',esc(state.locations?.filter(l=>l.id!==(state.locations.find(l=>l.name.toLowerCase().includes('giftify'))||state.locations[0])?.id)[0]?.name||t('Additional location','অতিরিক্ত স্থান')),v.branch||0,7,true,'number').replace('<input ',branchAvailable?'<input ':'<input disabled data-unavailable-location ')}</div>
   <div class="stockInfo">${t('Reserved','সংরক্ষিত')} <b>${num(v.held||0)}</b> · ${t('Available','বিক্রয়যোগ্য')} <b data-free>${num(v.stock)}</b></div>
   ${p.images.length?`<div class="pictureChoice"><img class="photo" src="${v.image||p.images[0]}" alt=""><label class="field"><span>${t('Variant image','ভ্যারিয়েন্টের ছবি')}</span><select name="${k}image">${opt('',t('Cover image','প্রধান ছবি'),v.image)}${p.images.map((url,i)=>opt(url,t('Image ','ছবি ')+num(i+1),v.image)).join('')}</select></label></div>`:''}
   </section>`;
  }).join('')}</div>`;
 }
 function media(){
  const p=record;
  return `<h3>${t('Product images','পণ্যের ছবি')} · ${num(p.images.length)}/${num(10)}</h3>
   <label class="upload">${icon('upload')}<b>${t('Upload images','ছবি আপলোড করুন')}</b><small>JPG, PNG, WebP · ${t('5 MB each','প্রতিটি ৫ এমবি')}</small><input type="file" multiple accept="image/jpeg,image/png,image/webp" data-file="images"></label>
   <div class="mediaList">${p.images.map((url,i)=>`<div class="mediaBox"><img src="${url}" alt="${num(i+1)}"><div>${i?action('cover',t('Set cover','প্রধান করুন'),'link',i):`<b>${t('Cover','প্রধান ছবি')}</b>`}${action('removePhoto','×','remove',i)}</div></div>`).join('')}</div>
   <hr><div class="vHead"><h3>${t('Product video','পণ্যের ভিডিও')}</h3>${p.video?action('removeVideo',t('Remove video','ভিডিও সরান'),'danger'):''}</div>
   ${p.video?`<video controls playsinline preload="metadata" src="${p.video}"></video>`:''}
   <label class="upload">${icon('upload')}<b>${p.video?t('Replace video','ভিডিও বদলান'):t('Upload video','ভিডিও আপলোড করুন')}</b><small>MP4, WebM · 25 MB</small><input type="file" accept="video/mp4,video/webm" data-file="video" disabled><small>Video uploads are unavailable with the private image bucket.</small></label>`;
 }
 let seoLocale='';
 const cleanHandle=s=>s.toLowerCase().trim().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
 const slug=p=>p.handle||p.slug||cleanHandle(p.en)||p.id;
 const formPair=(k,en,bd,long=false)=>`<div class="fields">${['','Bn'].map(lang=>input('seo.'+k+lang,t(en,bd)+' · '+(lang?'বাংলা':'EN'),record.seo[k+lang],long?1000:220,false,long?'area':'text')).join('')}</div>`;
 function giftFields(){
  const tags=record.seo.gifts?.split(',')||[];
  return `<h3>${t('Occasions & recipients','উপলক্ষ ও প্রাপক')}</h3><div class="giftTags">${[['birthday','Birthday','জন্মদিন'],['anniversary','Anniversary','বিবাহবার্ষিকী'],['wedding','Wedding','বিয়ে'],['eid','Eid','ঈদ'],['for-husband','Husband','স্বামী'],['for-wife','Wife','স্ত্রী'],['for-friends','Friends','বন্ধু'],['personalized','Personalized','ব্যক্তিগতকরণ']].map(([id,en,bd])=>`<label><input type="checkbox" data-gift="${id}" ${tags.includes(id)?'checked':''}> ${t(en,bd)}</label>`).join('')}</div>
  <hr><h3>${t('Specifications','পণ্যের বিবরণ')}</h3><div class="fields">${[['brand','Brand','ব্র্যান্ড'],['origin','Country of origin','উৎপত্তির দেশ'],['weight','Weight with unit','এককসহ ওজন'],['dimensions','Dimensions with unit','এককসহ মাত্রা']].map(([k,en,bd])=>input('seo.'+k,t(en,bd),record.seo[k])).join('')}</div>
  ${formPair('material','Material','উপাদান')}${formPair('contents','What is included','প্যাকেটে যা আছে')}${formPair('care','Care instructions','যত্নের নির্দেশনা')}${formPair('personalization','Wrapping & personalization','মোড়ক ও ব্যক্তিগতকরণ')}${formPair('preparation','Preparation time','প্রস্তুতির সময়')}`;
 }
 function snippet(){
  const p=record,s=p.seo,lang=seoLocale,txt=k=>s[k+lang]?.trim()||'';
  const name=(lang?p.bn:p.en)||p.en||'…',title=txt('title')||name+' | GiftifyBD';
  const desc=txt('description')||(lang?p.descBn:p.desc)||p.desc||'…';
  const image=p.images.includes(s.shareImage)?s.shareImage:p.images[0];
  const repeated=state.data.products.some(x=>x.id!==p.id&&title.toLowerCase()===(x.seo?.['title'+lang]||((lang?x.bn:x.en)||x.en)+' | GiftifyBD').toLowerCase());
  const issues=[repeated&&t('Duplicate title','একই শিরোনাম'),(!p.bn||!p.descBn)&&t('Bangla copy missing','বাংলা তথ্য দিন'),!p.desc&&t('Add a description','বিবরণ দিন'),(!image||p.images.some((_,i)=>!s['alt'+(i||'')+lang]))&&t('Describe your images','ছবির বিবরণ দিন'),s.hide==='yes'&&t('Excluded from search','সার্চ থেকে বাদ')].filter(Boolean);
  return `<div class="searchExamples"><section><small>${t('Search preview','সার্চ প্রিভিউ')}</small><div>giftifybd.com/${lang?'bn/':''}products/${esc(slug(p))}/</div><strong>${esc(title)}</strong><p>${esc(desc)}</p></section>
  <section><small>${t('Social preview','শেয়ার প্রিভিউ')}</small>${image?`<img src="${esc(image)}" alt="">`:''}<strong>${esc(txt('ogTitle')||title)}</strong><p>${esc(txt('ogDescription')||desc)}</p></section></div>
  <p class="seoNotice">${num(title.length)} / ${num(desc.length)} ${t('title / description characters','শিরোনাম / বিবরণ অক্ষর')} · ${issues.join(' · ')||t('Preview ready','প্রিভিউ প্রস্তুত')}</p>`;
 }
 function searchSettings(){
  const p=record;
  return `<div class="vHead"><h3>${t('Search & social','সার্চ ও শেয়ার')}</h3>${action('swapPreview',seoLocale?'English':'বাংলা')}</div>
   <div id="searchExample">${snippet()}</div>${input('handle',t('URL handle','ইউআরএল হ্যান্ডেল'),p.handle||p.slug,90)}
   ${formPair('title','SEO title','এসইও শিরোনাম')}${formPair('description','Meta description','মেটা বিবরণ',true)}
   <details class="searchFold"><summary>${t('Share details and image descriptions','শেয়ার ও ছবির বিবরণ')}</summary>
   ${formPair('ogTitle','Social title','শেয়ার শিরোনাম')}${formPair('ogDescription','Social description','শেয়ারের বিবরণ',true)}
   <label class="field"><span>${t('Share image','শেয়ারের ছবি')}</span><select name="seo.shareImage">${opt('',t('Use cover','প্রধান ছবি'),p.seo.shareImage)}${p.images.map((u,i)=>opt(u,t('Image ','ছবি ')+num(i+1),p.seo.shareImage)).join('')}</select></label>
   ${p.images.map((u,i)=>`<img class="photo" src="${esc(u)}" alt="">${formPair('alt'+(i||''),'Image '+(i+1)+' alt text','ছবি '+num(i+1)+' এর বিবরণ')}`).join('')}
   ${p.video?input('seo.videoDate',t('Video upload date','ভিডিও আপলোডের তারিখ'),p.seo.videoDate,10,false,'date'):''}</details>
   <label class="field"><span>${t('Search visibility','সার্চে প্রদর্শন')}</span><select name="seo.hide">${opt('no',t('Include on launch','প্রকাশের পরে দেখান'),p.seo.hide)}${opt('yes',t('Exclude from search and sitemap','সার্চ ও সাইটম্যাপ থেকে বাদ'),p.seo.hide)}</select></label>
   <p>${t('The private preview stays hidden from search. Empty fields use the product copy. Keep existing handles to preserve product links.','প্রিভিউ সার্চে আসবে না। ফাঁকা রাখলে পণ্যের তথ্য ব্যবহার হবে। পণ্যের লিংক বজায় রাখতে বর্তমান হ্যান্ডেল রাখুন।')}</p>`;
 }
 function paint(tab=active){
  active=tab;
  const exists=state.data.products.some(p=>p.id===record.id),live=exists&&record.status==='published';
  d.innerHTML=header(exists?t('Edit product','পণ্য সম্পাদনা'):addProduct)+`<div class="edTabs">${tabs.map((s,i)=>action('tab',`<span>${num(i+1)}</span>${s}`,i===active?'chosen':'',i)).join('')}</div>
   <div class="edBody">${[details,variants,media,organize,giftFields,searchSettings][tab]()}</div><div class="edFoot"><div role="alert"></div>
   ${action('draft',live?t('Move to draft','খসড়া করুন'):t('Save draft','খসড়া রাখুন'),'quiet')}<span></span>
   ${tab?action('tab',t('Back','পেছনে'),'btn',tab-1):''}
   ${tab<tabs.length-1?action('tab',t('Next','পরের ধাপ'),'btn'+(exists?'':' primary'),tab+1):''}
   ${tab===tabs.length-1||exists?action('publish',live?save:t('Publish','প্রকাশ করুন'),'btn primary'):''}</div>`;
  d.scrollTop=0;
  const selected=d.querySelector('.edTabs .chosen');
  if(selected)selected.parentElement.scrollLeft=selected.offsetLeft-45;
  d.querySelectorAll('.remove').forEach(b=>b.setAttribute('aria-label',t('Remove image ','ছবি সরান ')+num(+b.dataset.i+1)));
 }
 function open(id,tab=0,sku){
  kind='product';dirty=false;
  record=structuredClone(state.data.products.find(p=>p.id===id)||blank());
  record.axes??=[];
  record.seo??={};seoLocale=bn?'Bn':'';
  for(const v of record.variants)v.primary=v.stock+(v.held||0)-(v.branch||0);
  record.newCat={id:uid('cat-'),en:'',bn:''};
  d.className='editor';paint(tab);
  if(!d.open)d.showModal();
  if(sku){
   const i=record.variants.findIndex(v=>v.sku===sku);
   const input=d.querySelector(`[name="variants.${i}.primary"]`);input?.focus();input?.select();
  }else if(!id)d.querySelector('input').focus();
 }
 function error(text,name){
  const el=d.querySelector('[role=alert]');el.textContent=text;
  const field=name&&d.querySelector(`[name="${name}"]`);
  if(field){field.setAttribute('aria-invalid','true');field.focus()}
 }
 function lock(value){
  busy=value;
  d.querySelectorAll('button,textarea,input,select').forEach(e=>e.disabled=value||e.matches('[data-file=video],[data-unavailable-location]'));
  d.setAttribute('aria-busy',String(value));
 }
 async function commit(act){
  const data=structuredClone(state.data);
  const insert=(list,item)=>{const i=list.findIndex(x=>x.id===item.id);if(i<0)list.unshift(item);else list[i]=item};
  const warn=t('Enter a name without < or >.','< বা > ছাড়া নাম লিখুন।');
  if(act==='removeCategory'){
   if(!confirm(t('Delete this empty category?','এই খালি বিভাগ মুছবেন?')))return;
   data.categories=data.categories.filter(c=>c.id!==record.id);
  }else{
   if(!record.en.trim()||/[<>]/.test(record.en+record.bn+(record.desc||'')+(record.descBn||''))){
    if(kind==='product')paint(0);
    return error(warn,'en');
   }
   if(kind==='category'||record.category==='new'){
    const c=kind==='category'?record:record.newCat;
    if(!c.en.trim()||/[<>]/.test(c.en+c.bn)||data.categories.some(x=>x.id!==c.id&&x.en.trim().toLowerCase()===c.en.trim().toLowerCase())){
     if(kind==='product')paint(3);
     return error(t('Enter a unique category name.','আলাদা বিভাগের নাম লিখুন।'),kind==='product'?'newCat.en':'en');
    }
    insert(data.categories,c);
   }
   if(kind==='product'){
    const {newCat,...p}=record;
    p.handle=slug(p);
    if(!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(p.handle)||p.handle.length>90||data.products.some(x=>x.id!==p.id&&[x.handle,x.slug,...(x.seo?.aliases||'').split(',')].includes(p.handle))){
     paint(5);return error(t('Choose a unique URL with lowercase letters, numbers and hyphens.','ছোট ইংরেজি অক্ষর, সংখ্যা ও হাইফেন দিয়ে আলাদা লিংক দিন।'),'handle')
    }
    for(const field of ['title','titleBn'])if(p.seo[field]?.trim()&&data.products.some(x=>x.id!==p.id&&x.seo?.[field]?.trim().toLowerCase()===p.seo[field].trim().toLowerCase())){
     paint(5);return error(t('Use a different search title.','আলাদা এসইও শিরোনাম দিন।'),'seo.'+field)
    }
    if(p.category==='new')p.category=newCat.id;
    p.categories=p.categories?.filter(k=>k!==p.category)||[];
    const names=new Set(),skus=new Set(data.products.filter(r=>r.id!==p.id).flatMap(r=>r.variants.map(v=>v.sku.toUpperCase())));
    for(const [i,v] of p.variants.entries()){
     const err=(k,msg)=>{paint(1);error(msg,'variants.'+i+'.'+k)};
     if(!v.en.trim()||/[<>]/.test(v.en+v.bn)||names.has(v.en.trim().toLowerCase()))return err('en',t('Give each variant a unique name.','প্রতিটি ভ্যারিয়েন্টের আলাদা নাম দিন।'));
     if(!/^[-a-z0-9_.]{1,64}$/i.test(v.sku)||skus.has(v.sku.toUpperCase()))return err('sku',t('Use a unique SKU with letters, numbers, dots, underscores or hyphens.','ইংরেজি অক্ষর, সংখ্যা, ডট, আন্ডারস্কোর বা হাইফেন দিয়ে আলাদা SKU দিন।'));
     if(v.options&&Object.values(v.options).join(' / ')!==v.en)delete v.options;
     if(act==='draft'&&(v.price===null||v.price===0))v.price=0;
     else if(!Number.isInteger(v.price)||v.price<1||v.price>99999999)return err('price',t('Enter a whole price from ৳1 to ৳99,999,999.','১ থেকে ৯৯৯৯৯৯৯৯ টাকার মধ্যে দাম দিন।'));
     if([v.primary??v.stock,v.branch??0].some(n=>!Number.isInteger(n)||n<0)||v.primary===null||v.branch===null)return err('primary',t('Check location counts','মজুত দেখুন'));
     if(!Number.isInteger(v.stock)||v.stock<0||v.stock>9999999)return err('primary',t('Enter a whole stock quantity of zero or more.','শূন্য বা বেশি পূর্ণসংখ্যা দিন।'));
     skus.add(v.sku.toUpperCase());names.add(v.en.trim().toLowerCase());
    }
    p.status=act==='draft'?'draft':'published';
    if(act==='draft'&&record.status==='published'&&!confirm(t('Hide this product from the storefront?','স্টোর থেকে এই পণ্যটি আড়াল করবেন?')))return;
    if(p.status==='published'&&!p.images.length){paint(2);return error(t('Upload a cover image to publish.','প্রকাশের জন্য প্রধান ছবি দিন।'))}
    insert(data.products,p);
   }
  }
  lock(true);
  try{
   const response=await fetch('/api/dashboard/catalogue',{method:'POST',headers:{'content-type':'application/json','x-giftify':'store'},body:JSON.stringify({...state,data})});
   if(!response.ok){
    const {error:code}=await response.json();
    return error(code==='CONFLICT'?t('Orders or products changed. Close and refresh before editing again.','অর্ডার বা পণ্য বদলেছে। বন্ধ করে রিফ্রেশ করুন।'):t('Check your changes and try again.','তথ্য যাচাই করে আবার চেষ্টা করুন।')+' ('+code+')');
   }
   dirty=false;lock(false);d.close();
   try{localStorage.setItem('giftify-catalogue-version',String(Date.now()))}catch{}
   await done();toast(act==='draft'?t('Draft saved','খসড়া রাখা হয়েছে'):t('Catalogue updated','ক্যাটালগ আপডেট হয়েছে'));
  }catch{error(t('Could not save. Check your connection.','সংরক্ষণ হয়নি। সংযোগ যাচাই করুন।'))}finally{lock(false)}
 }
 async function upload(field){
  const videos=field.dataset.file==='video',files=[...field.files];
  if(!files.length)return;
  if(!videos&&files.length+record.images.length>10)return error(t('Choose up to 10 images.','সর্বোচ্চ ১০টি ছবি বেছে নিন।'));
  lock(true);
  try{
   for(const [i,file] of files.entries()){
    error(t('Uploading ','আপলোড হচ্ছে ')+num(i+1)+' / '+num(files.length));
    if(file.size>(videos?25:5)*1024*1024||!(videos?['video/mp4','video/webm']:['image/jpeg','image/png','image/webp']).includes(file.type))throw Error();
    const r=await fetch('/api/dashboard/media',{method:'POST',headers:{'x-giftify':'store','content-type':file.type},body:file});
    if(!r.ok)throw Error();
    const {url}=await r.json();uploads.add(url);
    if(videos)record.video=url;else record.images.push(url);
    dirty=true;
   }
   paint();
  }catch{paint();error(t('Upload failed. Check file type, size and connection.','আপলোড হয়নি। ফাইলের ধরন, আকার ও সংযোগ দেখুন।'))}finally{lock(false)}
 }
 function exit(){
  if(!busy&&(!dirty||confirm(t('Discard unsaved changes?','অসংরক্ষিত পরিবর্তন বাতিল করবেন?'))))d.close();
 }
 d.addEventListener('cancel',e=>{if(d.matches('.editor')){e.preventDefault();exit()}});
 d.addEventListener('close',()=>{
  if(d.open)return;
  d.className='';dirty=false;
  if(!uploads.size)return;
  // Only consider new files from this editor. The server skips every saved reference.
  const urls=[...uploads];uploads.clear();
  for(let i=0;i<urls.length;i+=30)fetch('/api/dashboard/discard',{method:'POST',keepalive:true,headers:{'content-type':'application/json','x-giftify':'store'},body:JSON.stringify({urls:urls.slice(i,i+30)})}).catch(()=>{});
 });
 d.addEventListener('input',e=>{
  const f=e.target;
  if(!d.matches('.editor')||!f.name)return;
  const path=f.name.split('.'),k=path.pop(),obj=path.reduce((o,key)=>o[key],record);
  obj[k]=k==='local'?f.value==='1':f.type==='number'?(f.value===''?null:+f.value):f.value;
  if($('#searchExample'))$('#searchExample').innerHTML=snippet();
  dirty=true;f.removeAttribute('aria-invalid');error('');
  if(k==='primary'||k==='branch'){
   obj.stock=(obj.primary??0)+(obj.branch||0)-(obj.held||0);
   f.closest('.variantBox').querySelector('[data-free]').textContent=num(obj.stock);
  }
  if(k==='category')$('#catFields').hidden=f.value!=='new';
  if(k==='image')f.closest('.pictureChoice').querySelector('img').src=f.value||record.images[0];
 });
 d.addEventListener('change',e=>{if(e.target.dataset.gift){dirty=true;record.seo.gifts=[...d.querySelectorAll('[data-gift]:checked')].map(x=>x.dataset.gift).join(',')}
  if(e.target.dataset.extra){record.categories=[...d.querySelectorAll('[data-extra]:checked')].map(f=>f.dataset.extra);dirty=true}
  if(e.target.dataset.file)upload(e.target)});
 d.addEventListener('click',e=>{
  if(!d.matches('.editor'))return;
  if(e.target===d&&e.clientX<d.getBoundingClientRect().left){e.stopPropagation();exit();return}
  const button=e.target.closest('[data-act]');if(!button||busy)return;
  const a=button.dataset.act,i=+button.dataset.i;
  if(a==='exit')return exit();
  if(a==='swapPreview'){seoLocale=seoLocale?'':'Bn';return paint(5)}
  if(a==='tab')return paint(i);
  if(['publish','draft','commitCategory','removeCategory'].includes(a))return commit(a);
  if(a==='axis')record.axes.push({name:['Colour','Size','Style'][record.axes.length],values:''});
  if(a==='dropAxis')record.axes.splice(i,1);
  if(a==='generate'){
   let combos=[[]],keys=new Set();
   for(const axis of record.axes){
    const values=[...new Set(axis.values.split(',').map(x=>x.trim()).filter(Boolean))];
    const key=axis.name.trim().toLowerCase();
    if(!key||keys.has(key)||!values.length||combos.length*values.length>40)return error(t('Use distinct options with 1–40 combinations.','আলাদা বিকল্প দিয়ে ১–৪০টি ভ্যারিয়েন্ট তৈরি করুন।'));
    keys.add(key);combos=combos.flatMap(c=>values.map(x=>[...c,x]));
   }
   const old=record.variants;
   const rows=combos.map(c=>{
    const en=c.join(' / '),existing=old.find(v=>v.en.toLowerCase()===en.toLowerCase());
    return {...(existing||{...blankVariant(),primary:0,price:old[0].price}),en,options:Object.fromEntries(c.map((v,j)=>[record.axes[j].name,v]))};
   });
   if(rows.some(v=>v.en.length>60))return error(t('Shorten the values','মান ছোট করুন'));
   const removed=old.filter(v=>!rows.some(x=>x.key===v.key));
   if(removed.some(v=>v.held))return error(t('Keep reserved combinations.','সংরক্ষিত ভ্যারিয়েন্ট রাখুন।'));
   if(removed.some(v=>v.stock||v.price)&&!confirm(t('Replace unmatched rows and their stock?','অমিল সারি ও মজুত সরাবেন?')))return;
   record.variants=rows;
  }
  if(a==='variant'){
   if(record.variants.length>=40)return error(t('Maximum 40 variants','সর্বোচ্চ ৪০টি ভ্যারিয়েন্ট'));
   record.variants.push({...blankVariant(1),primary:0,hex:['#b51e54','#385e81','#227d5c','#dc9225','#7655a8'][record.variants.length%5],price:record.variants[0].price});
  }
  if(a==='removeVariant')record.variants.splice(i,1);
  if(a==='removeVideo')record.video='';
  const beforeImages=[...record.images];
  if(a==='cover'){
   record.images.unshift(record.images.splice(i,1)[0]);
   record.variants[0].image='';
  }
  if(a==='removePhoto'){
   const [url]=record.images.splice(i,1);
   for(const v of record.variants)if(v.image===url)v.image='';
  }
  if(a==='cover'||a==='removePhoto'){
   const old={...record.seo};
   for(let n=0;n<beforeImages.length;n++)for(const suffix of ['','Bn']){
    const k=beforeImages.indexOf(record.images[n]);
    record.seo['alt'+(n||'')+suffix]=k<0?'':old['alt'+(k||'')+suffix]||''
   }
   if(!record.images.includes(record.seo.shareImage))record.seo.shareImage=''
  }
  dirty=true;paint();
  if(a==='variant')d.querySelector('.variantBox:last-child input').focus();
 });
 window.addEventListener('beforeunload',e=>{if(dirty&&d.open){e.preventDefault();e.returnValue=''}});
 return {prepare,categories,open,showCategory,loc,addProduct,edit,published,draft,local};
}
