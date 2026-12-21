(async function () {
  if (document.body.dataset.page !== 'checkout') return;
  try {
    const [cart, me] = await Promise.all([DairyAPI.request('/cart'), DairyAPI.request('/auth/me')]);
    if (!cart.items.length) { document.getElementById('checkout-content').innerHTML = '<div class="empty-state"><h2>Your cart is empty</h2><a class="btn btn-primary" href="products.html">Shop products</a></div>'; return; }
    const subtotal = cart.items.reduce((sum, i) => sum + i.product.price * i.quantity, 0);
    document.getElementById('checkout-content').innerHTML = `<div class="checkout-layout"><form id="checkout-form"><div class="dashboard-panel"><h2>Delivery Address</h2><div class="field"><label>Full name</label><input name="fullName" value="${me.user.name}" required></div><div class="field"><label>Phone number</label><input name="phone" value="${me.user.phone}" required></div><div class="field"><label>Street address</label><input name="street" required></div><div style="display:grid;grid-template-columns:1fr 1fr;gap:12px"><div class="field"><label>City</label><input name="city" required></div><div class="field"><label>State</label><input name="state" required></div></div><div class="field"><label>PIN code</label><input name="pinCode" pattern="[0-9]{6}" required></div><div class="field"><label>Payment method</label><select><option>Cash on Delivery</option></select></div></div></form><aside class="summary"><h3>Order Summary</h3>${cart.items.map(i => `<div class="summary-row"><span>${i.product.name} × ${i.quantity}</span><strong>₹${i.product.price * i.quantity}</strong></div>`).join('')}<div class="summary-row"><span>Subtotal</span><strong>₹${subtotal}</strong></div><div class="summary-row"><span>Delivery</span><strong>${subtotal >= 500 ? 'FREE' : '₹40'}</strong></div><div class="summary-row total"><span>Total</span><strong>₹${subtotal + (subtotal >= 500 ? 0 : 40)}</strong></div><button class="btn btn-primary" style="width:100%" id="place-order">Place Order</button></aside></div>`;
    document.getElementById('place-order').onclick = async () => {
      const form = document.getElementById('checkout-form');
      if (!form.reportValidity()) return;
      const address = Object.fromEntries(new FormData(form));
      try { const data = await DairyAPI.request('/orders', { method: 'POST', body: JSON.stringify({ address }) }); location.href = `orders.html?placed=${data.order.orderId}`; } catch (error) { showToast(error.message); }
    };
  } catch (error) { document.getElementById('checkout-content').innerHTML = `<div class="empty-state"><h2>Please log in to checkout</h2><a class="btn btn-primary" href="login.html?redirect=checkout.html">Log in</a></div>`; }
})();
