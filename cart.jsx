/* =========================================================
   ARIA — REACT SHOPPING CART
   Demonstrates useState, useEffect, useRef, array rendering and Promises.
   Shared storage contract: ariaCart
   ========================================================= */
const { useState, useEffect, useRef } = React;
const CART_KEY = 'ariaCart';
const FREE_SHIPPING_ABOVE = 5000;
const SHIPPING_FEE = 99;
const money = (n) => '₹' + Number(n || 0).toLocaleString('en-IN');

// Promise: simulate an asynchronous cart read, with safe JSON parsing.
function loadCart() {
  return new Promise((resolve, reject) => {
    window.setTimeout(() => {
      try {
        const saved = JSON.parse(localStorage.getItem(CART_KEY) || '[]');
        resolve(Array.isArray(saved) ? saved : []);
      } catch (error) { reject(error); }
    }, 250);
  });
}
function saveCart(items) {
  return new Promise((resolve, reject) => {
    try { localStorage.setItem(CART_KEY, JSON.stringify(items)); resolve(items); }
    catch (error) { reject(error); }
  });
}
function placeOrder(items) {
  return new Promise((resolve, reject) => {
    if (!items.length) return reject(new Error('Your cart is empty. Add an item first.'));
    window.setTimeout(() => resolve('Checkout is ready for the next step.'), 700);
  });
}

// Images are deliberately stored as an array and rendered with map().
const STYLE_IMAGES = [
  { id: 'western', title: 'Modern silhouettes', image: 'https://i.pinimg.com/736x/9a/96/69/9a9669cb43c9f0a0e6fd3c314f1d8fea.jpg', href: 'western.html' },
  { id: 'ethnic', title: 'Festive classics', image: 'https://i.pinimg.com/736x/7e/2c/60/7e2c60f02770552330b021cf83822baa.jpg', href: 'ethnic.html' },
  { id: 'accessories', title: 'Finishing touches', image: 'https://i.pinimg.com/736x/4b/20/6a/4b206ad5f9fff55f68342601fd91886d.jpg', href: 'accessories.html' }
];

function CartItem({ item, onChange, onRemove }) {
  return <article className="cart-item">
    <img className="cart-item__image" src={item.image || STYLE_IMAGES[0].image} alt={item.name} />
    <div>
      <h3 className="cart-item__name">{item.name}</h3>
      <p className="cart-item__price">{money(item.price)}</p>
      <div className="cart-item__actions">
        <div className="cart-qty" aria-label={'Quantity for ' + item.name}>
          <button type="button" aria-label="Decrease quantity" onClick={() => onChange(item.id, -1)}>−</button>
          <span>{item.quantity}</span>
          <button type="button" aria-label="Increase quantity" onClick={() => onChange(item.id, 1)}>+</button>
        </div>
        <button type="button" className="cart-remove" onClick={() => onRemove(item.id)}>Remove</button>
      </div>
    </div>
    <div className="cart-item__total">{money(item.price * item.quantity)}</div>
  </article>;
}

