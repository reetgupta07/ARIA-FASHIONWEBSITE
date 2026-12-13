/* ARIA Western collection filters and sorting. Cart and wishlist are shared scripts. */
(function(){'use strict';
 document.querySelectorAll('.shop-section').forEach(function(section){
  var bar=section.querySelector('[data-filter-bar]'),grid=section.querySelector('[data-product-grid]'),empty=section.querySelector('[data-filter-empty]'),count=section.querySelector('[data-filter-count]'),sort=section.querySelector('[data-sort-select]');
  if(!bar||!grid)return;
  var cards=Array.from(grid.querySelectorAll('.product-card'));cards.forEach(function(card,i){card.dataset.originalOrder=i;});
  var active='All';
  function apply(){var shown=0;cards.forEach(function(card){var match=active==='All'||card.getAttribute('data-category')===active;card.hidden=!match;if(match)shown++;});if(count)count.textContent=shown+(shown===1?' product':' products');if(empty)empty.hidden=shown>0;}
  function sortCards(){if(!sort)return;var mode=sort.value,ordered=cards.slice();if(mode==='price-asc')ordered.sort(function(a,b){return Number(a.dataset.price)-Number(b.dataset.price);});else if(mode==='price-desc')ordered.sort(function(a,b){return Number(b.dataset.price)-Number(a.dataset.price);});else ordered.sort(function(a,b){return Number(a.dataset.originalOrder)-Number(b.dataset.originalOrder);});ordered.forEach(function(card){grid.appendChild(card);});}
  bar.addEventListener('click',function(e){var chip=e.target.closest('[data-filter-chip]');if(!chip)return;bar.querySelectorAll('[data-filter-chip]').forEach(function(c){c.classList.toggle('is-active',c===chip);});active=chip.getAttribute('data-filter-chip');apply();});
  if(sort)sort.addEventListener('change',sortCards);apply();sortCards();
 });
})();
