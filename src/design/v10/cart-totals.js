function cartTotals(cart){
 const items=cart?.items||[];
 return {
  subtotal:cart?.item_subtotal??items.reduce((sum,item)=>sum+(item.subtotal??item.quantity*item.unit_price),0),
  discount:cart?.discount_total||0,
  vat:cart?.tax_total||0,
  shipping:cart?.shipping_subtotal??cart?.shipping_total??0,
  total:cart?.total||0
 };
}