function App() {
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [toast, setToast] = useState('');
  const checkoutRef = useRef(null); // useRef: direct reference to the checkout control.
  const headingRef = useRef(null);
  const count = cart.reduce((sum, item) => sum + Number(item.quantity || 0), 0);
  const subtotal = cart.reduce((sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 0), 0);
  const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_ABOVE ? 0 : SHIPPING_FEE;
  const total = subtotal + shipping;

  // useEffect + Promise: load saved cart once when the React component mounts.
  useEffect(() => {
    let active = true;
    loadCart().then(items => { if (active) setCart(items); })
      .catch(() => { if (active) setToast('Could not read saved cart data.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  // useEffect + Promise: persist changes and synchronize the navbar badge.
  useEffect(() => {
    if (loading) return;
    saveCart(cart).catch(() => setToast('Could not save your cart.'));
    const badge = document.getElementById('cartBadge');
    if (badge) { badge.textContent = count; badge.classList.toggle('is-visible', count > 0); }
    document.querySelectorAll('[data-cart-count]').forEach(el => {
      el.textContent = count; el.classList.toggle('is-visible', count > 0);
    });
  }, [cart, loading, count]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(''), 2200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  function changeQty(id, delta) {
    setCart(previous => previous.map(item => item.id === id ? { ...item, quantity: Number(item.quantity || 0) + delta } : item).filter(item => item.quantity > 0));
    setToast('Cart updated');
  }
  function removeItem(id) {
    setCart(previous => previous.filter(item => item.id !== id));
    setToast('Item removed');
    window.setTimeout(() => headingRef.current && headingRef.current.focus(), 0);
  }
  function checkout() {
    setProcessing(true);
    placeOrder(cart).then(message => setToast(message))
      .catch(error => setToast(error.message))
      .finally(() => { setProcessing(false); if (checkoutRef.current) checkoutRef.current.focus(); });
  }

  return <>
    <main className="cart-page">
      <div className="cart-page__inner">
        <div className="cart-page__heading">
          <p className="cart-page__eyebrow">Your Selection</p>
          <h1 className="cart-page__title" ref={headingRef} tabIndex="-1">Shopping Cart</h1>
          <p className="cart-page__subtitle">Review the pieces you've chosen before you continue.</p>
        </div>
        <div className="cart-layout">
          <section className="cart-card" aria-labelledby="cart-items-heading">
            <div className="cart-card__header"><h2 id="cart-items-heading">Your Items</h2><span className="cart-count-text">{count} {count === 1 ? 'item' : 'items'}</span></div>
            {loading ? <div className="cart-empty"><p>Loading your cart…</p></div> : cart.length ?
              <div className="cart-items">{cart.map(item => <CartItem key={item.id} item={item} onChange={changeQty} onRemove={removeItem} />)}</div> :
              <div className="cart-empty"><div className="cart-empty__icon">🛍</div><h3>Your cart is empty</h3><p>Add something beautiful from our collection.</p><a href="ethnic.html" className="btn-gold">Continue Shopping</a></div>}
          </section>
          <aside className="cart-card cart-summary" aria-labelledby="summary-heading">
            <h2 id="summary-heading">Order Summary</h2>
            <div className="cart-summary__row"><span>Subtotal</span><span>{money(subtotal)}</span></div>
            <div className="cart-summary__row"><span>Shipping</span><span>{shipping === 0 ? 'FREE' : money(shipping)}</span></div>
            <div className="cart-summary__divider"></div>
            <div className="cart-summary__total"><span>Total</span><strong>{money(total)}</strong></div>
            <p className="cart-summary__note"><strong>Free shipping</strong> on orders above {money(FREE_SHIPPING_ABOVE)}.</p>
            <button ref={checkoutRef} type="button" className="btn-gold cart-checkout-btn" onClick={checkout} disabled={processing || loading}>{processing ? 'Processing…' : 'Proceed to Checkout'}</button>
            <a href="index.html" className="btn-outline cart-continue">Continue Shopping</a>
          </aside>
        </div>
        <section className="react-edit" aria-labelledby="cart-edit-title">
          <div className="react-edit__head"><p className="react-edit__eyebrow">Complete the look</p><h2 id="cart-edit-title" className="react-edit__title">Explore the ARIA Edit</h2></div>
          <div className="react-edit__grid">{STYLE_IMAGES.map(item => <a className="react-edit__card" href={item.href} key={item.id}><img src={item.image} alt={item.title} loading="lazy"/><div><h3>{item.title}</h3><p>Explore collection →</p></div></a>)}</div>
        </section>
      </div>
    </main>
    <div className={'cart-toast' + (toast ? ' is-visible' : '')} role="status" aria-live="polite">{toast}</div>
  </>;
}

const cartRoot = document.getElementById('root');
if (cartRoot) ReactDOM.createRoot(cartRoot).render(<App />);
