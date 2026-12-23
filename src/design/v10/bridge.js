// Medusa is the authority for cart contents, stock checks, totals and orders.
// The original v10 UI controller handles presentation and preferences only.
function catalogImages(id,c){const p=medusaCatalog.find(p=>p.key===id),lead=p?.variants.find(v=>v.id===c)?.thumbnail||p?.thumbnail;return [lead,...(p?.images||[]).map(i=>i.url).filter(url=>url!==lead)].filter(Boolean)}
function catalogImage(id,c,index=0){return catalogImages(id,c)[index]||'/assets/raspberry-icon.svg'}
let medusaCart=null, cartBusy=false, cartState='loading', cartFailure='', checkoutBusy=false, reviewedCart='';
const variantFor=(id,c)=>{
 const p=medusaCatalog.find(p=>p.key===id);
 return p?.variants.find(v=>v.title.toLowerCase()===c)||p?.variants[colours(id).indexOf(c)];
};
async function api(resource,body){
 let res;
 try{res=await fetch('/api/shop/'+resource,{method:body?'POST':'GET',cache:'no-store',signal:AbortSignal.timeout(25000),headers:{'accept-language':bn?'bn':'en',...(body?{'content-type':'application/json'}:{})},body:body?JSON.stringify(body):undefined})}
 catch{throw new Error(t('The store could not be reached. Your details are still here. Please retry.','দোকানে সংযোগ করা যায়নি। আপনার তথ্য এখানেই আছে। আবার চেষ্টা করুন।'))}
 let data;try{data=await res.json()}catch{throw new Error(t('The store returned an unexpected response. Please retry.','দোকান থেকে সঠিক উত্তর পাওয়া যায়নি। আবার চেষ্টা করুন।'))}
 if(!res.ok){const error=new Error(data.error||t('Please try again.','আবার চেষ্টা করুন।'));error.status=res.status;throw error}return data;
}
function acceptCart(value){
 medusaCart=value;
 cartState='ready';cartFailure='';
 bag=(value?.items||[]).flatMap(item=>{
  const p=medusaCatalog.find(p=>p.variants.some(v=>v.id===item.variant_id));
  if(!p)return [];
  const index=p.variants.findIndex(v=>v.id===item.variant_id);
  return [{id:p.key,color:colours(p.key).includes(p.variants[index].title)?p.variants[index].title:colours(p.key)[index],qty:item.quantity,price:item.unit_price,note:item.metadata?.gift_note||'',lineId:item.id}];
 });
 current=bag;direct=false;refresh(false);renderStock();
}
async function loadCart(){
 try{acceptCart((await api('cart')).cart);return true}catch(e){cartState='error';cartFailure=e.message;return false}
}
function cartStatus(){
 const failed=cartState==='error';
 drawer(t('Your bag','আপনার ব্যাগ'),'<p role="'+(failed?'alert':'status')+'">'+escapeText(failed?cartFailure:t('Loading your bag…','ব্যাগ লোড হচ্ছে…'))+'</p>'+(failed?btn('retryCart',t('Retry','আবার চেষ্টা করুন')):''));
}
function checkoutError(error){
 let alert=panel.querySelector('[data-checkout-error]');
 if(!alert){alert=document.createElement('p');alert.className='notice';alert.dataset.checkoutError='';alert.setAttribute('role','alert');(panel.querySelector('.orderScroll')||panel).prepend(alert)}
 alert.textContent=error.message;
 const scroll=panel.querySelector('.orderScroll');if(scroll)scroll.scrollTop=0;
}
async function checkoutSignIn(resume=checkout,register=false){
 drawer(t('Sign in to checkout','চেকআউট করতে সাইন ইন করুন'),`<p>${t('Sign-in is required. Your bag and entered details stay here. Payments remain disabled.','সাইন ইন প্রয়োজন। আপনার ব্যাগ ও দেওয়া তথ্য এখানেই থাকবে। পেমেন্ট বন্ধ রয়েছে।')}</p><form class="accountForm" id="checkoutSignIn"><div class="shippingFields">${register?'<label>'+t('Name','নাম')+'<input name="first_name" required autocomplete="given-name" maxlength="80"></label>':''}<label>${t('Email','ইমেইল')}<input name="email" type="email" autocomplete="email" required></label><label>${t('Password','পাসওয়ার্ড')}<input name="password" type="password" autocomplete="${register?'new-password':'current-password'}" minlength="8" maxlength="128" required></label></div><p role="alert" class="formError"></p><button class="btn">${register?t('Create account','অ্যাকাউন্ট তৈরি করুন'):t('Sign in','সাইন ইন')}</button><button type="button" class="text" id="checkoutMode">${register?t('Already have an account?','অ্যাকাউন্ট আছে?'):t('Create an account','অ্যাকাউন্ট তৈরি করুন')}</button></form>`);
 $('#checkoutMode').onclick=()=>checkoutSignIn(resume,!register);
 $('#checkoutSignIn').onsubmit=async e=>{
  e.preventDefault();const form=e.currentTarget;const buttons=[...form.querySelectorAll('button')];buttons.forEach(b=>b.disabled=true);
  const restore=pendingControl(buttons[0]);
  try{await api(register?'register':'login',Object.fromEntries(new FormData(form)));await resume()}
  catch(error){form.querySelector('[role=alert]').textContent=error.message}
  finally{buttons.forEach(b=>b.disabled=false);restore()}
 };
 $('#checkoutSignIn input').focus();
}
async function prepareDelivery(){
 if(checkoutBusy)return;checkoutBusy=true;window.savingTest=true;const restore=pendingControl();
 try{
  const names=draft.recipient.trim().split(/\s+/);
  const delivery=await api('delivery',{email:draft.email,first_name:names[0],last_name:names.slice(1).join(' ')||names[0],address_1:[draft.street,draft.locality].join(', '),postal_code:draft.postal_code,phone:draft.phone,area, surprise:!!draft.surprise});
  if(!delivery.shipping_options?.length)throw new Error(t('No delivery option is available. Please check your address.','ডেলিভারি অপশন পাওয়া যায়নি। ঠিকানা যাচাই করুন।'));
  const selectShipping=async option=>{await mutate('shipping',{option_id:option.id});payment()};
  if(delivery.shipping_options.length===1)await selectShipping(delivery.shipping_options[0]);
  else{
   show(t('Choose delivery','ডেলিভারি বাছুন'),delivery.shipping_options.map((o,i)=>`<button class="choice" data-shipping-index="${i}">${escapeText(o.name)} · ${tk(o.amount)}</button>`).join(''));
   all('[data-shipping-index]').forEach(button=>button.onclick=async()=>{if(checkoutBusy)return;checkoutBusy=true;button.disabled=true;try{await selectShipping(delivery.shipping_options[Number(button.dataset.shippingIndex)])}catch(e){checkoutError(e)}finally{checkoutBusy=false;button.disabled=false}});
  }
 }catch(e){checkoutError(e)}finally{checkoutBusy=false;window.savingTest=false;restore()}
}
function cartFingerprint(){return JSON.stringify({items:medusaCart?.items,total:medusaCart?.total,shipping:medusaCart?.shipping_methods,discount:medusaCart?.discount_total,tax:medusaCart?.tax_total})}
// Presentation only: retain labels, dimensions and existing action guards.
function pendingControl(button=document.activeElement?.closest('button')){
 if(!button)return ()=>{};
 const busyValue=button.getAttribute('aria-busy'),label=button.getAttribute('aria-label');
 button.setAttribute('aria-busy','true');
 button.setAttribute('aria-label',(label||button.textContent.trim())+' — '+t('Please wait','অপেক্ষা করুন'));
 return ()=>{if(busyValue===null)button.removeAttribute('aria-busy');else button.setAttribute('aria-busy',busyValue);if(label===null)button.removeAttribute('aria-label');else button.setAttribute('aria-label',label)};
}
async function mutate(action,data){
 if(cartBusy)throw new Error(t('Please wait for your bag to update.','ব্যাগ আপডেট হওয়া পর্যন্ত অপেক্ষা করুন।'));
 cartBusy=true;const restorePending=pendingControl();
 try{await api(action,data);acceptCart((await api('cart')).cart)}finally{cartBusy=false;restorePending()}
}
function showError(error){show(t('Please check','অনুগ্রহ করে দেখুন'),'<p role="alert">'+escapeText(error.message)+'</p>'+btn('cart',t('View bag','ব্যাগ দেখুন')))}
async function add(id,buy){
 if(area&&fresh(id))return areas(modal.open?'saved':'close');
 const personal=key===id&&!modal.open;
 const c=modal.classList.contains('savedDrawer')?read('fav-'+id,colour(id)):colour(id);
 const variant=variantFor(id,c);
 if(!variant)return showError(new Error(t('This gift is unavailable.','উপহারটি পাওয়া যাচ্ছে না।')));
 try{await mutate('add',{variant_id:variant.id,quantity:personal?qty:1,note:personal?$('#note').value.trim():''});if(buy)checkout();else cart()}catch(e){showError(e)}
}
async function changeQuantity(index,delta,remove=false){
 const x=bag[index];if(!x)return;
 try{await mutate('quantity',{item_id:x.lineId,quantity:remove?0:x.qty+delta});cart()}catch(e){showError(e)}
}
async function holdLocal(){
 const held=bag.filter(x=>fresh(x.id));
 try{for(const x of held){await mutate('quantity',{item_id:x.lineId,quantity:0});later.push({id:x.id,color:x.color,qty:x.qty,note:''})}refresh();cart(true)}catch(e){showError(e)}
}
async function restoreItem(index){
 const x=later[index];if(!x)return;if(area&&fresh(x.id))return areas('cart');
 try{await mutate('add',{variant_id:variantFor(x.id,x.color).id,quantity:x.qty,note:''});later.splice(index,1);refresh();cart()}catch(e){showError(e)}
}
async function finish(){
 if(!agreed||!bag.length)return;
 if(busy)return;busy=true;window.savingTest=true;const restorePending=pendingControl();
 try{
  try{await api('account')}catch(e){if(e.status===401)return checkoutSignIn(confirmScreen);throw e}
  const previous=reviewedCart;
  if(!await loadCart())throw new Error(cartFailure);
  if(!bag.length)return cart();
  if(previous!==cartFingerprint()){confirmScreen();checkoutError(new Error(t('Your bag or total changed. Review the updated amount before continuing.','ব্যাগ বা মোট মূল্য বদলেছে। এগোনোর আগে নতুন হিসাব দেখুন।')));return}
  const result=await api('payment',{provider_id:'pp_aidly_'+method,terms:agreed,expected_total:medusaCart.total});
  if(!result.redirect_url)throw new Error(t('Payment is not available.','পেমেন্ট চালু হয়নি।'));
  const destination=new URL(result.redirect_url);if(destination.protocol!=='https:')throw new Error('Invalid payment destination');
  location.assign(destination.href);
 }catch(e){
  checkoutError(e);
 }finally{busy=false;window.savingTest=false;restorePending()}
}
async function orders(){location.assign(root+'orders/')}
async function accountPage(){
 const target=$('#orderArea');if(!target)return;
 try{
  const {customer}=await api('account');const {orders:history}=await api('orders');
  window.giftifyUnmountAccountForm?.();
  target.innerHTML=`<div class="historyTitle"><p>${escapeText(customer.email)}</p><button class="outline" id="signOut">${t('Sign out','সাইন আউট')}</button></div>`+
   (history.length?history.map(o=>`<details class="orderCard"><summary>#${escapeText(o.display_id)} · ${escapeText(o.status)} · ${tk(o.total)}</summary>${(o.items||[]).map(i=>`<p>${escapeText(i.title)} × ${num(i.quantity)}</p>`).join('')}</details>`).join(''):`<div class="empty"><h2>${t('No orders yet','এখনও অর্ডার নেই')}</h2><a class="btn" href="${root}shop/">${t('Shop gifts','উপহার দেখুন')}</a></div>`);
  $('#signOut').onclick=async()=>{await api('logout',{});location.reload()};
 }catch{loginForm(false)}
}
function loginForm(register){
 const target=$('#orderArea');
 if(window.giftifyAccountForm)return window.giftifyAccountForm({target,register,bn,onMode:()=>loginForm(!register),onAuthenticate:async values=>{await api(register?'register':'login',values);await accountPage()}});
 target.innerHTML=`<form id="customerForm" class="accountForm"><h2>${register?t('Create an account','অ্যাকাউন্ট তৈরি করুন'):t('Sign in','সাইন ইন')}</h2><div class="shippingFields">${register?'<label>'+t('Name','নাম')+'<input name="first_name" required autocomplete="given-name" maxlength="80"></label>':''}<label>${t('Email','ইমেইল')}<input name="email" type="email" required autocomplete="email"></label><label>${t('Password','পাসওয়ার্ড')}<input name="password" type="password" required minlength="8" maxlength="128" autocomplete="${register?'new-password':'current-password'}"></label></div><p class="formError" role="alert"></p><button class="btn">${register?t('Create account','অ্যাকাউন্ট তৈরি করুন'):t('Sign in','সাইন ইন')}</button><button type="button" class="text" id="accountMode">${register?t('Already have an account?','অ্যাকাউন্ট আছে?'):t('Create an account','অ্যাকাউন্ট তৈরি করুন')}</button></form>`;
 $('#accountMode').onclick=()=>loginForm(!register);
 $('#customerForm').onsubmit=async e=>{e.preventDefault();const form=e.currentTarget;const button=form.querySelector('button');button.disabled=true;const restorePending=pendingControl(button);try{await api(register?'register':'login',Object.fromEntries(new FormData(form)));await accountPage()}catch(error){form.querySelector('[role=alert]').textContent=error.message}finally{button.disabled=false;restorePending()}};
}
stock={};
for(const p of products)for(const c of colours(p.id)){const v=variantFor(p.id,c);stock[p.id+'.'+c]=v?(v.manage_inventory?v.inventory_quantity||0:999):0}
// Start only after checkout, stock and Medusa bindings have initialized.
window.updateAvailability=renderStock;
refresh(false);applyFilters();renderStock();
void loadCart().then(()=>{
 const initial=$('#giftify-design').dataset.action;
 if(initial==='saved')wishlist();else if(initial==='cart')cart();else if(initial==='checkout'){current=bag;checkout()}
});
void accountPage();
