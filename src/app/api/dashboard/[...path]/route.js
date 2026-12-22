import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { revalidatePath, revalidateTag } from 'next/cache'
import { admin, dashboardCatalog, dashboardOrders, login, pages, jsonPost } from '@/lib/dashboard-server'
export const runtime='nodejs'
const fail=(message,status=400)=>{throw Object.assign(Error(message),{status})}
const reply=data=>NextResponse.json(data,{headers:{'Cache-Control':'private, no-store'}})
export async function GET(request,{params}){try{
 const action=(await params).path.join('/'),url=new URL(request.url)
 if(action==='session')return reply(await admin('/admin/users/me'))
 if(action==='catalogue')return reply(await dashboardCatalog())
 if(action==='stock'){const c=await dashboardCatalog();return reply({stock:Object.fromEntries(c.data.products.flatMap(p=>p.variants.map(v=>[p.id+'.'+v.key,v.stock])))})}
 if(action==='orders'||action==='manage/orders'){let orders=await dashboardOrders();const q=(url.searchParams.get('q')||'').toLowerCase();if(q)orders=orders.filter(o=>[o.id,o.display,o.name,o.email].join(' ').toLowerCase().includes(q));const status=url.searchParams.get('status');if(status)orders=orders.filter(o=>o.status===status);orders.sort((a,b)=>url.searchParams.get('sort')==='amount'?b.total-a.total:b.date-a.date);const start=Math.max(0,Number(url.searchParams.get('start'))||0),size=action==='orders'?100:12;return reply({orders:orders.slice(start,start+size),count:orders.length,more:start+size<orders.length})}
 if(action==='customers'){const [rows,orders]=await Promise.all([pages('/admin/customers','customers'),dashboardOrders()]);return reply({customers:rows.map(c=>({id:c.id,name:[c.first_name,c.last_name].filter(Boolean).join(' ')||c.email,email:c.email,date:Date.parse(c.created_at),orders:orders.filter(o=>o.customer===c.id).map(o=>o.id),total:orders.filter(o=>o.customer===c.id).reduce((n,o)=>n+o.total,0)}))})}
 if(action==='promotions'){const rows=await pages('/admin/promotions?fields=*,*application_method','promotions');return reply({promotions:rows.map(p=>({id:p.id,code:p.code,type:p.application_method?.type,value:p.application_method?.value,status:p.status,used:p.used||0}))})}
 if(action==='manage/search'){const [c,orders]=await Promise.all([dashboardCatalog(),dashboardOrders()]),q=(url.searchParams.get('q')||'').toLowerCase();return reply({products:c.data.products.filter(p=>[p.en,p.bn,...p.variants.map(v=>v.sku)].join(' ').toLowerCase().includes(q)).slice(0,20),orders:orders.filter(o=>[o.id,o.display,o.name,o.email].join(' ').toLowerCase().includes(q)).slice(0,20)})}
 fail('Unknown dashboard endpoint',404)
 }catch(e){return NextResponse.json({error:e.message},{status:e.status||500,headers:{'Cache-Control':'no-store'}})}}
