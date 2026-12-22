// Present the browser's existing validation result without changing its rules,
// canceling events, or changing submission handlers.
let controlErrorId=0;
function presentFieldValidity(input){
 if(input.closest('[data-react-account]'))return;
 if(!input.matches('input:not([type=checkbox]):not([type=radio]),textarea,select')||!input.willValidate)return;
 const invalid=!input.validity.valid;
 input.setAttribute('aria-invalid',String(invalid));
 let error=input.dataset.controlError?document.getElementById(input.dataset.controlError):null;
 if(invalid&&!error){
  error=document.createElement('small');error.className='formError fieldError';
  error.id='control-error-'+(++controlErrorId);input.dataset.controlError=error.id;
  const described=new Set((input.getAttribute('aria-describedby')||'').split(/\s+/).filter(Boolean));
  described.add(error.id);input.setAttribute('aria-describedby',[...described].join(' '));
  // Keep the label's accessible name separate from its error description.
  const label=input.closest('label');
  if(label){
   if(!input.hasAttribute('aria-label')&&!input.hasAttribute('aria-labelledby'))input.setAttribute('aria-label',label.textContent.trim());
   label.append(error);
  }else input.insertAdjacentElement('afterend',error);
 }
 if(error){error.textContent=invalid?input.validationMessage:'';error.hidden=!invalid}
}
document.addEventListener('invalid',event=>{
 if(event.target.closest('#giftify-design'))presentFieldValidity(event.target);
},true);
document.addEventListener('input',event=>{
 if(event.target.dataset.controlError)presentFieldValidity(event.target);
});
