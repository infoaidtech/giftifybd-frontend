'use strict';
// Build a single search index for both interfaces. Keep Bengali combining marks.
const giftDiscovery=(()=>{
 const terms={
  birthday:'birthday birthdays জন্মদিন জন্মদিনের জন্মদিনে জন্মদিনেরগিফট',
  anniversary:'anniversary anniversaries বার্ষিকী বিবাহবার্ষিকী বিবাহবার্ষিকীর বিবাহবার্ষিকীতে বিবাহবার্ষিকি',
  wedding:'wedding weddings marriage বিয়ে বিয়ের বিয়েতে বিবাহ বিবাহের',
  eid:'eid ঈদ ঈদের ঈদে ইদ ইদের',
  partner:'partner partners spouse wife husband girlfriend boyfriend সঙ্গী সঙ্গীর স্বামী স্বামীর স্ত্রী স্ত্রীর প্রিয়জন প্রিয়জনের',
  family:'family families parents mother father mum mom dad sister brother মা মার মায়ের বাবার বাবা পরিবার পরিবারের বোন বোনের ভাই ভাইয়ের',
  friend:'friend friends friendship বন্ধু বন্ধুর বান্ধবী বান্ধবীর',
  flowers:'flower flowers ফুল ফুলের তোড়া',
  cakes:'cake cakes কেক কেকের',
  fashion:'fashion jewellery jewelry গয়না পোশাক',
  home:'homeware homewares',toys:'toys toy পুতুল',
  boxes:'boxes box বক্স বাক্স হামপার hamper',
  chocolate:'chocolate chocolates চকলেট চকোলেট',
  saree:'sari saree sarees শাড়ি শাড়ী',
  mug:'mug mugs মগ',rose:'rose roses গোলাপ'
 };
 const tokens=s=>s.normalize('NFC').toLowerCase().replace(/[\u200c\u200d]/g,'').match(/[\p{L}\p{M}\p{N}]+/gu)||[];
 const aliases=new Map(Object.entries(terms).flatMap(([k,v])=>tokens(v).map(w=>[w,k])));
 const ignored=new Set(tokens('a an the of for to my his her him them gift gifts present presents গিফট গিফটের উপহার উপহারের জন্য একটি আমার তার জন্যে'));
 function words(text){
  return tokens(text).filter(w=>!ignored.has(w)).map(w=>aliases.get(w)||w);
 }
 function index(p,palette,info){
  return new Set(words([p.terms,...p.tags,info[1],...info[0].flatMap(c=>[c,...palette[c].slice(0,2)])].join(' ')));
 }
 function matches(entries,query){
  return query.every(w=>entries.has(w)||(w.length>=3&&[...entries].some(entry=>entry.startsWith(w))));
 }
 function rank(seed,ids,sales){
  return [...new Set([...seed,...ids])].sort((a,b)=>(sales[b]||0)-(sales[a]||0)).slice(0,seed.length);
 }
 // Both ends refer to a gift's selling price, before shipping and order-level coupons.
 function priceRange(products){
  const amounts=products.map(p=>p.price);
  const min=amounts.length?Math.min(...amounts):0,max=amounts.length?Math.max(...amounts):0;
  function parse(value){
   const raw=String(value).trim().replace(/^৳\s*/,'').replace(/[০-৯]/g,c=>c.charCodeAt(0)-2534);
   if(!/^(?:\d+|\d{1,3}(?:,\d{3})+)$/.test(raw))return null;
   const n=Number(raw.replaceAll(',',''));
   return Number.isSafeInteger(n)?n:null;
  }
  const clamp=n=>Math.max(min,Math.min(max,n));
  function read(params){
   const low=clamp(parse(params.get('minPrice'))??min);
   const high=clamp(parse(params.get('maxPrice'))??max);
   return low>high?{low:high,high:low}:{low,high};
  }
  function write(params,{low,high}){
   params.delete('minPrice');params.delete('maxPrice');
   if(low>min)params.set('minPrice',String(low));
   if(high<max)params.set('maxPrice',String(high));
  }
  function normalise(params){
   const value=read(params);
   const bands=params.getAll('budget');
   if(bands.length===1){
    const limits={budget:[min,999],mid:[1000,2000],high:[2001,max]}[bands[0]];
    if(limits){
     const low=Math.max(value.low,limits[0]),high=Math.min(value.high,limits[1]);
     if(low<=high){params.delete('budget');return write(params,{low,high})}
    }
   }
   write(params,value);
  }
  function move({low,high},side,n){
   return side==='low'?{low:Math.min(clamp(n),high),high}:{low,high:Math.max(clamp(n),low)};
  }
  const includes=({low,high},price)=>price>=low&&price<=high;
  return {min,max,parse,read,write,normalise,move,includes};
 }
 return {words,index,matches,rank,priceRange};
})();

export default giftDiscovery;
