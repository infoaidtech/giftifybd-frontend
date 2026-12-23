// Dashboard models use whole BDT and Dhaka calendar days.
export const DAY=86400000, dhakaDay=date=>Math.floor((Number(date)+6*3600000)/DAY);
export function paymentSummary(orders,days,now=Date.now()){
 const today=dhakaDay(now),seen=new Set();let captured=0,refunded=0;
 for(const order of orders)for(const event of order.events||[]){
  const day=dhakaDay(event.at),amount=Number(event.amount);
  if(!Number.isFinite(day)||!Number.isFinite(amount)||day<=today-days||day>today)continue;
  if(event.id&&seen.has(event.id))continue;
  if(event.id)seen.add(event.id);
  if(amount>0)captured+=amount;else refunded-=amount;
 }
 return {captured,refunded,net:captured-refunded};
}
export function inventoryLocationLabels(locations=[],t=en=>en){
 const first=locations.find(l=>l.name.toLowerCase().includes('giftify'))||locations[0];
 const rest=locations.filter(l=>l.id!==first?.id);
 return {primary:first?.name||t('Primary location (not configured)','প্রধান স্থান (নির্ধারিত নয়)'),
  additional:rest.length===1?rest[0].name:rest.length?t('Other locations','অন্যান্য স্থান'):t('Additional location (not configured)','অতিরিক্ত স্থান (নির্ধারিত নয়)'),
  hasPrimary:!!first,hasAdditional:!!rest.length};
}
export function report(orders,days,now=Date.now()){
 const last=dhakaDay(now);
 const series=Array.from({length:days*2},(_,i)=>({day:last-2*days+1+i,sales:0,orders:0,units:0,buyers:new Set()}));
 const current=[],prior=[],top=new Map();
 for(const row of orders){
  const age=last-dhakaDay(row.date);
  if(age<0||age>=series.length)continue;
  (age<days?current:prior).push(row);
  if(row.status==='cancelled')continue;
  const bin=series[series.length-1-age];
  bin.sales+=row.total;bin.orders++;bin.units+=row.lines.reduce((n,l)=>n+l.qty,0);
  if(row.customer)bin.buyers.add(row.customer);
  if(age>=days)continue;
  for(const line of row.lines){
   const rec=top.get(line.id)||{id:line.id,name:line.name,units:0,value:0};
   rec.units+=line.qty;rec.value+=line.qty*line.price;top.set(line.id,rec);
  }
 }
 const summarize=rows=>{
  const valid=rows.filter(r=>r.status!=='cancelled');
  const sales=valid.reduce((sum,r)=>sum+r.total,0);
  return {sales,units:valid.reduce((n,r)=>n+r.lines.reduce((m,l)=>m+l.qty,0),0),orders:valid.length,average:valid.length?sales/valid.length:0,customers:new Set(valid.map(r=>r.customer).filter(Boolean)).size};
 };
 return {current,stats:summarize(current),prev:summarize(prior),
  series:series.map(r=>({...r,customers:r.buyers.size,average:r.orders?r.sales/r.orders:0})),
  top:[...top.values()].sort((a,b)=>b.units-a.units||b.value-a.value)};
}
export async function storeData(get){
 const {stock}=await get('/api/stock');
 const orders=[];
 for(let start=0;;){
  const batch=await get('/api/orders?start='+start);
  orders.push(...batch.orders.map(o=>({...o,id:o.ref})));
  if(!batch.more)break;
  if(!batch.orders.length)throw Error('Missing page');
  start+=batch.orders.length;
 }
 return {stock,orders:[...new Map(orders.map(x=>[x.id,x])).values()]};
}
export function csv(rows){
 return '\uFEFF'+rows.map(row=>row.map(value=>{
  let s=String(value??'');
  if(typeof value==='string'&&/^[\s]*[=+@-]/.test(s))s="'"+s;
  return '"'+s.replaceAll('"','""')+'"';
 }).join(',')).join('\r\n');
}
