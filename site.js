/* ARIA shared site interactions: persistent cart, toast, forms and badges. */
(function(){'use strict';
 const CART_KEY='ariaCart';
 const readCart=()=>{try{const v=JSON.parse(localStorage.getItem(CART_KEY)||'[]');return Array.isArray(v)?v:[];}catch(e){return[];}};
 const writeCart=v=>{try{localStorage.setItem(CART_KEY,JSON.stringify(v));}catch(e){showToast('Browser storage is unavailable.');}};
 const idFor=name=>String(name).toLowerCase().replace(/[^a-z0-9]+/g,'-');
 let toastTimer;
 function showToast(message){let el=document.querySelector('[data-toast]');if(!el){el=document.createElement('div');el.className='wl-toast';el.setAttribute('role','status');document.body.appendChild(el);}el.textContent=message;el.classList.add('is-visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('is-visible'),2200);}
 function updateCartBadge(){const count=readCart().reduce((sum,item)=>sum+(Number(item.quantity)||0),0);document.querySelectorAll('#cartBadge,[data-cart-count],.cart-badge').forEach(el=>{el.textContent=count;el.classList.toggle('is-visible',count>0);});}
 document.addEventListener('click',function(event){const target=event.target; if(!target || !target.closest)return; const btn=target.closest('.btn-add-cart');if(!btn)return;const card=btn.closest('.product-card');if(!card)return;const nameEl=card.querySelector('.product-card__name'),priceEl=card.querySelector('.product-card__price'),imgEl=card.querySelector('.product-card__image')||card.querySelector('img');if(!nameEl)return;const name=nameEl.textContent.trim(),id=idFor(name),price=priceEl?Number(priceEl.textContent.replace(/[^0-9.]/g,''))||0:0,image=imgEl?imgEl.src:'';const cart=readCart(),existing=cart.find(item=>item.id===id);if(existing)existing.quantity=(Number(existing.quantity)||0)+1;else cart.push({id,name,price,image,quantity:1});writeCart(cart);updateCartBadge();showToast(name+' added to your cart');const original=btn.textContent;btn.textContent='Added ✓';btn.disabled=true;setTimeout(()=>{btn.textContent=original;btn.disabled=false;},1100);});
 document.querySelectorAll('[data-contact-form]').forEach(form=>form.addEventListener('submit',function(e){e.preventDefault();if(!form.reportValidity())return;const success=form.querySelector('[data-contact-success]');if(success)success.classList.add('is-visible');form.reset();}));
 document.querySelectorAll('[data-aria-newsletter]').forEach(form=>form.addEventListener('submit',function(e){e.preventDefault();if(!form.reportValidity())return;showToast('Thank you for subscribing!');form.reset();}));
 const toggle=document.querySelector('.menu-toggle'),nav=document.querySelector('.navbar__nav');if(toggle&&nav)toggle.addEventListener('click',()=>{const open=nav.classList.toggle('is-open');toggle.classList.toggle('is-open',open);toggle.setAttribute('aria-expanded',String(open));});
 window.addEventListener('storage',e=>{if(e.key===CART_KEY)updateCartBadge();});
 updateCartBadge();
})();
