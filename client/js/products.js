(function () {
  if (!document.body.dataset.page || !['products', 'categories', 'wishlist'].includes(document.body.dataset.page)) return;
  const params = new URLSearchParams(location.search);
  let page = 1;
  async function loadCategories() {
    try {
      const data = await DairyAPI.request('/categories');
      const grid = document.getElementById('category-grid');
      if (grid) grid.innerHTML = data.categories.map(c => {
        const image = window.DairyCategoryImages[c.slug] || window.DairyCategoryImages['fresh-milk'];
        return `<a class="category-card" href="products.html?category=${c.slug}"><img src="https://images.unsplash.com/${image}?auto=format&fit=crop&w=500&q=80" alt="${c.name}" loading="lazy" decoding="async"><span>${c.name}</span></a>`;
      }).join('');
    } catch { }
  }
  async function loadProducts(resetPage = false) {
    if (resetPage) page = 1;
    const qs = new URLSearchParams();
    qs.set('page', page);
    qs.set('limit', 12);
    const searchInput = document.getElementById('product-search');
    const search = searchInput ? searchInput.value.trim() : params.get('search') || '';
    const category = params.get('category') || '';
    const sort = params.get('sort') || '';
    if (search) qs.set('search', search);
    if (category) qs.set('category', category);
    if (sort) qs.set('sort', sort);
    const grid = document.getElementById('product-grid');
    if (!grid) return;
    grid.innerHTML = '<div class="loader"></div>';
    try {
      const data = await DairyAPI.request('/products?' + qs);
      grid.innerHTML = data.products.length ? data.products.map(productCard).join('') : '<div class="empty-state"><h3>No products found</h3><p>Try a different search.</p></div>';
      document.getElementById('pagination').innerHTML = Array.from({ length: data.pagination.pages }, (_, i) => `<button class="${i + 1 === page ? 'active' : ''}" data-page="${i + 1}">${i + 1}</button>`).join('');
    } catch (error) { grid.innerHTML = `<div class="empty-state">${error.message}</div>`; }
  }
  if (document.getElementById('category-grid')) loadCategories();
  if (document.getElementById('product-grid')) {
    const searchInput = document.getElementById('product-search');
    if (searchInput) searchInput.value = params.get('search') || '';
    loadProducts();
  }
  document.addEventListener('submit', (e) => { if (e.target.id === 'product-search-form') { e.preventDefault(); loadProducts(true); } });
  document.getElementById('product-search')?.addEventListener('input', () => {
    clearTimeout(window.searchTimer);
    window.searchTimer = setTimeout(() => loadProducts(true), 400);
  });
  document.getElementById('pagination')?.addEventListener('click', e => {
    if (e.target.dataset.page) { page = Number(e.target.dataset.page); loadProducts(); scrollTo({ top: 0, behavior: 'smooth' }); }
  });
})();
