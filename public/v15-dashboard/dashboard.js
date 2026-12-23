/* eslint-disable @next/next/no-location-assign-relative-destination -- Standalone supplied dashboard uses full document navigation for its server login. */
import {merchant} from './merchant.js';
import {DAY,report,csv,paymentSummary,inventoryLocationLabels} from './dashboard-model.js';

const $=s=>document.querySelector(s), catalog=JSON.parse($('#data').textContent);
const bn=document.documentElement.lang==='bn',t=(a,b)=>bn?b:a,root=t('/en/','/bn/');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const locale=t('en-US','bn-BD'),num=n=>Number(n).toLocaleString(locale,{maximumFractionDigits:0}),money=n=>n==null?'—':'৳'+num(n);
const date=(n,time=false)=>new Date(n).toLocaleString(locale,{day:'numeric',month:'short',timeZone:'Asia/Dhaka',...time&&{hour:'numeric',minute:'2-digit'}});
const paths={
 categories:'M3 5h7l2 3h9v12H3zM3 10h18',
 upload:'M12 15V3m-5 5 5-5 5 5M4 15v5h16v-5',
 overview:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 orders:'M4 7h16l1 14H3L4 7zm4 2V6a4 4 0 018 0v3',
 products:'M3 7l9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5M12 12v10M7.5 4.5l9 5',
 inventory:'M2 4h20v5H2zM4 9v12h16V9m-10 4h4',
 customers:'M15 20v-2a6 5 0 00-12 0v2M13 7a4 4 0 11-8 0 4 4 0 018 0M17 4a3.5 3.5 0 010 7m0 3q5 0 5 6',
 promotions:'M3 3h9l10 10-9 9L3 12zM9 8a1 1 0 11-2 0 1 1 0 012 0',
 analytics:'M4 20v-7m8 7V4m8 16V9',
 settings:'M9 3l.6-1h4.8l.8 2.8 2 .9L20 5l2 4-2 2v2l2 2-2 4-2.8-.7-2 .9-.8 2.8H9.6l-.8-2.8-2-.9L4 19l-2-4 2-2v-2L2 9l2-4 2.8.7 2-.9zM16 12a4 4 0 11-8 0 4 4 0 018 0',
 store:'M3 10l2-7h14l2 7q-2 5-6 1-3 4-6 0-4 4-6-1M5 13v8h14v-8M10 21v-5h4v5',
 external:'M6 18L18 6M8 6h10v10',
 search:'M17 10a7 7 0 11-14 0 7 7 0 0114 0M15 15l6 6',
 calendar:'M3 6h18v15H3zM7 3v5m10-5v5M3 11h18',
 menu:'M3 6h18M3 12h18M3 18h18',close:'M6 6l12 12M18 6L6 18',
 down:'M6 9l6 6 6-6',right:'M5 12h14m-5-5 5 5-5 5',
 moon:'M21 14A9.3 9.3 0 1110 3a8.5 8.5 0 0011 11Z',
 sun:'M17 12a5 5 0 11-10 0 5 5 0 0110 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
 bell:'M5 10a7 7 0 0114 0q0 5 2 7H3q2-2 2-7M10 21q2 2 4 0',
 export:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
 sales:'M3 6h17v14H3zm0 0L17 2v4m4 5h-6v4h6z',
 average:'M5 3l3 2 4-2 4 2 3-2v18l-3-2-4 2-4-2-3 2zM9 10h6M9 14h4',
 refresh:'M21 10a9 9 0 10-2 8m2-14v6h-6', units:'M3 8h18v4H3zm2 4v9h14v-9M12 8v13M12 8C-1 8 9-5 12 8c13 0 3-13 0 0'
};
const icon=k=>`<svg class="ico ${k}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[k]}"/></svg>`;
const pages={overview:t('Overview','সারসংক্ষেপ'),orders:t('Orders','অর্ডার'),categories:t('Categories','বিভাগ'),products:t('Products','পণ্য'),inventory:t('Inventory','মজুত'),customers:t('Customers','ক্রেতা'),promotions:t('Promotions','প্রমোশন'),analytics:t('Analytics','বিশ্লেষণ'),settings:t('Settings','সেটিংস')};
const sources={store:t('GiftifyBD store','GiftifyBD স্টোর')};
const states={placed:t('Unfulfilled','অপেক্ষমাণ'),packed:t('Packed','প্যাক করা হয়েছে'),transit:t('In transit','পথে আছে'),delivered:t('Delivered','পৌঁছেছে'),cancelled:t('Cancelled','বাতিল')};
const pay={captured:t('Paid','পরিশোধিত'),pending:t('Pending','বাকি'),cancelled:states.cancelled,sim:t('Simulated','সিমুলেশন')};
const methods={cash:t('Cash on delivery','ক্যাশ অন ডেলিভারি'),bkash:'bKash',nagad:'Nagad'};
const select=(id,options,val,label,ico='')=>`<label class="choice">${ico?icon(ico):''}<select id="${id}" aria-label="${label}">${Object.entries(options).map(([k,v])=>`<option value="${esc(k)}" ${String(val)===k?'selected':''}>${esc(v)}</option>`).join('')}</select>${icon('down')}</label>`;
let source='store',db,stats,days=14,metric='sales',page='overview',query='',filter='',offset=0,sort='',loading=false;
const dialog=$('dialog'),main=$('#main'),side=$('#sidebar');
const product=id=>db.items.find(p=>p.id===id);
const customer=o=>o.name||t('Guest','অতিথি'),ref=o=>o.display||o.id;
const payment=o=>source==='store'?o.refunded?(o.refunded===o.captured?t('Refunded','ফেরত'):t('Partial refund','আংশিক ফেরত')):o.captured?(o.captured===o.total?'captured':t('Partial','আংশিক')):o.status==='cancelled'?'cancelled':'pending':o.status==='cancelled'?'cancelled':o.method==='cash'&&o.status!=='delivered'?'pending':'captured';
const human=s=>esc(s||'—').replaceAll('_',' ');
const pill=(text,color='')=>`<span class="pill ${color}">${text}</span>`;
const paid=o=>pill(pay[payment(o)]||human(payment(o)),({pending:'amber',captured:'green',cancelled:'red'})[payment(o)]);
const status=o=>pill(o.fulfillment&&o.status!=='cancelled'?human(o.fulfillment):states[o.status],({placed:'amber',packed:'violet',transit:'blue',delivered:'green',cancelled:'red'})[o.status]);
const photo=p=>p?.img&&(/^\/(?:assets|api\/media)\/[\w-]+\.(?:webp|jpg|png)$/.test(p.img)||/^https:\/\//.test(p.img))?`<img class="photo" alt="" referrerpolicy="no-referrer" src="${esc(p.img)}">`:icon('products');
const avatar=(name,i)=>`<span class="avatar c${i%4}">${esc(name.split(/\s+/).slice(0,2).map(s=>s[0]).join('').toUpperCase())}</span>`;
const openRow=(key,id,text)=>`<button class="plain" data-${key}="${esc(id)}">${text}</button>`;
const link=(key,label=t('View all','সব দেখুন'))=>`<a class="link" href="#${key}">${label} ${icon('right')}</a>`;
const empty=(text=t('No results found','কোনো ফলাফল নেই'))=>`<div class="empty">${text}</div>`;
const close=`<button class="ib" data-action="close" aria-label="${t('Close','বন্ধ করুন')}">${icon('close')}</button>`;
let timeout;
function toast(s){clearTimeout(timeout);$('#toast').textContent=s;timeout=setTimeout(()=>$('#toast').textContent='',3500)}
function show(title,content){
 dialog.innerHTML=`<div class="bar"><h2 id="sheetTitle">${title}</h2>${close}</div><div class="body">${content}</div>`;
 if(!dialog.open)dialog.showModal();
 dialog.scrollTop=0;
}
$('#top').innerHTML=`<button class="ib" id="menu" aria-expanded="false" aria-controls="sidebar" aria-label="${t('Menu','মেনু')}">${icon('menu')}</button>
<button id="search" data-action="search" aria-label="${t('Search','খুঁজুন')}">${icon('search')}<span>${t('Search orders, products…','অর্ডার, পণ্য খুঁজুন…')}</span><kbd>Ctrl K</kbd></button>
<div id="source"></div><a id="lang" class="ib" lang="${t('bn','en')}">${t('বাংলা','EN')}</a>
<button class="ib" id="themeToggle" aria-label="${t('Dark mode','ডার্ক মোড')}">${icon('moon')}${icon('sun')}</button>
<button class="ib" data-action="alerts" aria-label="${t('Notifications','বিজ্ঞপ্তি')}">${icon('bell')}</button>`;
function navigation(){
 const pending=page==='orders'?0:db.orders.filter(o=>o.status==='placed').length;
 const nav=k=>source==='sample'&&['products','inventory','categories'].includes(k)?'':`<a href="#${k}" ${k===page?'aria-current="page"':''}>${icon(k)}${pages[k]}${k==='orders'&&pending?`<b>${num(pending)}</b>`:''}</a>`;
 side.innerHTML=`<div class="brand"><a href="#overview" aria-label="GiftifyBD"><img class="light" alt="" src="/assets/raspberry.svg"><img class="dark" alt="" src="/assets/gold.svg"></a>${close}</div>
 <nav><small>${t('Workspace','কর্মক্ষেত্র')}</small>${['overview','orders','products','categories','inventory','customers','promotions','analytics'].map(nav).join('')}</nav>
 <nav class="bottom">${nav('settings')}<a href="${root}">${icon('store')}${t('View storefront','স্টোর দেখুন')}${icon('external')}</a></nav>
 <div class="profile">${avatar(db.staffLabel,0)}<div><strong>${esc(db.staffLabel)}</strong><span>${t('Private preview','ব্যক্তিগত প্রিভিউ')}</span></div></div>`;
 $('#source').innerHTML=select('mode',sources,source,t('Data source','ডেটার উৎস'));
 $('#lang').href=(bn?'/dashboard':'/dashboard?lang=bn')+location.hash;
 $('[data-action=alerts]').classList.toggle('dot',!!pending||db.inventory.some(s=>s.available<=5));
}
async function get(url,opts={}){
 const r=await fetch(url.replace('/api/','/api/dashboard/'),{credentials:'same-origin',cache:'no-store',signal:AbortSignal.timeout(16000),...opts});
 if(r.status===401){location.href='/dashboard/login';throw Error('Sign in required')}if(!r.ok){const d=await r.json().catch(()=>({}));throw Error(d.error||'Unavailable')}
 return r.json();
}

const merchantUI=merchant({t,bn,esc,icon,num,root,toast,done:()=>load(source)});
let requestNo=0,debounce;
const paged=()=>source==='store'&&page==='orders';
async function load(_mode='store',keep=false){
 if(_mode!=='store')throw Error('Only the connected store is available');
 const run=++requestNo;loading=true;main.setAttribute('aria-busy','true');
 try{
  const [result,customers,promotions]=await Promise.all([get('/api/catalogue'),get('/api/customers'),get('/api/promotions')]);
  const {items,inventory}=merchantUI.prepare(result);let orders=[],count=0;const target=location.hash.slice(1)||'overview';
  if(target==='orders'){const args=new URLSearchParams(keep?{q:query,start:offset,status:filter,sort}:{});const batch=await get('/api/manage/orders?'+args);orders=batch.orders;count=batch.count}
  else if(['overview','analytics','customers','promotions'].includes(target)){for(let start=0;;){const batch=await get('/api/orders?start='+start);orders.push(...batch.orders);if(!batch.more)break;start+=batch.orders.length;}}
  if(run!==requestNo)return;source='store';db={orders,items,inventory,promos:promotions.promotions,customers:customers.customers,count,staffLabel:result.staffLabel,store:result.store,locations:result.locations||[]};
  if(keep&&$('#results'))$('#results').innerHTML=results();else route();
 }catch(error){if(run!==requestNo)return;main.innerHTML=empty(esc(error.message))+'<button class="btn" id="retry">'+t('Retry','আবার চেষ্টা করুন')+'</button>';$('#retry').onclick=()=>load('store')}
 finally{if(run===requestNo){loading=false;main.removeAttribute('aria-busy')}}
}

const labels={sales:t('Order value','অর্ডার মূল্য'),orders:pages.orders,average:t('Avg. order value','গড় অর্ডার মূল্য'),customers:pages.customers,units:t('Units sold','বিক্রিত পণ্য')};
const value=(k,n)=>['sales','average'].includes(k)?money(n):num(n);
const chooseDays=()=>select('days',Object.fromEntries([7,14,30,90].map(d=>[d,t('Last '+d+' days','গত '+num(d)+' দিন')])),days,t('Date range','সময়সীমা'),'calendar');
const heading=(title,actions='')=>`<div class="heading"><h1>${title}</h1><div class="actions">${actions}</div></div>`;
const exportBtn=`<button class="btn primary" data-action="export">${icon('export')} ${t('Export CSV','CSV ডাউনলোড')}</button>`;
const refreshBtn=`<button class="btn" data-action="refresh">${icon('refresh')} ${t('Refresh','রিফ্রেশ')}</button>`;
function curve(values,max,w,h){
 const dx=w/(values.length-1);
 const y=values.map(v=>+(h-2-v/max*(h-4)).toFixed(2));
 return y.reduce((s,b,i)=>i?s+` C${(i-.6)*dx} ${y[i-1]},${(i-.4)*dx} ${b},${i*dx} ${b}`:`M0 ${b}`,'');
}
const gradient=id=>`<defs><linearGradient id="${id}" x2="0" y2="1"><stop stop-color="currentColor" stop-opacity=".21"/><stop offset="1" stop-color="currentColor" stop-opacity=".008"/></linearGradient></defs>`;
function kpis(){
 const period=t('vs previous '+days+' days','আগের '+num(days)+' দিনের তুলনায়');
 return `<div class="kpis">${['sales','orders','average',source==='store'?'units':'customers'].map((k,i)=>{
  const now=stats.stats[k],before=stats.prev[k],delta=before?100*(now-before)/before:0;
  const ys=stats.series.slice(-days).map(r=>r[k]),line=curve(ys,Math.max(...ys,1),92,38);
  return `<section class="card kpi c${i}"><div><span class="tile">${icon(k)}</span>${labels[k]}</div>
  <strong>${value(k,now)}</strong><svg class="spark" aria-hidden="true" viewBox="0 0 92 38" preserveAspectRatio="none">${gradient(k)}
  <path d="${line} L92 38H0Z" fill="url(#${k})"/><path d="${line}" fill="none" stroke="currentColor" stroke-width="2"/></svg>
  <small><b class="${delta<0?'neg':delta>0?'pos':''}">${before?(delta<0?'↘ ':delta>0?'↗ ':'')+Math.abs(delta).toLocaleString(locale,{maximumFractionDigits:1})+'%':now?t('New','নতুন'):'—'}</b> ${period}</small></section>`;
 }).join('')}</div>`;
}
function graph(){
 const prev=stats.series.slice(0,days).map(r=>r[metric]),now=stats.series.slice(days).map(r=>r[metric]);
 const peak=Math.max(4,...prev,...now),step=10**Math.floor(Math.log10(peak/4)),max=4*step*Math.ceil(peak/(4*step));
 const y=n=>(metric==='sales'?'৳':'')+(n>=1000&&!bn?(n/1000)+'k':num(n));
 const line=curve(now,max,600,200);
 const tick=i=>date(stats.series[days+i].day*DAY);
 return `<div class="bar"><h2>${t('Sales overview','বিক্রির চিত্র')}</h2>${select('metric',{sales:t('Sales','বিক্রি'),orders:pages.orders},metric,t('Chart metric','চার্টের তথ্য'))}</div>
 <div class="legend"><span>${t('Current period','বর্তমান সময়')}</span><span>${t('Previous period','আগের সময়')}</span></div>
 <div class="plot"><div class="grid">${[4,3,2,1,0].map(i=>`<div><span>${y(max*i/4)}</span></div>`).join('')}</div>
 <svg viewBox="0 0 600 200" preserveAspectRatio="none" aria-label="${labels[metric]}" role="img">${gradient('area')}
 <path d="${line}L600 200H0Z" fill="url(#area)"/>
 <path d="${curve(prev,max,600,200)}" class="comparison" stroke-dasharray="5 5" fill="none" stroke-width="2" vector-effect="non-scaling-stroke"/>
 <path d="${line}" stroke="currentColor" fill="none" stroke-width="2.8" vector-effect="non-scaling-stroke"/></svg>
 <div class="ticks">${Array.from({length:7},(_,i)=>`<span>${tick(Math.round(i*(days-1)/6))}</span>`).join('')}</div>
 <span class="point" style="bottom:${1+98*now.at(-1)/max}%"></span><div class="cursor" hidden></div><div class="tip" hidden></div>
 <input type="range" id="inspect" aria-label="${t('Inspect daily figures','দৈনিক তথ্য দেখুন')}" min="0" max="${days-1}" value="${days-1}"></div>`;
}
function inspect(i){
 const here=stats.series[days+i],past=stats.series[i],pos=i*100/(days-1);
 const tip=$('.tip'),cursor=$('.cursor');
 tip.hidden=cursor.hidden=false;
 cursor.style.left=pos+'%';
 tip.style.left='clamp(0px, '+pos+'% - 68px, 100% - 136px)';
 tip.innerHTML=[here,past].map(r=>`<div>${date(r.day*DAY)} <strong>${value(metric,r[metric])}</strong></div>`).join('');
 $('#inspect').setAttribute('aria-valuetext',tip.innerText);
}
function topProducts(){
 const all=page==='analytics';
 return `<section class="card ranking"><div class="bar"><h2>${t('Top products','জনপ্রিয় পণ্য')}</h2>${all?'':link('analytics')}</div>
 ${stats.top.slice(0,all?undefined:5).map(row=>{
  const p=product(row.id),inside=`${photo(p)}<div class="grow"><strong>${esc(p?.name||row.name)}</strong><small>${num(row.units)} ${t('sold','বিক্রি')}</small></div><strong>${money(row.value)}</strong>`;
  return p?openRow('product',p.id,inside):`<div class="plain">${inside}</div>`;
 }).join('')||empty(t('No sales in this period','এই সময়ে বিক্রি নেই'))}</section>`;
}
const cols={id:t('Order ID','অর্ডার আইডি'),buyer:t('Customer','ক্রেতা'),date:t('Date','তারিখ'),payment:t('Payment','পেমেন্ট'),fulfill:t('Fulfillment','ডেলিভারি'),total:t('Total','মোট')};
const table=(headers,rows)=>`<div class="tablewrap list-${page}"><table><thead><tr>${headers.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(row=>`<tr>${row.map((s,i)=>`<td data-label="${headers[i]}">${s}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
function orderTable(rows){
 return rows.length?table(Object.values(cols),rows.map((o,i)=>[
 openRow('order',o.id,esc(ref(o))),`<div class="person">${avatar(customer(o),i)}${esc(customer(o))}</div>`,date(o.date,true),paid(o),status(o),`<strong>${money(o.total)}</strong>`
 ])):empty(t('No orders here yet','এখনো অর্ডার নেই'));
}
function cashFlow(){
 const totals=paymentSummary(db.orders,days);
 return source==='sample'?'':`<section class="card cashflow"><h2>${t('Payments','পেমেন্ট')} <small>Asia/Dhaka</small></h2>${pair(t('Captured','সংগৃহীত'),money(totals.captured))}${pair(t('Refunds','ফেরত'),money(totals.refunded))}${pair(t('Net collected','নিট সংগ্রহ'),money(totals.net))}</section>`;
}
function overview(){
 const analytics=page==='analytics';
 return heading(analytics?pages.analytics:t('Store overview','স্টোরের সারসংক্ষেপ'),chooseDays()+exportBtn)+kpis()+cashFlow()+
 `<div class="duo"><section class="card chart">${graph()}</section>${topProducts()}</div>`+
 (analytics?`<section class="card"><div class="bar"><h2>${t('Daily performance','দৈনিক হিসাব')}</h2></div>${table([cols.date,labels.sales,labels.orders,labels.average,labels.units],stats.series.slice(days).reverse().map(r=>[date(r.day*DAY),money(r.sales),num(r.orders),money(r.average),num(r.units)]))}</section>`:
 `<section class="card"><div class="bar"><h2>${t('Recent orders','সাম্প্রতিক অর্ডার')}</h2>${link('orders')}</div>${orderTable(stats.current.slice(0,6))}</section>`);
}
function buyers(){
 const map=new Map();
 for(const o of db.orders){
  if(!o.customer)continue;
  const b=map.get(o.customer)||{id:o.customer,name:customer(o),date:o.date,orders:[],total:0};
  b.orders.push(o);if(o.status!=='cancelled')b.total+=o.total;
  map.set(o.customer,b);
 }
 return [...map.values()];
}
const stockState=r=>r.available<=0?'out':r.available<=5?'low':'ok';
const levels={ok:t('In stock','মজুত আছে'),low:t('Low stock','স্বল্প মজুত'),out:t('Out of stock','শেষ')};
const level=r=>pill(levels[stockState(r)],{ok:'green',low:'amber',out:'red'}[stockState(r)]);
const lineName=l=>product(l.id)?.name||l.name;
function filtered(){
 if(paged())return db.orders;
 let rows;
 if(page==='orders')rows=db.orders.filter(o=>(!filter||o.status===filter)&&matches(ref(o),customer(o),...o.lines.map(lineName)));
 if(page==='customers')rows=db.customers.map(c=>({...c,orders:db.orders.filter(o=>o.customer===c.id),total:db.orders.filter(o=>o.customer===c.id&&o.status!=='cancelled').reduce((n,o)=>n+o.total,0)})).filter(b=>matches(b.name,b.id));
 if(page==='inventory')rows=db.inventory.filter(r=>(!filter||stockState(r)===filter)&&matches(r.sku,r.name,r.color));
 if(page==='products')rows=db.items.filter(p=>(!filter||p.status===filter)&&matches(p.name,p.category,p.id,p.en,p.bn,...(p.variants||[]).map(v=>v.sku)));
 if(page==='promotions')rows=db.promos.filter(p=>matches(p.code));
 if(sort==='amount')rows.sort((a,b)=>b.total-a.total);
 if(sort==='name')rows.sort((a,b)=>String(a.name).localeCompare(b.name));
 if(sort==='stock')rows.sort((a,b)=>a.available-b.available);
 if(sort==='price')rows.sort((a,b)=>b.price-a.price);
 return rows;
}
function matches(...parts){return parts.join(' ').toLowerCase().includes(query.toLowerCase().trim())}
const lists={
 products:[t('Product','পণ্য'),t('Category','ধরন'),t('Variants','ভ্যারিয়েন্ট'),t('Status','অবস্থা'),t('Price','মূল্য')],
 inventory:[t('Item','পণ্য'),'SKU',t('Status','অবস্থা'),t('Primary location','প্রধান স্থান'),t('Additional location','অতিরিক্ত স্থান'),t('Reserved','সংরক্ষিত'),t('Available','বিক্রয়যোগ্য')],
 customers:[cols.buyer,t('Last order','শেষ অর্ডার'),pages.orders,t('Order value','অর্ডার মূল্য')],
 promotions:[t('Code','কোড'),t('Discount','ছাড়'),t('Status','অবস্থা'),t('Uses','ব্যবহার'),t('Action','কাজ')]
};
const stockFor=p=>db.inventory.filter(s=>s.product===p.id).reduce((n,s)=>n+s.available,0);
const promoValue=r=>r.type==='percentage'?num(r.value)+'%':money(r.value);
const manageable=()=>source==='store'&&['products','inventory','categories'].includes(page);
function listRow(r,i){
 if(manageable()&&page==='products')return [openRow('product',r.id,photo(r)+esc(r.name)),esc(r.category),
 num(r.colors.length),r.status==='draft'?pill(merchantUI.draft):pill(merchantUI.published,'green'),
 (r.price?money(r.price):t('Unset','দাম বাকি'))+(r.variants.some(v=>v.price!==r.price)?' +':''),num(stockFor(r)),`<button class="btn editItem" data-record="${r.id}">${merchantUI.edit}</button>`];
 if(manageable()&&page==='inventory'){const locations=inventoryLocationLabels(db.locations,t);return [openRow('product',r.product,photo(product(r.product))+esc(r.name)+' · '+esc(r.color)),esc(r.sku),level(r),locations.hasPrimary?num(r.available+r.held-r.branch):'—',locations.hasAdditional?num(r.branch):'—',num(r.held),num(r.available),money(r.price),`<button class="btn editItem" data-record="${r.product}" data-stock="${esc(r.sku)}">${merchantUI.edit}</button>`]}

 const title=`${esc(r.name)}${r.color?' · '+esc(r.color):''}`;
 if(page==='products')return [openRow('product',r.id,photo(r)+title),esc(r.category||'—'),num(r.colors.length),r.status?human(r.status):level({available:stockFor(r)}),money(r.price)];
 if(page==='inventory')return [r.product?openRow('product',r.product,photo(product(r.product))+title):title,esc(r.sku),level(r),num(r.available)];
 if(page==='customers')return [openRow('buyer',r.id,avatar(r.name,i)+title),date(r.date,true),num(r.orders.length),money(r.total)];
 return [esc(r.code),promoValue(r),r.status==='active'?pill(t('Active','সক্রিয়'),'green'):human(r.status),num(r.used),openRow('copy',r.code,t('Copy code','কোড কপি করুন'))];
}
function results(){
 const rows=filtered(),view=paged()?rows:rows.slice(offset,offset+12),count=paged()?db.count:rows.length;
 if(!rows.length)return empty(t('No matches. Try a different search or filter.','ফলাফল নেই। অন্যভাবে খুঁজুন।'));
 let headers=lists[page];
 if(page==='inventory'&&manageable()){const labels=inventoryLocationLabels(db.locations,t);headers=[...lists.inventory.slice(0,3),esc(labels.primary),esc(labels.additional),...lists.inventory.slice(5)]}
 return (page==='orders'?orderTable(view):table(manageable()?[...headers,page==='products'?t('Stock','মজুত'):t('Price','দাম'),t('Action','কাজ')]:headers,view.map(listRow)))+
 `<div class="pager">${num(offset+1)}–${num(offset+view.length)} / ${num(count)}
 <button class="btn" data-action="previous" ${offset?'':'disabled'}>${t('Previous','আগের')}</button>
 <button class="btn" data-action="next" ${offset+12>=count?'disabled':''}>${t('Next','পরের')}</button></div>`;
}
function listing(){
 if(page==='categories')return manageable()?merchantUI.categories():empty(t('Switch to the private store to manage categories.','বিভাগ সম্পাদনা করতে স্টোরে ফিরুন।'));
 const options=page==='orders'?states:page==='inventory'?levels:page==='products'&&manageable()?{published:merchantUI.published,draft:merchantUI.draft}:null;
 const sorts={orders:{amount:t('Highest total','সর্বোচ্চ মূল্য')},products:{price:t('Highest price','সর্বোচ্চ দাম')},inventory:{stock:t('Lowest stock','সর্বনিম্ন মজুত')},customers:{amount:t('Highest value','সর্বোচ্চ মূল্য'),name:t('Name','নাম')}};
 const hint=paged()?t('Search order ID','অর্ডার আইডি খুঁজুন'):t('Search ','খুঁজুন · ')+pages[page].toLowerCase();
 const manage=manageable()&&page==='products';
 const buttons=paged()?refreshBtn+'<button class="btn" data-action="export">'+t('Export page','পৃষ্ঠা ডাউনলোড')+'</button>':manage?`<a class="btn" href="#categories">${icon('categories')}${pages.categories}</a><button class="btn primary" data-record="">＋ ${merchantUI.addProduct}</button>`:refreshBtn+exportBtn;
 return heading(pages[page],buttons)+`<section class="card"><div class="tools">
 <label>${icon('search')}<input type="search" id="query" aria-label="${hint}" placeholder="${hint}"></label>
 ${options?select('filter',{'':t('All statuses','সব অবস্থা'),...options},filter,t('Status','অবস্থা')):''}
 ${sorts[page]?select('sort',{'':['orders','customers'].includes(page)?t('Newest first','নতুন আগে'):t('Default order','ডিফল্ট ক্রম'),...sorts[page]},sort,t('Sort by','ক্রম')):''}
 ${manage?`<div class="extraActions">${refreshBtn}${exportBtn}</div>`:``}</div>
 <div id="results">${results()}</div></section>`;
}
function settings(){return heading(pages.settings,refreshBtn)+`<section class="card body"><h2>GiftifyBD</h2>${pair(t('Store','স্টোর'),esc(db.store?.name||'GiftifyBD'))}${pair(t('Currency','মুদ্রা'),'BDT')}${pair(t('Reporting timezone','সময় অঞ্চল'),'Asia/Dhaka')}<p>${t('Payments are disabled on staging. Product images are stored in the private B2 bucket and served through the image endpoint.','স্টেজিংয়ে পেমেন্ট বন্ধ। পণ্যের ছবি B2 বাকেটে সংরক্ষিত।')}</p><button class="btn" data-action="logout">${t('Sign out','সাইন আউট')}</button></section>`}

function render(){
 stats=report(db.orders,days);
 navigation();
 main.innerHTML=(manageable()?`<small class="catalogContext">${icon('store')} ${t('GiftifyBD · Changes appear in both languages.','GiftifyBD · পরিবর্তন দুই ভাষাতেই দেখা যাবে।')}</small>`:source==='store'?`<div class="note">${t('Your store orders and inventory','আপনার স্টোরের অর্ডার ও মজুত')} ${link('settings',pages.settings)}</div>`:'')+(['overview','analytics'].includes(page)?overview():page==='settings'?settings():listing());
 document.title=pages[page]+' · GiftifyBD';
}
function menu(open){
 side.classList.toggle('open',open);
 $('#menu').setAttribute('aria-expanded',open);
 $('#shade').hidden=!open;
 $('#work').inert=open;
 if(open)side.querySelector('button').focus();
}
function route(){
 if(!db)return;
 dialog.close();menu(false);
 page=Object.hasOwn(pages,location.hash.slice(1))?location.hash.slice(1):'overview';
 if(source==='sample'&&['products','inventory','categories'].includes(page))page='analytics';
 query=filter=sort='';offset=0;
 render();scrollTo(0,0);
}
const pair=(a,b)=>`<div class="pair"><span>${a}</span><strong>${b}</strong></div>`;
function orderDetail(id){
 const o=findOrder(id);
 show(esc(ref(o)),`<h3>${esc(customer(o))} · ${date(o.date,true)}</h3>
 ${pair(cols.payment,paid(o))}${o.method?pair(t('Method','পদ্ধতি'),methods[o.method]||human(o.method)):''}${pair(cols.fulfill,status(o))}
 ${o.area!=null?pair(t('Delivery','ডেলিভারি'),o.area?t('Outside Dhaka','ঢাকার বাইরে'):t('Dhaka city','ঢাকা শহর')):''}
 ${o.surprise?pill(t('Surprise gift','সারপ্রাইজ গিফট'),'violet'):''}<hr>
 ${o.lines.map(l=>`<div class="plain">${photo(product(l.id))}<div class="grow">${esc(lineName(l))}<small>${esc(product(l.id)?.variants?.find(v=>v.key===l.color)?.[bn?'bn':'en']||product(l.id)?.variants?.find(v=>v.key===l.color)?.en||catalog.colors[l.color]||l.color)} · ${num(l.qty)} × ${money(l.price)}</small></div><strong>${money(l.qty*l.price)}</strong></div>`).join('')}<hr>
 ${pair(t('Subtotal','উপমোট'),money(o.subtotal))}${o.discount?pair(esc(o.coupon||t('Discount','ছাড়')),'−'+money(o.discount)):''}
 ${pair('VAT',money(o.vat))}${pair(t('Shipping','ডেলিভারি খরচ'),money(o.shipping))}${pair(cols.total,money(o.total))}
 ${source==='store'?`<hr>${pair(t('Captured','সংগৃহীত'),money(o.captured||0))}${pair(t('Refunded','ফেরত'),money(o.refunded||0))}
 <p>${t('Payments are disabled on staging. Shipment actions are not enabled in this dashboard yet.','স্টেজিংয়ে পেমেন্ট বন্ধ। এই ড্যাশবোর্ডে শিপমেন্ট অ্যাকশন এখনো চালু নেই।')}</p>`:''}`);
}
function productDetail(id){
 const p=product(id);
 if(source==='store'){
  dialog.className='inspectProduct';
  show(esc(p.name),`<div class="plain feature">${photo(p)}<div>${esc(p.category)}<h2>${money(p.price)}</h2>${p.status==='draft'?merchantUI.draft:merchantUI.published}</div></div><p>${esc(bn&&p.descBn?p.descBn:p.desc)}</p>
  <div class="quickEdits">${[t('Edit product','পণ্য সম্পাদনা'),t('Variants & stock','ভ্যারিয়েন্ট ও মজুত'),t('Media','ছবি ও ভিডিও'),t('Organize','বিন্যাস')].map((label,i)=>`<button class="btn ${i?'':'primary'}" data-record="${p.id}" data-tab="${i}">${label}</button>`).join('')}</div>
  <div class="inspectGrid"><section class="card body"><h3>${t('Variants','ভ্যারিয়েন্ট')}</h3>${p.variants.map(v=>pair(esc(merchantUI.local(v))+'<br><small>'+esc(v.sku)+'</small>',money(v.price)+' · '+num(v.stock)+' '+t('in stock','মজুত'))).join('')}
  </section><section class="card body"><h3>GiftifyBD</h3>
  ${pair(t('Bangla title','বাংলা নাম'),esc(p.bn||'—'))}${pair(t('Images','ছবি'),num(p.images.length))}${pair(t('Video','ভিডিও'),p.video?'✓':'—')}${pair('BDT',p.variants.every(v=>v.price>0)?'✓':'—')}
  <div class="quickEdits">${p.images.slice(0,5).map(img=>photo({img})).join('')}</div></section></div>
  ${p.status==='published'?`<hr><a class="btn" href="${merchantUI.loc(p)}">${t('View product','পণ্য দেখুন')}${icon('external')}</a>`:''}`);return;
 }
 show(esc(p.name),`<div class="plain feature">${photo(p)}<div>${esc(p.category||p.status)}<h2>${money(p.price)}</h2></div></div><hr>
 ${p.variants?p.variants.map(v=>pair(esc(v.title),esc(v.sku))).join(''):db.inventory.filter(s=>s.product===p.id).map(s=>pair(esc(s.color)+' · '+esc(s.sku),num(s.available)+' '+level(s))).join('')}
 ${p.slug?`<hr><a class="btn" href="${root}products/${p.slug}/">${t('View product','পণ্য দেখুন')}${icon('external')}</a>`:''}`);
}
const orderLink=o=>openRow('order',o.id,`<div class="grow">${esc(ref(o))}<small>${esc(customer(o))} · ${date(o.date)}</small></div>${status(o)}`);
let hits=[],searchTimer,queryIndex=0;
const findOrder=id=>db.orders.find(o=>o.id===id)||hits.find(o=>o.id===id);
function searchRemote(q=''){
 clearTimeout(searchTimer);
 const call=++queryIndex;
 const target=$('#matches');
 if(source==='sample'){target.innerHTML=searchRows(q);return}
 hits=[];target.innerHTML=searchRows(q,[])+`<small>${t('Searching orders…','অর্ডার খুঁজছি…')}</small>`;
 searchTimer=setTimeout(async()=>{
  try{
   const result=await get('/api/manage/search?q='+encodeURIComponent(q));
   if(call!==queryIndex||!target.isConnected)return;
   hits=result.orders.map(o=>({...o,id:o.ref}));
   target.innerHTML=searchRows(q,hits)+(result.more?`<small>${t('Showing the newest 8 orders. Refine your search.','সর্বশেষ ৮টি অর্ডার। আরও নির্দিষ্টভাবে খুঁজুন।')}</small>`:'');
  }catch{if(call===queryIndex&&target.isConnected)target.innerHTML=searchRows(q,[])+`<button class="btn" data-action="retrySearch">${t('Retry order search','আবার অর্ডার খুঁজুন')}</button>`}
 },180);
}
function searchRows(q='',remote){
 const check=s=>String(s).toLowerCase().includes(q.toLowerCase().trim());
 const products=source==='sample'?[]:db.items.filter(p=>check(p.name)||check(p.id)||check(p.bn)||check(p.en)||p.variants?.some(v=>check(v.sku))).map(p=>openRow('product',p.id,photo(p)+esc(p.name)));
 const orders=(remote||db.orders.filter(o=>check(ref(o))||check(customer(o))||o.lines.some(l=>check(lineName(l)))).slice(0,8)).map(orderLink);
 return [...products,...orders].join('')||empty();
}
function download(){
 const all=['overview','analytics'].includes(page);
 const orders=page==='orders'||all;
 const rows=all?stats.current:filtered();
 const header=orders?Object.values(cols):lists[page].filter(h=>h!==t('Action','কাজ'));
 if(manageable())header.push(page==='products'?'Stock':'Price');
 const data=rows.map(r=>{
  if(orders)return [ref(r),customer(r),new Date(r.date).toISOString(),payment(r),r.status==='cancelled'?r.status:r.fulfillment||r.status,r.total];
  if(page==='products')return [r.name,r.category,r.colors.length,r.status||stockState({available:stockFor(r)}),r.price,...(manageable()?[stockFor(r)]:[])];
  if(page==='customers')return [r.name,new Date(r.date).toISOString(),r.orders.length,r.total];
  if(page==='inventory')return [r.name,r.sku,stockState(r),r.available+r.held-r.branch,r.branch,r.held,r.available,...(manageable()?[r.price]:[])];
  return [r.code,promoValue(r),r.status,r.used];
 });
 const a=document.createElement('a');
 a.href=URL.createObjectURL(new Blob([csv([header,...data])],{type:'text/csv;charset=utf-8'}));
 a.download=`GiftifyBD-${source}-${page}.csv`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
}
function search(){
 show(t('Search','খুঁজুন'),`<input id="global" type="search" aria-label="${t('Search orders and products','অর্ডার ও পণ্য খুঁজুন')}" placeholder="${t('Order ID, customer or product','অর্ডার আইডি, ক্রেতা বা পণ্য')}"><div id="matches">${searchRows()}</div>`);
 $('#global').focus();searchRemote();
}
function alerts(){
 const todo=db.orders.filter(o=>o.status==='placed'),low=db.inventory.filter(r=>r.available<=5);
 show(t('Notifications','বিজ্ঞপ্তি'),`<h3>${states.placed} · ${num(todo.length)}</h3>${todo.map(orderLink).join('')}<hr>
 <h3>${levels.low} · ${num(low.length)}</h3>${low.map(r=>r.product?openRow('product',r.product,photo(product(r.product))+esc(r.name)+' · '+esc(r.color)+' ('+num(r.available)+')'):pair(esc(r.sku),num(r.available))).join('')}`);
}
document.addEventListener('click',async e=>{
 const el=e.target.closest('a,button');
 if(e.target===dialog&&e.clientX<dialog.getBoundingClientRect().left)dialog.close();
 if(!el||!db||el.closest('dialog.editor'))return;
 if(source==='store'&&el.hasAttribute('data-record'))return merchantUI.open(el.dataset.record,el.dataset.stock?1:Number(el.dataset.tab||0),el.dataset.stock);
 if(source==='store'&&el.hasAttribute('data-category'))return merchantUI.showCategory(el.dataset.category);
 if(el.matches('nav a,.brand a'))menu(false);
 if(el.matches('.skip')){e.preventDefault();main.focus();return}
 if(el.id==='menu')return menu(true);
 const {action,order,buyer,product,copy}=el.dataset;
 if(action==='close'||el.id==='shade'){if(dialog.open)dialog.close();else{menu(false);$('#menu').focus()}}
 if(order)return orderDetail(order);
 if(product&&source==='store')return productDetail(product);
 if(buyer){
  const b=buyers().find(x=>x.id===buyer)||{...db.customers.find(x=>x.id===buyer),orders:[],total:0};
  return show(esc(b.name),pair(pages.orders,num(b.orders.length))+pair(cols.total,money(b.total))+'<hr>'+b.orders.map(orderLink).join(''));
 }
 if(copy){try{await navigator.clipboard.writeText(copy);toast(t('Copied','কপি হয়েছে'))}catch{show(t('Copy code','কোড কপি করুন'),`<input readonly value="${esc(copy)}">`);$('dialog input').select()}}
 if(action==='logout'){await get('/api/logout',{method:'POST'});location.href='/dashboard/login';return} if(action==='search')search();
 if(action==='retrySearch')searchRemote($('#global').value);
 if(action==='alerts')alerts();
 if(action==='export')download();
 if(action==='refresh'){await load(source);if(!dialog.open)toast(t('Data refreshed','তথ্য হালনাগাদ হয়েছে'))}
 if(action==='next'||action==='previous'){offset+=action==='next'?12:-12;if(paged())load(source,true);else $('#results').innerHTML=results();scrollTo(0,0)}
});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!dialog.open&&!$('#shade').hidden){menu(false);$('#menu').focus()}
 if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'&&db&&!dialog.open){e.preventDefault();menu(false);search()}
});
document.addEventListener('change',e=>{
 const {id,value:v}=e.target;
 if(id==='mode'){hits=[];if(loading){e.target.value=source;return}e.target.disabled=true;load(v)}
 if(id==='days'){days=+v;render();$('#days').focus()}
 if(id==='metric'){metric=v;$('.chart').innerHTML=graph();$('#metric').focus()}
 if(id==='filter'||id==='sort'){if(id==='filter')filter=v;else sort=v;offset=0;if(paged())return load(source,true);$('#results').innerHTML=results()}
});
document.addEventListener('input',e=>{
 const {id,value:v}=e.target;
 if(id==='query'){offset=0;query=v;if(paged()){clearTimeout(debounce);debounce=setTimeout(()=>{if(paged())load(source,true)},250);return}$('#results').innerHTML=results()}
 if(id==='global')searchRemote(v);
 if(id==='inspect')inspect(+v);
});
document.addEventListener('pointermove',e=>{
 if(e.target.id!=='inspect')return;
 const rect=e.target.getBoundingClientRect();
 inspect(Math.max(0,Math.min(days-1,Math.round((e.clientX-rect.left)/rect.width*(days-1)))));
});
for(const event of ['pointerout','focusout'])document.addEventListener(event,e=>{
 if(e.target.id==='inspect'&&$('.tip'))$('.cursor').hidden=$('.tip').hidden=true;
});
window.addEventListener('hashchange',()=>{menu(false);clearTimeout(debounce);load(source)});
window.addEventListener('pageshow',e=>{if(e.persisted)load(source)});
matchMedia('(min-width:961px)').addEventListener('change',()=>menu(false));
main.innerHTML=empty(t('Loading…','লোড হচ্ছে…'));
load('store');
