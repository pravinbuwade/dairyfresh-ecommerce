(async function () {
  if (document.body.dataset.page !== 'profile') return;
  try {
    const { user } = await DairyAPI.request('/auth/me');
    document.getElementById('profile-content').innerHTML = `<div class="dashboard-layout"><aside class="sidebar"><a class="active" href="profile.html">Profile</a><a href="orders.html">My Orders</a><a href="wishlist.html">Wishlist</a><a href="#" id="logout-link">Logout</a></aside><section class="dashboard-panel"><h2>Personal Information</h2><form id="profile-form"><div class="field"><label>Full name</label><input name="name" value="${user.name}" required></div><div class="field"><label>Email address</label><input value="${user.email}" disabled></div><div class="field"><label>Mobile number</label><input name="phone" value="${user.phone}" required></div><button class="btn btn-primary">Save changes</button></form></section></div>`;
    document.getElementById('profile-form').onsubmit = async e => { e.preventDefault(); try { const body = Object.fromEntries(new FormData(e.currentTarget)); await DairyAPI.request('/auth/profile', { method: 'PUT', body: JSON.stringify(body) }); showToast('Profile updated'); } catch (error) { showToast(error.message); } };
    document.getElementById('logout-link').onclick = async e => { e.preventDefault(); await DairyAPI.request('/auth/logout', { method: 'POST' }); location.href = 'login.html'; };
  } catch { location.href = 'login.html?redirect=profile.html'; }
})();
