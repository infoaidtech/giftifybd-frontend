/* eslint-disable @typescript-eslint/no-require-imports -- Node CommonJS verification utility. */
const assert = require('node:assert/strict')
const fetch=(url,options={})=>globalThis.fetch(url,{...options,signal:AbortSignal.timeout(20000)})
const base='http://localhost:3000'
let cookie=''
async function req(action,body,origin=base){const response=await fetch(base+'/api/shop/'+action,{method:body===undefined?'GET':'POST',headers:{'Content-Type':'application/json',Origin:origin,Cookie:cookie},...(body===undefined?{}:{body:JSON.stringify(body)})});for(const c of response.headers.getSetCookie()) {const pair=c.split(';')[0];const name=pair.split('=')[0];cookie=cookie.split('; ').filter(x=>x&&!x.startsWith(name+'=')).concat(pair).join('; ')}return{status:response.status,data:await response.json(),headers:response.headers}}
async function main(){
 const home=await fetch(base+'/en');assert.equal(home.status,200);const html=await home.text();assert.match(html,/A little box,/);assert.match(html,/Rose (?:&amp;|&) Chocolate Gift Box/,"Product name must be rendered in HTML");assert.match(html,/noindex/)
 const bn=await fetch(base+'/bn');assert.equal(bn.status,200);assert.match(await bn.text(),/উপহার/)
 const regs=await(await fetch('http://localhost:9000/store/regions',{headers:{'x-publishable-api-key':process.env.MEDUSA_PUBLISHABLE_KEY}})).json();const region=regs.regions.find(r=>r.currency_code==='bdt');assert.ok(region)
 const catalog=await(await fetch('http://localhost:9000/store/products?limit=100&region_id='+region.id+'&fields=id,handle,variants.id,*variants.calculated_price',{headers:{'x-publishable-api-key':process.env.MEDUSA_PUBLISHABLE_KEY}})).json();const product=catalog.products.find(p=>p.handle==='hand-painted-heart-mug');assert.ok(product)
 assert.equal((await req('add',{variant_id:product.variants[0].id,quantity:1},'https://foreign.example')).status,403)
 assert.equal((await req('orders')).status,401)
 assert.equal((await req('add',{variant_id:product.variants[0].id,quantity:1,note:'Test gift note'})).status,200)
 let r=await req('cart');assert.equal(r.status,200);assert.ok(r.headers.get('cache-control').includes('no-store'));assert.equal(r.data.cart.items.length,1);assert.equal(r.data.cart.total,490);const item=r.data.cart.items[0]
 assert.equal((await req('quantity',{item_id:item.id,quantity:2})).status,200)
 r=await req('cart');assert.equal(r.data.cart.total,980)
 assert.equal((await req('quantity',{item_id:item.id,quantity:-1})).status,400)
 assert.equal((await req('delivery',{area:1})).status,400,'Unsupported delivery rejected')
 r=await req('delivery',{email:'giftify-test@example.invalid',first_name:'Preview',last_name:'Customer',address_1:'Fictional test address',postal_code:'1200',phone:'00000000000',area:0});assert.equal(r.status,200,JSON.stringify(r.data));assert.ok(r.data.shipping_options.length)
 assert.equal((await req('shipping',{option_id:r.data.shipping_options[0].id})).status,200)
 r=await req('cart');assert.equal(r.data.cart.total,1060);assert.equal(r.data.cart.metadata.terms_accepted,false,'Calculating shipping must not fabricate consent')
 r=await req('payment',{provider_id:'pp_aidly_bkash'});assert.notEqual(r.status,200)
 assert.equal((await req('complete',{})).status,400)
 assert.equal((await req('quantity',{item_id:item.id,quantity:0})).status,200)
 assert.equal((await req('cart')).data.cart.items.length,0)
 const email=`giftify-smoke-${Date.now()}@example.invalid`
 const password=require('node:crypto').randomBytes(24).toString('base64url')
 let customerId
 try {
  r=await req('register',{email,password,first_name:'Preview test'});assert.equal(r.status,200,'Customer registration')
  r=await req('account');assert.equal(r.status,200,'Customer session');customerId=r.data.customer.id;assert.equal(r.data.customer.email,email);assert.equal((await req('cart')).data.cart.customer_id,customerId,'Existing guest cart transfers on sign-in')
  r=await req('add',{variant_id:product.variants[0].id,quantity:1});assert.equal(r.status,200)
  const authenticatedItem=r.data.cart.items[0]
  try {
   r=await req('payment',{provider_id:'pp_aidly_bkash',terms:true,expected_total:490})
   assert.equal(r.status,409,'Authenticated payment stays disabled')
   assert.match(r.data.error,/Payments are not live/)
  } finally { assert.equal((await req('quantity',{item_id:authenticatedItem.id,quantity:0})).status,200) }
  assert.equal((await req('orders')).status,200,'Private customer orders')
  assert.equal((await req('logout',{})).status,200)
  assert.equal((await req('orders')).status,401,'Logout revokes storefront access')
  assert.equal((await req('login',{email,password})).status,200,'Customer login')
  await req('logout',{})
 } finally {
  if(customerId){const login=await(await fetch('http://localhost:9000/auth/user/emailpass',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:process.env.ADMIN_EMAIL,password:process.env.ADMIN_PASSWORD})})).json();assert.ok(login.token,'Admin cleanup login');const deleted=await fetch('http://localhost:9000/admin/customers/'+customerId,{method:'DELETE',headers:{Authorization:`Bearer ${login.token}`}});assert.ok(deleted.ok,'Remove test customer')}
 }
 console.log(JSON.stringify({englishHTML:true,banglaHTML:true,previewNoindex:true,csrf:true,privateOrders:true,medusaCart:true,quantity:true,delivery:true,serverTotals:true,paymentFailsClosed:true,testCartEmptied:true,customerRegistration:true,customerLogin:true,customerOrders:true,logout:true,testCustomerRemoved:true}))
}
main().catch(e=>{console.error(e.message);process.exit(1)})
