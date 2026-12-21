(async function () {
  if (!document.body.dataset.page || !['cart', 'checkout'].includes(document.body.dataset.page)) return;
  async function loadCart() {
    try {
      const data = await DairyAPI.request('/cart');
      return data;
    } catch (error) {
      if (location.pathname.includes('cart.html')) document.getElementById('cart-content').innerHTML = `<div class="empty-state"><h2>Please log in</h2><a class="btn btn-primary" href="login.html">Log in</a></div>`;
      return null;
    }
  }
  if (document.body.dataset.page === 'cart') {
    const data = await loadCart();
    if (data) {
      const container = document.getElementById('cart-content');
      if (!data.items.length) container.innerHTML = '<div class="empty-state"><h2>Your cart is empty</h2><p>Add fresh dairy products to get started.</p><a class="btn btn-primary" href="products.html">Continue Shopping</a></div>';
      else {
        const subtotal = data.items.reduce((sum, i) => sum + i.product.price * i.quantity, 0);
        container.innerHTML = `<div class="cart-layout"><div>${data.items.map(i => `<article class="cart-item"><img src="${i.product.images?.[0] || ''}" alt="${i.product.name}"><div><strong>${i.product.name}</strong><p>₹${i.product.price} / ${i.product.unit}</p></div><div><div class="quantity"><button data-dec="${i._id}">−</button><input value="${i.quantity}" readonly><button data-inc="${i._id}">+</button></div><button class="icon-btn" data-remove="${i._id}" style="margin-left:auto">×</button></div></article>`).join('')}</div><aside class="summary"><h3>Order Summary</h3><div class="summary-row"><span>Subtotal</span><strong>₹${subtotal}</strong></div><div class="summary-row"><span>Delivery</span><strong>${subtotal >= 500 ? 'FREE' : '₹40'}</strong></div><div class="coupon-row"><input id="coupon-code" placeholder="Coupon code"><button id="apply-coupon">Apply</button></div><div class="summary-row total"><span>Total</span><strong id="cart-total">₹${subtotal + (subtotal >= 500 ? 0 : 40)}</strong></div><a class="btn btn-primary" style="width:100%" href="checkout.html">Proceed to Checkout</a></aside></div>`;
      }
    }
  }
  document.addEventListener('click', async e => {
    const dec = e.target.closest('[data-dec]'), inc = e.target.closest('[data-inc]'), remove = e.target.closest('[data-remove]');
    if (dec || inc) {
      const id = (dec || inc).dataset.dec || (inc && inc.dataset.inc);
      const cart = await loadCart();
      const item = cart.items.find(i => i._id === id);
      const qty = item.quantity + (inc ? 1 : -1);
      await DairyAPI.request('/cart/items/' + id, { method: 'PUT', body: JSON.stringify({ quantity: qty }) });
      location.reload();
    }
    if (remove) {
      await DairyAPI.request('/cart/items/' + remove.dataset.remove, { method: 'DELETE' });
      location.reload();
    }
  });
  document.getElementById('apply-coupon')?.addEventListener('click', async () => {
    try {
      const code = document.getElementById('coupon-code').value;
      const data = await DairyAPI.request('/cart/coupon', { method: 'POST', body: JSON.stringify({ code }) });
      showToast(`Coupon applied: ₹${data.discount} discount`);
      location.reload();
    } catch (error) { showToast(error.message); }
  });
})();
