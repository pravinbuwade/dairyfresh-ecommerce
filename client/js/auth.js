const authRedirect = () => {
  const params = new URLSearchParams(location.search);
  location.href = params.get('redirect') || 'profile.html';
};
document.getElementById('register-form')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const form = e.currentTarget;
  const body = Object.fromEntries(new FormData(form));
  try {
    await DairyAPI.request('/auth/register', { method: 'POST', body: JSON.stringify(body) });
    showToast('Account created successfully');
    authRedirect();
  } catch (error) { showToast(error.message); }
});
document.getElementById('login-form')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const body = Object.fromEntries(new FormData(e.currentTarget));
  try {
    await DairyAPI.request('/auth/login', { method: 'POST', body: JSON.stringify(body) });
    showToast('Welcome back');
    authRedirect();
  } catch (error) { showToast(error.message); }
});
