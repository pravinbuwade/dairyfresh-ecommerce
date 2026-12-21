(function () {
  const page = document.body.dataset.page;
  const base = window.location.pathname.includes('/pages/') ? '../' : '';
  const state = { user: null };
  const logoMarkup = `<span class="logo-mark" aria-hidden="true"><svg class="dairy-mark-icon" viewBox="0 0 24 24" fill="none"><path d="M9 3.5h6v3l2 2.5v9.5a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V9l2-2.5v-3Z" fill="#fff" stroke="#176d35" stroke-width="1.5" stroke-linejoin="round"/><path d="M9 6.5h6M8 10h8" stroke="#176d35" stroke-width="1.5" stroke-linecap="round"/><path d="M12 12c-1.6 1.7-2 2.4-2 3.2a2 2 0 0 0 4 0c0-.8-.4-1.5-2-3.2Z" fill="#238B45"/></svg></span><span>DairyFresh</span>`;
  window.DairyCategoryImages = Object.freeze({
    'fresh-milk': 'photo-1550583724-b2692b85b150',
    'curd-yogurt': 'photo-1768204037852-d7c969973750',
    paneer: 'photo-1631452180519-c014fe946bc7',
    butter: 'photo-1589985270826-4b7bb135bc9d',
    cheese: 'photo-1486297678162-eb2a19b0a32d',
    ghee: 'photo-1563636619-e9143da7973b',
    cream: 'photo-1616150680074-939964026ef8',
    buttermilk: 'photo-1599854099235-3f1cd4a1ac86',
    eggs: 'photo-1564874997636-1a84b271c2c0',
    'bread-bakery': 'photo-1598373182308-3270495d2f58',
    'frozen-dairy': 'photo-1600796151015-fade25ec92b1',
    'fermented-dairy': 'photo-1581868164904-77b124b80242',
    'dairy-sweets': 'photo-1758910536889-43ce7b3199fd'
  });

  function toast(message) {
    const el = document.getElementById('toast');
    if (!el) return alert(message);
    el.textContent = message;
    el.classList.add('show');
    clearTimeout(window.toastTimer);
    window.toastTimer = setTimeout(() => el.classList.remove('show'), 3000);
  }
  window.showToast = toast;

  function buildHeader() {
    const header = document.getElementById('site-header');
    if (!header) return;
    const categories = [
      ['Bread and Bakery', 'bread-bakery'],
      ['Butter', 'butter'],
      ['Buttermilk', 'buttermilk'],
      ['Cheese', 'cheese'],
      ['Cream', 'cream'],
      ['Curd & Yogurt', 'curd-yogurt'],
      ['Dairy-Based Sweets', 'dairy-sweets'],
      ['Eggs', 'eggs'],
      ['Fermented Dairy Products', 'fermented-dairy'],
      ['Fresh Milk', 'fresh-milk'],
      ['Frozen Dairy Products', 'frozen-dairy'],
      ['Ghee', 'ghee'],
      ['Paneer', 'paneer']
    ];
    const categoryLinks = categories.map(([name, slug]) =>
      `<a href="${base}pages/products.html?category=${slug}">${name}</a>`
    ).join('');
    header.innerHTML = `
      <div class="topbar"><div class="container"><span>Free delivery on orders above ₹500</span><span>Customer care: +91 98765 43210</span></div></div>
      <nav class="navbar"><div class="container nav-wrap">
        <a class="logo" href="${base}index.html">${logoMarkup}</a>
        <button class="icon-btn hamburger" id="hamburger" aria-label="Open menu" aria-controls="nav-links" aria-expanded="false">☰</button>
        <div class="nav-links" id="nav-links">
          <a href="${base}index.html">Home</a>
          <div class="dropdown"><a href="${base}pages/products.html">Products ▾</a><div class="dropdown-menu"><a href="${base}pages/products.html">All Products</a><a href="${base}pages/products.html?sort=newest">New Arrivals</a><a href="${base}pages/products.html?sort=popularity">Best Sellers</a></div></div>
          <div class="dropdown"><a href="${base}pages/categories.html">Categories ▾</a><div class="dropdown-menu category-menu"><a href="${base}pages/categories.html">All Categories</a>${categoryLinks}</div></div>
          <a href="${base}pages/about.html">About Us</a><a href="${base}pages/contact.html">Contact Us</a>
        </div>
        <div class="nav-actions">
          <button class="icon-btn" id="search-toggle" aria-label="Search" aria-controls="search-panel" aria-expanded="false"><svg class="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 4.5 4.5"/></svg></button>
          <a class="icon-btn" href="${base}pages/wishlist.html" aria-label="Wishlist">♡<span class="count" id="wishlist-count">0</span></a>
          <a class="icon-btn" href="${base}pages/cart.html" aria-label="Cart">🛒<span class="count" id="cart-count">0</span></a>
          <div class="auth-actions" id="auth-actions"><a class="btn btn-outline btn-sm" href="${base}pages/login.html">Log in</a><a class="btn btn-primary btn-sm" href="${base}pages/register.html">Sign up</a></div>
        </div>
      </div><div class="search-panel" id="search-panel"><form id="nav-search"><input name="search" placeholder="Search milk, paneer, ghee..." autocomplete="off"><button type="submit" aria-label="Search"><svg class="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 4.5 4.5"/></svg></button></form></div></nav>`;
    const navLinks = document.getElementById('nav-links');
    document.getElementById('hamburger').onclick = (event) => {
      const isOpen = navLinks.classList.toggle('open');
      event.currentTarget.setAttribute('aria-expanded', String(isOpen));
    };
    navLinks.querySelectorAll('.dropdown > a').forEach((link) => {
      link.addEventListener('click', (event) => {
        if (!window.matchMedia('(max-width: 980px)').matches) return;
        event.preventDefault();
        const dropdown = link.parentElement;
        const isOpen = dropdown.classList.toggle('open');
        link.setAttribute('aria-expanded', String(isOpen));
        navLinks.querySelectorAll('.dropdown').forEach((other) => {
          if (other !== dropdown) {
            other.classList.remove('open');
            other.querySelector(':scope > a').setAttribute('aria-expanded', 'false');
          }
        });
      });
    });
    document.getElementById('search-toggle').onclick = (event) => {
      const toggle = event.currentTarget;
      const panel = document.getElementById('search-panel');
      const isOpen = panel.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(isOpen));
      if (isOpen) panel.querySelector('input').focus();
    };
    document.getElementById('nav-search').onsubmit = (e) => {
      e.preventDefault();
      const search = new FormData(e.currentTarget).get('search');
      location.href = `${base}pages/products.html?search=${encodeURIComponent(search)}`;
    };
  }

  function buildFooter() {
    const footer = document.getElementById('site-footer');
    if (!footer) return;
    footer.className = 'footer';
    footer.innerHTML = `<div class="container footer-grid">
      <div><a class="logo" href="${base}index.html">${logoMarkup}</a><p>Pure freshness from trusted farms, delivered daily to your home.</p></div>
      <div><h4>Quick links</h4><ul><li><a href="${base}index.html">Home</a></li><li><a href="${base}pages/about.html">About Us</a></li><li><a href="${base}pages/contact.html">Contact Us</a></li><li><a href="${base}pages/orders.html">Track Orders</a></li></ul></div>
      <div><h4>Categories</h4><ul><li><a href="${base}pages/products.html?category=fresh-milk">Fresh Milk</a></li><li><a href="${base}pages/products.html?category=curd-yogurt">Curd &amp; Yogurt</a></li><li><a href="${base}pages/products.html?category=paneer">Paneer</a></li><li><a href="${base}pages/products.html?category=ghee">Ghee</a></li></ul></div>
      <div><h4>Customer care</h4><ul><li>+91 98765 43210</li><li>hello@dairyfresh.com</li><li><a href="#">Privacy Policy</a></li><li><a href="#">Terms &amp; Conditions</a></li><li><a href="#">Returns &amp; Refunds</a></li></ul></div>
    </div><div class="container footer-copy"><span>© 2026 DairyFresh. All rights reserved.</span><div class="footer-socials" aria-label="Social media">
      <a class="social-instagram" href="https://www.instagram.com/" target="_blank" rel="noopener noreferrer" aria-label="Visit Instagram"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg><span>Instagram</span></a>
      <a class="social-facebook" href="https://www.facebook.com/" target="_blank" rel="noopener noreferrer" aria-label="Visit Facebook"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M13.5 21v-8h2.7l.4-3h-3.1V8.1c0-.9.3-1.6 1.6-1.6H17V3.8c-.3 0-1.4-.1-2.7-.1-2.7 0-4.5 1.6-4.5 4.6V10H7v3h2.8v8h3.7z"/></svg><span>Facebook</span></a>
      <a class="social-youtube" href="https://www.youtube.com/" target="_blank" rel="noopener noreferrer" aria-label="Visit YouTube"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2C0 8.1 0 12 0 12s0 3.9.5 5.8a3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1c.5-1.9.5-5.8.5-5.8s0-3.9-.5-5.8zM9.6 15.3V8.7l6.3 3.3-6.3 3.3z"/></svg><span>YouTube</span></a>
    </div></div>`;
  }

  async function loadSession() {
    try {
      const data = await DairyAPI.request('/auth/me');
      state.user = data.user;
      const el = document.getElementById('auth-actions');
      if (el) el.innerHTML = `<a class="btn btn-outline btn-sm" href="${base}pages/profile.html">Hi, ${state.user.name.split(' ')[0]}</a>`;
      const cart = await DairyAPI.request('/cart').catch(() => ({ items: [] }));
      document.getElementById('cart-count').textContent = cart.items?.reduce((n, i) => n + i.quantity, 0) || 0;
      const wish = await DairyAPI.request('/cart/wishlist').catch(() => ({ wishlist: [] }));
      document.getElementById('wishlist-count').textContent = wish.wishlist?.length || 0;
    } catch {
      state.user = null;
    }
  }

  function productCard(p) {
    const discount = p.originalPrice ? Math.round((1 - p.price / p.originalPrice) * 100) : 0;
    return `<article class="product-card" data-id="${p._id}">
      <div class="product-image"><a href="${base}pages/product-details.html?id=${p._id}"><img src="${p.images?.[0] || 'https://images.unsplash.com/photo-1628088062854-d1870b4553da?auto=format&fit=crop&w=700&q=80'}" alt="${p.name}"></a>
      ${discount ? `<span class="discount-badge">${discount}% OFF</span>` : ''}<button class="wishlist-btn" data-wishlist="${p._id}" aria-label="Add to wishlist">♡</button></div>
      <div class="product-info"><span class="category-name">${p.category?.name || 'DairyFresh'}</span><h3><a href="${base}pages/product-details.html?id=${p._id}">${p.name}</a></h3>
      <div class="rating">★★★★★ <span>${p.rating?.toFixed?.(1) || p.rating || '4.8'} (${p.reviewCount || 0})</span></div><div class="price-row"><strong>₹${p.price}</strong>${p.originalPrice ? `<del>₹${p.originalPrice}</del>` : ''}</div>
      <div class="card-actions"><button class="btn btn-primary" data-add="${p._id}">Add to Cart</button><a class="btn btn-outline" href="${base}pages/product-details.html?id=${p._id}" title="View details">→</a></div></div></article>`;
  }
  window.productCard = productCard;

  async function addToCart(id) {
    try { await DairyAPI.request('/cart/items', { method: 'POST', body: JSON.stringify({ productId: id, quantity: 1 }) }); toast('Added to your cart'); location.reload(); }
    catch (error) { toast(error.message.includes('Authentication') ? 'Please log in to add items' : error.message); }
  }
  async function toggleWishlist(id) {
    try { await DairyAPI.request(`/cart/wishlist/${id}`, { method: 'POST' }); toast('Wishlist updated'); location.reload(); }
    catch (error) { toast(error.message.includes('Authentication') ? 'Please log in to manage your wishlist' : error.message); }
  }
  document.addEventListener('click', (e) => {
    const add = e.target.closest('[data-add]');
    const wish = e.target.closest('[data-wishlist]');
    if (add) addToCart(add.dataset.add);
    if (wish) toggleWishlist(wish.dataset.wishlist);
  });

  async function loadHome() {
    if (page !== 'home') return;
    try {
      const [cats, best, newest] = await Promise.all([
        DairyAPI.request('/categories'),
        DairyAPI.request('/products?sort=popularity&limit=4'),
        DairyAPI.request('/products?sort=newest&limit=4')
      ]);
      document.getElementById('category-grid').innerHTML = cats.categories.map(c => `<a class="category-card" href="pages/products.html?category=${c.slug}"><img src="https://images.unsplash.com/${window.DairyCategoryImages[c.slug] || window.DairyCategoryImages['fresh-milk']}?auto=format&fit=crop&w=500&q=80" alt="${c.name}"><span>${c.name}</span></a>`).join('');
      document.getElementById('bestseller-grid').innerHTML = best.products.map(productCard).join('');
      document.getElementById('new-grid').innerHTML = newest.products.map(productCard).join('');
    } catch (error) {
      ['category-grid', 'bestseller-grid', 'new-grid'].forEach(id => { const el = document.getElementById(id); if (el) el.innerHTML = `<div class="empty-state">Could not load fresh products. Run the server and seed the database.</div>`; });
    }
  }

  buildHeader();
  buildFooter();
  loadSession();
  loadHome();
})();
