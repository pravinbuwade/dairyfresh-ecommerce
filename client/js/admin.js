(async function () {
  if (document.body.dataset.page !== 'admin') return;
  try {
    const me = await DairyAPI.request('/auth/me');
    if (me.user.role !== 'admin') throw new Error('Admin only');
    const data = await DairyAPI.request('/admin/stats');
    document.getElementById('admin-content').innerHTML = `<div class="stats-grid"><div class="stat-card"><span>Products</span><strong>${data.stats.products}</strong></div><div class="stat-card"><span>Customers</span><strong>${data.stats.customers}</strong></div><div class="stat-card"><span>Orders</span><strong>${data.stats.orders}</strong></div><div class="stat-card"><span>Total Sales</span><strong>₹${data.stats.sales}</strong></div></div><section class="dashboard-panel" style="margin-top:20px"><h3>Recent orders</h3><div id="admin-orders" class="table-wrap">Loading...</div></section>`;
    const orders = await DairyAPI.request('/admin/orders');
    document.getElementById('admin-orders').innerHTML = `<table><thead><tr><th>Order</th><th>Customer</th><th>Total</th><th>Status</th></tr></thead><tbody>${orders.orders.map(o => `<tr><td>${o.orderId}</td><td>${o.user?.name || 'Customer'}</td><td>₹${o.total}</td><td><select data-status="${o._id}" ${o.status === 'Delivered' || o.status === 'Cancelled' ? 'disabled' : ''}><option>${o.status}</option>${['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'].filter(s => s !== o.status).map(s => `<option>${s}</option>`).join('')}</select></td></tr>`).join('')}</tbody></table>`;
    document.addEventListener('change', async e => { if (e.target.dataset.status) { try { await DairyAPI.request('/admin/orders/' + e.target.dataset.status + '/status', { method: 'PUT', body: JSON.stringify({ status: e.target.value }) }); showToast('Order status updated'); } catch (error) { showToast(error.message) } } });
  } catch { document.getElementById('admin-content').innerHTML = '<div class="empty-state"><h2>Admin access required</h2><p>Sign in with an administrator account.</p><a class="btn btn-primary" href="login.html?redirect=admin.html">Log in</a></div>'; }
})();
