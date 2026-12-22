const skuFor=x=>x.id+'.'+(x.color||colours(x.id)[0]);
const qtySum=lines=>lines.reduce((n,x)=>n+x.qty,0);
let stock=null, busy=false, requestId='', snapshot='';
const orderArea=$('#orderArea');
function stockIssue(lines){
 if(!stock)return '';
 const counts={};
 for(const x of lines){
  const sku=skuFor(x);
  counts[sku]=(counts[sku]||0)+x.qty;
  if(counts[sku]>stock[sku]){
   return product(x.id).name+' · '+shades[x.color||colours(x.id)[0]]+' · '+t('Available ','মজুত ')+num(stock[sku]);
  }
 }
 return '';
}
function renderStock(){
 if(!stock)return;
 all('[data-key]').forEach(el=>{
  const id=el.dataset.key;
  const sku=id+'.'+colour(id), count=stock[sku];
  const inBag=qtySum(bag.filter(line=>skuFor(line)===sku));
  const label=el.querySelector('.stock,.cardStock');
  if(!label)return;
  label.classList.remove('unknown');
  label.classList.toggle('unavailable',count===0);
  label.classList.toggle('low',count>0&&count<=3);
  label.textContent=count?num(count)+t(' in stock','টি মজুত'):t('Out of stock','স্টক শেষ');
  el.querySelectorAll('[data-col]').forEach(button=>{
   const left=stock[id+'.'+button.dataset.col];
   button.classList.toggle('sold',left===0);
   button.title=shades[button.dataset.col]+' · '+num(left)+t(' available','টি মজুত');
  });
  if(id===key){
   $('.purchase [data-add]').disabled=qty+inBag>count;
   $('.purchase [data-buy]').disabled=qty>count;
   if(qty<=count&&qty+inBag>count)label.textContent+=' · '+num(inBag)+t(' in bag','টি ব্যাগে');
   if(count&&qty>count)label.textContent+=' · '+t('Reduce quantity','সংখ্যা কমান');
   $('[data-qty="1"]').disabled=qty>=Math.min(count,10);
  }else{
   const quick=el.querySelector('.quick');
   quick.disabled=inBag>=count;
   const action=!count?t('Sold out','স্টক শেষ'):quick.disabled?t('All in bag','সব ব্যাগে আছে'):t('Add to bag','ব্যাগে রাখুন');
   quick.querySelector('span').textContent=action;
   quick.setAttribute('aria-label',action+' · '+product(id).name+' · '+shades[colour(id)]);
   el.classList.toggle('unavailable',count===0);
  }
 });
}
