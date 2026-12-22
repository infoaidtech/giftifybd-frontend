// The original drawer markup reads totals only from the current Medusa cart.
let agreed=false, bagCoupon='', directCoupon='';
const couponError=t('This code isn’t valid.','কুপনটি সঠিক নয়।');
const consentError=t('Please agree to the terms to continue.','এগিয়ে যেতে শর্তাবলিতে সম্মতি দিন।');
function saveBagCoupon(code){bagCoupon=code}
function loadBagCoupon(){}
function orderCosts(){return {subtotal:medusaCart?.subtotal||0,discount:medusaCart?.discount_total||0,vat:medusaCart?.tax_total||0,shipping:medusaCart?.shipping_total||0,total:medusaCart?.total||0}}
function costRows(){
 const o=orderCosts();
 return `<div class="row"><span>${t('Subtotal','পণ্যমূল্য')}</span><span>${tk(o.subtotal)}</span></div>
 ${o.discount?`<div class="row savings"><span>${t('Discount','ছাড়')}</span><b>−${tk(o.discount)}</b></div>`:''}
 <div class="row"><span>${t('VAT / Tax','ভ্যাট / কর')}</span><span>${tk(o.vat)}</span></div>
 <div class="row"><span>${t('Delivery','ডেলিভারি')}</span><span>${medusaCart?.shipping_methods?.length?tk(o.shipping):t('Calculated after address','ঠিকানা দেওয়ার পর হিসাব হবে')}</span></div>
 <div class="row total"><b>${t('Total','সর্বমোট')}</b><b>${tk(o.total)}</b></div>`;
}
function codeEntry(){return `<label for="coupon">${t('Coupon code','কুপন কোড')} <span>${t('(optional)','(ঐচ্ছিক)')}</span></label><div class="couponField"><input id="coupon" aria-describedby="codeError" autocomplete="off" maxlength="32" value="${escapeText(bagCoupon)}" placeholder="${t('Enter code','কোড লিখুন')}"><button type="button" class="applyCode" data-do="applyCode">${t('Apply','প্রয়োগ করুন')}</button></div><small id="codeError" class="formError" role="alert"></small>`}
function totals(stage){return (stage==='checkout'?`<div id="couponBox">${codeEntry()}</div>`:'')+`<div class="costRows" aria-live="polite" aria-atomic="true">${costRows()}</div>`}
function termsPanel(){return `<div class="agreement"><details><summary>${t('Terms & conditions','শর্তাবলি')}</summary><p>${t('Development preview. Use fictional details. Payments are disabled; no gift will be shipped.','ডেভেলপমেন্ট প্রিভিউ। নমুনা তথ্য দিন। পেমেন্ট বন্ধ; উপহার পাঠানো হবে না।')}</p></details><label class="agreeLine"><input type="checkbox" id="acceptTerms" aria-describedby="consentError" required ${agreed?'checked':''}><span>${t('I agree to GiftifyBD’s preview terms.','আমি গিফটিফাইবিডির প্রিভিউ শর্তাবলিতে সম্মত।')}</span></label><small id="consentError" class="formError" role="alert"></small></div>`}
async function setCoupon(remove=false){
 const code=remove?'':$('#coupon')?.value.trim()||'';
 try{await mutate('coupon',{code});bagCoupon=code;if($('#coupon'))$('#coupon').setAttribute('aria-invalid','false');if($('#codeError'))$('#codeError').textContent='';$('.costRows').innerHTML=costRows();if($('#amountDue'))$('#amountDue').textContent=tk(orderCosts().total);return true}
 catch(e){if($('#coupon'))$('#coupon').setAttribute('aria-invalid','true');if($('#codeError'))$('#codeError').textContent=e.message;return false}
}
function checkAgreement(){
 agreed=!!$('#acceptTerms')?.checked;
 $('#acceptTerms')?.setAttribute('aria-invalid',String(!agreed));
 if(agreed&&$('#consentError'))$('#consentError').textContent='';
 if(!agreed){$('#consentError').textContent=consentError;$('#acceptTerms').focus()}
 return agreed;
}
function readyForOrder(){return checkAgreement()}
panel.addEventListener('keydown',e=>{if(e.target.id==='coupon'&&e.key==='Enter'){e.preventDefault();void setCoupon()}});
panel.addEventListener('invalid',e=>{if(e.target.id==='acceptTerms')checkAgreement()},true);
panel.addEventListener('input',e=>{if(e.target.id==='acceptTerms'){agreed=e.target.checked;e.target.setAttribute('aria-invalid',String(!agreed));if(agreed)$('#consentError').textContent=''}});
