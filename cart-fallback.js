/* ARIA cart safety renderer.
   If the React/Babel bundle cannot mount (for example, CDN unavailable),
   this local renderer keeps the cart page functional using the same ariaCart data. */
(function () {
  'use strict';
  var KEY = 'ariaCart';
  var root = document.getElementById('root');
  if (!root) return;

  function readCart() {
    try {
      var value = JSON.parse(localStorage.getItem(KEY) || '[]');
      return Array.isArray(value) ? value : [];
    } catch (e) { return []; }
  }
  function writeCart(items) {
    try { localStorage.setItem(KEY, JSON.stringify(items)); }
    catch (e) { showMessage('Could not save cart. Please check browser storage.'); }
  }
  function money(value) {
    return '₹' + Number(value || 0).toLocaleString('en-IN');
  }
  function escapeHTML(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) {
      return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];
    });
  }
  function showMessage(message) {
    var toast = document.getElementById('cartFallbackToast');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('is-visible');
    clearTimeout(showMessage.timer);
    showMessage.timer = setTimeout(function () { toast.classList.remove('is-visible'); }, 2200);
  }
  function render() {
    var items = readCart();
    var count = items.reduce(function (sum, item) { return sum + (Number(item.quantity) || 0); }, 0);
    var subtotal = items.reduce(function (sum, item) { return sum + (Number(item.price) || 0) * (Number(item.quantity) || 0); }, 0);
    var shipping = subtotal === 0 || subtotal >= 5000 ? 0 : 99;
    var total = subtotal + shipping;
    var badge = document.getElementById('cartBadge');
    if (badge) { badge.textContent = count; badge.classList.toggle('is-visible', count > 0); }

    var itemHTML = items.map(function (item) {
      return '<article class="cart-item" data-cart-id="' + escapeHTML(item.id) + '">' +
        '<img class="cart-item__image" src="' + escapeHTML(item.image || '') + '" alt="' + escapeHTML(item.name) + '">' +
        '<div><h3 class="cart-item__name">' + escapeHTML(item.name) + '</h3>' +
        '<p class="cart-item__price">' + money(item.price) + '</p>' +
        '<div class="cart-item__actions"><div class="cart-qty">' +
        '<button type="button" data-action="minus" aria-label="Decrease quantity">−</button>' +
        '<span>' + (Number(item.quantity) || 1) + '</span>' +
        '<button type="button" data-action="plus" aria-label="Increase quantity">+</button></div>' +
        '<button type="button" class="cart-remove" data-action="remove">Remove</button></div></div>' +
        '<div class="cart-item__total">' + money((Number(item.price) || 0) * (Number(item.quantity) || 0)) + '</div></article>';
    }).join('');

    root.innerHTML = '<main class="cart-page"><div class="cart-page__inner">' +
      '<div class="cart-page__heading"><p class="cart-page__eyebrow">Your Selection</p>' +
      '<h1 class="cart-page__title" tabindex="-1">Shopping Cart</h1>' +
      '<p class="cart-page__subtitle">Review the pieces you have chosen before you continue.</p></div>' +
      '<div class="cart-layout"><section class="cart-card" aria-labelledby="cart-items-heading">' +
      '<div class="cart-card__header"><h2 id="cart-items-heading">Your Items</h2><span class="cart-count-text">' + count + (count === 1 ? ' item' : ' items') + '</span></div>' +
      (items.length ? '<div class="cart-items">' + itemHTML + '</div>' :
      '<div class="cart-empty"><div class="cart-empty__icon">🛍</div><h3>Your cart is empty</h3><p>Add something beautiful from our collection.</p><a href="western.html" class="btn-gold">Continue Shopping</a></div>') +
      '</section><aside class="cart-card cart-summary"><h2>Order Summary</h2>' +
      '<div class="cart-summary__row"><span>Subtotal</span><span>' + money(subtotal) + '</span></div>' +
      '<div class="cart-summary__row"><span>Shipping</span><span>' + (shipping ? money(shipping) : 'FREE') + '</span></div>' +
      '<div class="cart-summary__divider"></div><div class="cart-summary__total"><span>Total</span><strong>' + money(total) + '</strong></div>' +
      '<p class="cart-summary__note"><strong>Free shipping</strong> on orders above ' + money(5000) + '.</p>' +
      '<button type="button" class="btn-gold cart-checkout-btn" data-action="checkout"' + (items.length ? '' : ' disabled') + '>Proceed to Checkout</button>' +
      '<a href="index.html" class="btn-outline cart-continue">Continue Shopping</a></aside></div>' +
      '<section class="react-edit"><div class="react-edit__head"><p class="react-edit__eyebrow">Complete the look</p><h2 class="react-edit__title">Explore the ARIA Edit</h2></div>' +
      '<div class="react-edit__grid"><a class="react-edit__card" href="western.html"><img src="https://i.pinimg.com/736x/9a/96/69/9a9669cb43c9f0a0e6fd3c314f1d8fea.jpg" alt="Western collection"><div><h3>Modern silhouettes</h3><p>Explore collection →</p></div></a>' +
      '<a class="react-edit__card" href="ethnic.html"><img src="https://i.pinimg.com/736x/7e/2c/60/7e2c60f02770552330b021cf83822baa.jpg" alt="Ethnic collection"><div><h3>Festive classics</h3><p>Explore collection →</p></div></a></div></section></div></main>' +
      '<div id="cartFallbackToast" class="cart-toast" role="status" aria-live="polite"></div>';
  }

  // Wait briefly for React to mount. If it does, this fallback stays out of its way.
  window.setTimeout(function () {
    if (!root.childElementCount) {
      render();
      root.setAttribute('data-cart-fallback', 'active');
    }
  }, 1800);

  root.addEventListener('click', function (event) {
    var button = event.target.closest('[data-action]');
    if (!button || root.getAttribute('data-cart-fallback') !== 'active') return;
    var action = button.getAttribute('data-action');
    var card = button.closest('[data-cart-id]');
    var items = readCart();
    if (action === 'checkout') {
      showMessage(items.length ? 'Checkout is a demo. No payment has been taken.' : 'Your cart is empty.');
      return;
    }
    if (!card) return;
    var id = card.getAttribute('data-cart-id');
    var item = items.find(function (entry) { return String(entry.id) === id; });
    if (!item) return;
    if (action === 'plus') item.quantity = (Number(item.quantity) || 0) + 1;
    if (action === 'minus') item.quantity = (Number(item.quantity) || 0) - 1;
    if (action === 'remove' || item.quantity <= 0) items = items.filter(function (entry) { return String(entry.id) !== id; });
    writeCart(items);
    render();
    root.setAttribute('data-cart-fallback', 'active');
    showMessage(action === 'remove' ? 'Item removed from cart.' : 'Cart updated.');
  });

  window.addEventListener('storage', function (event) {
    if (event.key === KEY && root.getAttribute('data-cart-fallback') === 'active') render();
  });
})();
