/* eslint-disable @typescript-eslint/no-require-imports -- Node-only regression checks. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),{pathToFileURL}=require('node:url')
const repo=path.resolve(__dirname,'..'),app=fs.existsSync(path.join(repo,'storefront/package.json'))?path.join(repo,'storefront'):repo
const tests=[]
function check(name,fn){fn();tests.push(name)}
;(async()=>{
 const source=fs.readFileSync(path.join(app,'src/design/v10/cart-totals.js'),'utf8')
 const totals=cart=>JSON.parse(JSON.stringify(vm.runInNewContext(source+';cartTotals(cart)',{cart})))
 check('Shipping is not included twice in merchandise subtotal',()=>assert.deepEqual(totals({items:[{quantity:2,unit_price:490}],item_subtotal:980,subtotal:1060,shipping_subtotal:80,shipping_total:80,total:1060}),{subtotal:980,shipping:80,vat:0,discount:0,total:1060}))
 check('Tax and discount rows reconcile without counting shipping tax twice',()=>{const r=totals({item_subtotal:1000,shipping_subtotal:100,shipping_total:110,subtotal:1100,tax_total:100,discount_total:100,total:1100});assert.equal(r.subtotal+r.shipping+r.vat-r.discount,r.total);assert.equal(r.shipping,100)})
 check('Missing aggregate item subtotal uses the actual cart lines',()=>assert.equal(totals({items:[{quantity:2,unit_price:490}],subtotal:1060,shipping_total:80,total:1060}).subtotal,980))
 const {orderPaymentEvents}=await import(pathToFileURL(path.join(app,'src/lib/dashboard-order-events.js')).href)
 const {paymentSummary,inventoryLocationLabels}=await import(pathToFileURL(path.join(app,'public/v15-dashboard/dashboard-model.js')).href)
 const capture={id:'cap_1',amount:1060,created_at:'2026-12-22T18:01:00Z'}
 const refund={id:'ref_1',amount:200,created_at:'2026-12-23T08:00:00Z',status:'succeeded'}
 const collection={payments:[{id:'pay_1',captures:[capture],refunds:[refund,{...refund,id:'ref_pending',status:'pending'},{...refund,id:'ref_failed',status:'failed'}]}]}
 let events
 check('Only persisted captures and successful refunds become events',()=>{events=orderPaymentEvents([collection]);assert.equal(events.length,2);assert.equal(events[0].amount,1060);assert.equal(events[1].amount,-200)})
 check('Repeated expanded payment records cannot double-count money',()=>assert.equal(orderPaymentEvents([collection,collection]).length,2))
 check('Deleted capture/refund records are excluded',()=>assert.equal(orderPaymentEvents([{payments:[{captures:[{...capture,deleted_at:'2026-12-23'}],refunds:[{...refund,deleted_at:'2026-12-23'}]}]}]).length,0))
 check('Invalid timestamps and non-positive amounts do not become events',()=>assert.equal(orderPaymentEvents([{payments:[{captures:[{...capture,created_at:'invalid'},{...capture,id:'cap_bad',amount:-1}]}]}]).length,0))
 check('Current Dhaka-day payment totals show nonzero captures and refunds',()=>assert.deepEqual(paymentSummary([{date:Date.parse('2026-01-01'),events}],1,Date.parse('2026-12-23T12:00:00Z')),{captured:1060,refunded:200,net:860}))
 check('Duplicate event IDs do not double-count at the widget boundary',()=>assert.equal(paymentSummary([{events},{events}],1,Date.parse('2026-12-23T12:00:00Z')).net,860))
 check('Refunds in the period remain visible when capture was earlier',()=>assert.deepEqual(paymentSummary([{events:[{id:'old',at:Date.parse('2026-11-01'),amount:1060},events[1]]}],1,Date.parse('2026-12-23T12:00:00Z')),{captured:0,refunded:200,net:-200}))
 check('Future payment events are excluded',()=>assert.equal(paymentSummary([{events:[{id:'future',at:Date.parse('2026-12-24T18:00:00Z'),amount:1060}]}],1,Date.parse('2026-12-23T12:00:00Z')).captured,0))
 check('Actual configured location name is displayed',()=>{const r=inventoryLocationLabels([{id:'loc_1',name:'GiftifyBD Development'}]);assert.equal(r.primary,'GiftifyBD Development');assert.equal(r.hasAdditional,false);assert.match(r.additional,/not configured/);assert.ok(!r.additional.includes('Chattogram'))})
 check('Configured secondary location replaces the unconfigured label',()=>{const r=inventoryLocationLabels([{id:'loc_2',name:'Branch 2'},{id:'loc_1',name:'GiftifyBD Main'}]);assert.equal(r.primary,'GiftifyBD Main');assert.equal(r.additional,'Branch 2');assert.equal(r.hasAdditional,true)})
 console.log(tests.map(name=>'PASS '+name).join('\n'));console.log(tests.length+' commerce view regressions passed')
})().catch(e=>{console.error(e);process.exitCode=1})
