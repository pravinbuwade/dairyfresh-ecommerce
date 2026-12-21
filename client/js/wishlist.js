(async function () {
  if (document.body.dataset.page !== 'wishlist') return;
  try {
    const { wishlist } = await DairyAPI.request('/cart/wishlist');
    document.getElementById('wishlist-grid').innerHTML = wishlist.length ? wishlist.map(productCard).join('') : '<div class="empty-state"><h2>Your wishlist is empty</h2><a class="btn btn-primary" href="products.html">Discover products</a></div>';
  } catch { location.href = 'login.html?redirect=wishlist.html'; }
})();
