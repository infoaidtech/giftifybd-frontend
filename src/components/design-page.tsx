/* eslint-disable @next/next/no-css-tags -- The supplied v15 styles are loaded unchanged. */
import templates from '@/design/v15/templates.json'
import { publicCatalog } from '@/lib/catalog-view'
import type { Lang } from '@/lib/types'
import DesignRuntime from './design-runtime'
import { load } from 'cheerio'
import { notFound } from 'next/navigation'
const encode=(v:unknown)=>JSON.stringify(v).replaceAll('<','\\u003c')
export default async function DesignPage({lang,page='index.html',initialAction='',query={},info,accountForm=false}:{lang:Lang;page?:string;initialAction?:string;query?:Record<string,string|string[]|undefined>;info?:{title:string;description:string};accountForm?:boolean}){
 const catalog=await publicCatalog(),bn=lang==='bn',t=(en:string,bd:string)=>bn?bd:en,local=(p:{en:string;bn:string})=>bn?p.bn:p.en
 const productHandle=page.startsWith('products/')?page.split('/')[1]:''
 const active=productHandle?catalog.find(p=>p.handle===productHandle):undefined
 if(productHandle&&!active)notFound()
 const name=(bn?'bn/':'')+page
 const template=templates[name as keyof typeof templates]||(productHandle?templates[(bn?'bn/':'')+'products/rose-chocolate-gift-box/index.html' as keyof typeof templates]:undefined)
 if(!template)notFound()
 const $=load(template.body,null,false),root='/'+lang+'/'
 $('script[src]').remove();$('script[type="application/ld+json"]').remove()
 const money=(v:number)=>'৳'+v.toLocaleString(bn?'bn-BD':'en-US')
 const categories=Object.fromEntries(catalog.flatMap(p=>p.categories.map(c=>[c.id,local(c)])))
 if(!Object.keys(categories).length)categories.gifts=t('Gifts','উপহার')
 const category=(p:typeof catalog[number])=>p.categories[0]?.id||'gifts'
 const labels=Object.fromEntries(catalog.flatMap(p=>p.variants.map(v=>[v.id,[v.en,v.bn,v.hex]])))
 const details=Object.fromEntries(catalog.map(p=>[p.id,[p.variants.map(v=>v.id),category(p),[],[],[],p.local]]))
 const order=catalog.map(p=>p.id),collections={'featured':order.slice(0,4),'new-arrivals':order.slice(0,4),'best-sellers':[]}
 const rows=catalog.map(p=>[p.id,p.handle,p.variants[0]?.price||0,p.en,p.bn,p.desc,p.descBn,[...p.tags,...p.categories.map(c=>local(c))].join(' '),''])
 $('#catalog').text(encode(rows));$('#extra').text(encode([labels,details,collections,{}]))
 $('.rating,.saleTag,.saveTag,.lineSaving,.offerPrices del,#salesNote,#rankNote').remove()
 const first=$('article[data-key]').first().clone()
 const swatches=(p:typeof catalog[number],full=false)=>p.variants.map((v,i)=>`<button type="button" data-col="${v.id}" aria-pressed="${i===0}" aria-label="${local(v).replaceAll('"','&quot;')}"><span style="background:${/^#[a-f0-9]{6}$/i.test(v.hex)?v.hex:'#bc164f'}"></span>${full?$('<span>').text(local(v)).html():''}</button>`).join('')
 const card=(p:typeof catalog[number])=>{const el=first.clone();el.attr('data-key',p.id).attr('data-scene','0').removeAttr('hidden');el.find('a').first().attr('href',root+'products/'+p.handle+'/').attr('aria-label',local(p)+' '+money(p.variants[0]?.price||0));el.find('img').first().attr('src',p.images[0]||'/assets/raspberry-icon.svg').attr('alt',p.seo[bn?'altBn':'alt']||p.seo.alt||local(p));el.find('h3').text(local(p));el.find('.cardMeta>span').first().text(categories[category(p)]);el.find('.rating,.saleTag,del,.saveTag').remove();el.find('.nowPrice').text(money(p.variants[0]?.price||0));el.find('.swatches').html(swatches(p));el.find('[data-add]').attr('data-add',p.id).attr('aria-label',t('Add to bag','ব্যাগে রাখুন')+' · '+local(p));el.find('[data-fav]').attr('data-fav',p.id).attr('aria-label',t('Save ','পছন্দে রাখুন ')+local(p));el.find('.localTag').toggleClass('hidden',!p.local);if(!p.local)el.find('.localTag,.switchArea').remove();return $.html(el)}
 const q=new URLSearchParams();for(const[k,v]of Object.entries(query))for(const value of Array.isArray(v)?v:v?[v]:[])q.append(k,value)
 const visible=catalog.filter(p=>{const price=p.variants[0]?.price||0,terms=[p.en,p.bn,p.desc,...p.tags,...p.categories.map(local)].join(' ').toLowerCase();return(!q.get('q')||terms.includes(q.get('q')!.toLowerCase()))&&(!q.get('minPrice')||price>=Number(q.get('minPrice')))&&(!q.get('maxPrice')||price<=Number(q.get('maxPrice')))&&(!q.get('type')||category(p)===q.get('type'))&&['occ','who'].every(k=>!q.get(k)||p.tags.includes(q.get(k)!))})
 if(q.get('sort'))visible.sort((a,b)=>(q.get('sort')==='high'?-1:1)*((a.variants[0]?.price||0)-(b.variants[0]?.price||0)))
 if($('#grid').length){$('#grid').html(visible.map(p=>card(p)).join(''));$('#matches').text(visible.length+t(' gifts','টি উপহার'))}
 for(const id of ['best-sellers','new-arrivals']){const grid=$('#'+id+' .grid');if(grid.length)grid.html((id==='best-sellers'?catalog:catalog.slice().reverse()).slice(0,4).map(p=>card(p)).join(''));if(id==='best-sellers')$('#'+id+' h2').text(t('Featured gifts','বাছাই করা উপহার'))}
 $('.related .grid').html(catalog.filter(p=>p.id!==active?.id).slice(0,4).map(p=>card(p)).join(''))
 // Replace design-only navigation category rows with database categories.
 $('nav a[href*="?filter="]').each((_,e)=>{$(e).remove()})
 const group=$('nav .dropdown').first();if(group.length)group.append(Object.entries(categories).map(([id,label])=>`<a href="${root}shop/?type=${id}">${$('<span>').text(label).html()}</a>`).join(''))
 if(active){const p=active;$('.info').attr('data-key',p.id);$('.crumb span,h1').text(local(p));$('.info>p').first().text(bn?p.descBn:p.desc);$('.detail [data-add]').attr('data-add',p.id);$('.detail [data-buy]').attr('data-buy',p.id);$('.visual [data-fav]').attr('data-fav',p.id);$('.info #variants .swatches').html(swatches(p,true));$('.info .price').text(money(p.variants[0]?.price||0));$('#heroImg').attr('src',p.images[0]||'/assets/raspberry-icon.svg').attr('alt',p.seo[bn?'altBn':'alt']||p.seo.alt||local(p));$('[data-slide]').each((i,e)=>{if(i>=p.images.length){$(e).attr('hidden','');return}$(e).find('img').attr('src',p.images[i]).attr('alt',p.seo['alt'+(i||'')+(bn?'Bn':'')]||p.seo['alt'+(i||'')]||local(p))});$('video').removeAttr('src');$('.thumbs').addClass('managed').html(p.images.map((url,i)=>{const btn=$('<button>').attr('data-slide',String(i)).attr('aria-label',t('Image ','ছবি ')+(i+1));btn.append($('<img>').attr('src',url).attr('alt',''));return $.html(btn)}).join('')+'<small id="caption"></small>');$('.info dl>div').slice(0,2).each((i,e)=>{$(e).find('dd').text((i?(p.seo['contents'+(bn?'Bn':'')]||p.seo.contents):p.seo.dimensions)||'—')});$('.info details:not(.note)').each((i,e)=>{const text=['contents','care','preparation'].map(k=>p.seo[k+(bn?'Bn':'')]||p.seo[k])[i]||t('Product details will be provided by the store.','দোকান থেকে পণ্যের তথ্য দেওয়া হবে।');$(e).find('p,ul').first().text(text)});$('.info #sku').text(p.variants[0]?.sku||'');$('.localTag').text(p.local?t('Dhaka city only','শুধু ঢাকা শহরে'):t('Check delivery at checkout','চেকআউটে ডেলিভারি দেখুন'))}
 $('a[href],form[action]').each((_,e)=>{for(const attr of ['href','action']){const raw=$(e).attr(attr);if(!raw?.startsWith('/'))continue;if(/^\/(bn\/|en\/)?dashboard\//.test(raw)){$(e).attr(attr,'/dashboard'+(bn?'?lang=bn':''));continue}if(raw.startsWith('/assets/')||raw.startsWith('/en/'))continue;const target=raw.startsWith('/bn/')?'/bn/'+raw.slice(4):root+raw.slice(1);$(e).attr(attr,target)}})
 // No demo discounts, ratings, order simulations or unsupported delivery promises.
 let body=$.html().replaceAll('Delivery across Bangladesh','Delivery available in Dhaka').replaceAll('সারা বাংলাদেশে ডেলিভারি','ঢাকায় ডেলিভারি').replaceAll('Cash on delivery, bKash or Nagad','bKash, Nagad or SSLCommerz · Payments disabled').replaceAll('ক্যাশ অন ডেলিভারি, বিকাশ অথবা নগদ','পেমেন্ট বন্ধ').replaceAll('Cash on delivery','Payments disabled').replaceAll('ক্যাশ অন ডেলিভারি','পেমেন্ট বন্ধ')
 if(info){$('main').html(`<div class="historyTitle"><h1></h1></div><p class="intro"></p>`);$('main h1').text(info.title);$('main .intro').text(info.description);body=$.html()}
 const medusa=catalog.map(p=>({id:p.id,handle:p.handle,key:p.id,thumbnail:p.images[0],images:p.images.map(url=>({url})),variants:catalogRawVariants(p)}))
 return <>{accountForm&&<link rel="stylesheet" href="/v10/account.css"/>}<div id="giftify-design" lang={lang} data-page={active?.id||''} data-action={initialAction} dangerouslySetInnerHTML={{__html:body}}/><script id="medusa-catalog" type="application/json" dangerouslySetInnerHTML={{__html:encode(medusa)}}/><script id="giftify-categories" type="application/json" dangerouslySetInnerHTML={{__html:encode(categories)}}/><DesignRuntime lang={lang} accountForm={accountForm}/></>
}
function catalogRawVariants(p:Awaited<ReturnType<typeof publicCatalog>>[number]){return p.variants.map(v=>({id:v.id,title:v.id,sku:v.sku,thumbnail:v.image,inventory_quantity:v.stock,manage_inventory:true,calculated_price:{calculated_amount:v.price,currency_code:'bdt'}}))}