export async function POST(request,{params}){try{
 const expected=new URL(process.env.STOREFRONT_URL||request.url).origin
 if(request.headers.get('origin')!==expected)fail('Invalid request origin',403)
 const action=(await params).path.join('/')
 if(action==='login'){const body=await request.json();if(typeof body.email!=='string'||typeof body.password!=='string'||body.email.length>254||body.password.length>128)fail('Invalid credentials');return reply(await login(body.email,body.password))}
 if(action==='logout'){(await cookies()).delete('giftify_admin');(await cookies()).delete('connect.sid');return reply({ok:true})}
 await admin('/admin/users/me')
 if(action==='media'){const type=request.headers.get('content-type')||'';if(!['image/jpeg','image/png','image/webp'].includes(type))fail('Only JPEG, PNG and WebP product images are supported');const data=await request.arrayBuffer();if(data.byteLength>10*1024*1024)fail('Image exceeds 10 MB');const bytes=new Uint8Array(data);const ascii=(start,end)=>String.fromCharCode(...bytes.slice(start,end));const valid=type==='image/png'?ascii(0,8)==='\x89PNG\r\n\x1a\n':type==='image/jpeg'?bytes[0]===255&&bytes[1]===216&&bytes[2]===255:ascii(0,4)==='RIFF'&&ascii(8,12)==='WEBP';if(!valid)fail('Image contents do not match the selected file type');const form=new FormData();form.append('files',new Blob([data],{type}),'product.'+({ 'image/jpeg':'jpg','image/png':'png','image/webp':'webp' }[type]));const result=await admin('/admin/uploads',{method:'POST',body:form});let url=result.files[0].url;if(process.env.NODE_ENV==='production'&&url.startsWith('http://localhost:9000/media/'))url=expected+'/medusa/media/'+url.split('/media/')[1];if(!url.startsWith(expected+'/medusa/media/public-images/')&&!url.startsWith('http://localhost:9000/media/public-images/'))fail('Unexpected uploaded image URL',502);return reply({url,id:result.files[0].id})}
 if(action==='discard')return reply({ok:true}) // Retain shared uploads; never delete another product's media.
 if(action==='settle')fail('Live payments and manual payment settlement are disabled',409)
 if(action==='status')fail('Use an actual shipment workflow; no simulated order status is saved',409)
 if(action==='catalogue'){
  const body=await request.json(),before=await dashboardCatalog(),input=body.data
  if(body.revision!==before.revision)fail('CONFLICT',409)
  if(!input||!Array.isArray(input.products)||!Array.isArray(input.categories)||input.products.length>250||input.categories.length>100)fail('Invalid catalogue')
  const parents=new Map(input.categories.map(c=>[c.id,c.parent]))
  if(!input.categories.length||new Set(input.categories.map(c=>c.id)).size!==input.categories.length)fail('Keep at least one category with unique IDs')
  for(const c of input.categories){const seen=new Set([c.id]);let parent=c.parent;while(parent){if(seen.has(parent)||!parents.has(parent))fail('Choose a parent without a category cycle');seen.add(parent);parent=parents.get(parent)}}
  for(const p of input.products){if(!Array.isArray(p.variants)||!Array.isArray(p.images)||!Array.isArray(p.categories)||p.axes?.length>3)fail('Invalid product structure');if(p.variants.some(v=>v.image&&!p.images.includes(v.image)))fail('Choose a variant image from this product gallery');if(p.axes?.some(a=>!a.name?.trim()||a.name.length>32)||new Set(p.axes?.map(a=>a.name)).size!==p.axes?.length&&p.axes?.length)fail('Use unique product option names')}
  const ids=new Map(before.data.categories.map(c=>[c.id,c.id]))
  for(const c of input.categories){if(typeof c.en!=='string'||!c.en.trim()||c.en.length>64)fail('Invalid category');const old=before.data.categories.find(x=>x.id===c.id);if(!old){const result=await admin('/admin/product-categories',jsonPost({name:c.en,metadata:{giftify:true,title_bn:c.bn||''},parent_category_id:ids.get(c.parent)||null,is_active:true,is_internal:false}));ids.set(c.id,result.product_category.id)}else if(JSON.stringify(c)!==JSON.stringify(old))await admin('/admin/product-categories/'+c.id,jsonPost({name:c.en,metadata:{giftify:true,title_bn:c.bn||''},parent_category_id:ids.get(c.parent)||null,description:c.description||''}))}
  for(const c of before.data.categories.filter(c=>!input.categories.some(x=>x.id===c.id))){if(before.data.products.some(p=>p.category===c.id||p.categories.includes(c.id)))fail('Category is in use');await admin('/admin/product-categories/'+c.id,{method:'DELETE'})}
  for(const p of input.products){const old=before.data.products.find(x=>x.id===p.id);if(old&&JSON.stringify(p)===JSON.stringify(old))continue
   if(typeof p.en!=='string'||!p.en.trim()||p.en.length>100||!Array.isArray(p.variants)||!p.variants.length||p.variants.length>40||!['draft','published'].includes(p.status))fail('Invalid product')
   for(const v of p.variants)if(!Number.isInteger(v.price)||v.price<0||!Number.isInteger(v.primary??v.stock)||(v.primary??v.stock)<0||typeof v.en!=='string'||!v.en.trim())fail('Invalid variant')
   const allowedOrigin=new URL(expected).origin
   if(!Array.isArray(p.images)||p.images.length>10||p.images.some(u=>{try{return ![allowedOrigin,new URL(process.env.MEDUSA_BACKEND_URL||'http://localhost:9000').origin,...before.data.products.flatMap(p=>p.images).map(x=>new URL(x).origin)].includes(new URL(u).origin)||!new URL(u).pathname.includes('/media/public-images/')}catch{return true}}))fail('Choose product images uploaded to this store')
   const metadata={giftify:true,title_bn:p.bn||'',description_bn:p.descBn||'',local_only:p.local===true,giftify_seo:p.seo||{}}
   let savedId=old?.id
   const common={title:p.en,handle:p.handle||p.slug||p.en.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,''),description:p.desc||'',status:p.status,thumbnail:p.images[0]||null,images:p.images.map(url=>({url})),categories:[p.category,...(p.categories||[])].map(id=>({id:ids.get(id)})).filter(c=>c.id),metadata}
   if(!savedId){const profiles=await admin('/admin/shipping-profiles');const salesChannel=before.store?.default_sales_channel_id;if(!salesChannel)fail('Default sales channel is not configured');const result=await admin('/admin/products',jsonPost({...common,shipping_profile_id:profiles.shipping_profiles[0].id,sales_channels:[{id:salesChannel}],options:p.axes?.length?p.axes.map(a=>({title:a.name,values:[...new Set(p.variants.map(v=>v.options?.[a.name]||(p.axes.length===1?v.en:'')))]})): [{title:'Variant',values:p.variants.map(v=>v.en)}],variants:p.variants.map((v,i)=>({title:v.en,sku:v.sku,variant_rank:i,manage_inventory:true,prices:[{currency_code:'bdt',amount:v.price}],options:p.axes?.length?Object.fromEntries(p.axes.map(a=>[a.name,v.options?.[a.name]||v.en])):{Variant:v.en},metadata:{image_url:v.image||'',title_en:v.en,title_bn:v.bn||'',hex:v.hex||'#bc164f'}}))}));savedId=result.product.id}
   else {
    const current=await admin('/admin/products/'+savedId+'?fields=*variants,*variants.prices,*variants.options,*variants.options.option,*options,*options.values,metadata')
    const axes=p.axes?.length?p.axes:[{name:'Variant'}]
    const remove=current.product.options.filter(o=>!axes.some(a=>a.name===o.title)).map(o=>o.id);if(remove.length)await admin('/admin/products/'+savedId+'/options/batch',jsonPost({remove}))
    for(const axis of axes){const native=current.product.options.find(o=>o.title===axis.name);const values=[...new Set(p.variants.map(v=>v.options?.[axis.name]||current.product.variants.find(x=>x.id===v.key)?.options?.find(o=>o.option?.title===axis.name)?.value||(axes.length===1?v.en:'')).filter(Boolean))];if(!values.length)fail('Enter values for each product option');if(native){const add=values.filter(value=>!native.values?.some(v=>v.value===value));if(add.length)await admin('/admin/products/'+savedId+'/options/batch',jsonPost({update:[{product_option_id:native.id,add:add.map(value=>({value}))}]}))}else {const global=await admin('/admin/product-options?title='+encodeURIComponent(axis.name)+'&fields=*,*values');const shared=global.product_options.find(o=>o.title===axis.name);await admin('/admin/products/'+savedId+'/options/batch',jsonPost(shared?{add:[shared.id],update:[{product_option_id:shared.id,add:values.filter(value=>!shared.values?.some(v=>v.value===value)).map(value=>({value}))}]}:{add:[{title:axis.name,values}]}))}}
    await admin('/admin/products/'+savedId,jsonPost({...common,metadata:{...current.product.metadata,...metadata}}))
    for(const v of p.variants){const prior=old.variants.find(x=>x.key===v.key);const native=current.product.variants.find(x=>x.id===v.key);const options=Object.fromEntries(axes.map(a=>[a.name,v.options?.[a.name]||native?.options?.find(o=>o.option?.title===a.name)?.value||v.en]));const variantBody={title:v.en,sku:v.sku,variant_rank:p.variants.indexOf(v),prices:[{currency_code:'bdt',amount:v.price}],options,metadata:{image_url:v.image||'',title_en:v.en,title_bn:v.bn||'',hex:v.hex||'#bc164f'}};if(prior)await admin('/admin/products/'+savedId+'/variants/'+v.key,jsonPost(variantBody));else await admin('/admin/products/'+savedId+'/variants',jsonPost({...variantBody,manage_inventory:true}));}
    for(const prior of old.variants.filter(v=>!p.variants.some(x=>x.key===v.key)))await admin('/admin/products/'+savedId+'/variants/'+prior.key,{method:'DELETE'})
   }
   const refreshed=await admin('/admin/products/'+savedId+'?fields=*variants,*variants.inventory_items')
   for(const v of p.variants){const native=refreshed.product.variants.find(x=>x.id===v.key||x.sku===v.sku);const inv=native?.inventory_items?.[0]?.inventory_item_id;if(!inv)continue;const prior=old?.variants.find(x=>x.key===v.key);if(prior&&(v.primary??v.stock)===prior.primary&&(v.branch||0)===prior.branch)continue;const inventory=await admin('/admin/inventory-items/'+inv+'?fields=*location_levels');const locations=before.locations.slice().sort((a,b)=>Number(b.name.toLowerCase().includes('giftify'))-Number(a.name.toLowerCase().includes('giftify')));for(let i=0;i<Math.min(2,locations.length);i++){const loc=locations[i];const stocked=i===0?(v.primary??v.stock):(v.branch||0);const level=inventory.inventory_item.location_levels?.find(l=>l.location_id===loc.id);if(level)await admin('/admin/inventory-items/'+inv+'/location-levels/'+loc.id,jsonPost({stocked_quantity:stocked}));else if(stocked>0)await admin('/admin/inventory-items/'+inv+'/location-levels',jsonPost({location_id:loc.id,stocked_quantity:stocked}));}}

  }
  revalidateTag('giftify-catalog', { expire: 0 })
  revalidatePath('/[lang]', 'layout')
  return reply(await dashboardCatalog())
 }
 fail('Unknown dashboard operation',404)
 }catch(e){return NextResponse.json({error:e.message},{status:e.status||500,headers:{'Cache-Control':'no-store'}})}}
