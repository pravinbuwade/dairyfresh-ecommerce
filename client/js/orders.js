(async function () {
  if (!['orders', 'product-details'].includes(document.body.dataset.page)) return;
  if (document.body.dataset.page === 'orders') {
    try {
      const { orders } = await DairyAPI.request('/orders');
      const placed = new URLSearchParams(location.search).get('placed');
      document.getElementById('orders-content').innerHTML = (placed ? `<div class="status" style="margin-bottom:20px">Order ${placed} placed successfully</div>` : '') + (orders.length ? `<div class="table-wrap"><table><thead><tr><th>Order</th><th>Date</th><th>Items</th><th>Total</th><th>Status</th><th>Action</th></tr></thead><tbody>${orders.map(o => `<tr><td>#${o.orderId}</td><td>${new Date(o.createdAt).toLocaleDateString()}</td><td>${o.items.reduce((n, i) => n + i.quantity, 0)}</td><td>₹${o.total}</td><td><span class="status">${o.status}</span></td><td>${['Pending', 'Confirmed'].includes(o.status) ? `<button class="btn btn-outline btn-sm" data-cancel="${o.orderId}">Cancel</button>` : '—'}</td></tr>`).join('')}</tbody></table></div>` : '<div class="empty-state"><h2>No orders yet</h2><a class="btn btn-primary" href="products.html">Start Shopping</a></div>');
      document.addEventListener('click', async e => { const b = e.target.closest('[data-cancel]'); if (b && confirm('Cancel this order?')) { try { await DairyAPI.request('/orders/' + b.dataset.cancel + '/cancel', { method: 'PUT' }); location.reload(); } catch (error) { showToast(error.message) } } });
    } catch { location.href = 'login.html?redirect=orders.html'; }
  }
})();
