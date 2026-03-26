// Lightweight frontend helpers (kept minimal on purpose).
// This file exists to match the requested project structure.

(function () {
  // Router-like redirect from `dashboard.html` (if used).
  if (document.currentScript && document.currentScript.dataset && document.currentScript.dataset.router === 'true') {
    const role = localStorage.getItem('role');
    const map = { doctor: 'doctor.html', patient: 'patient.html', admin: 'admin.html' };
    window.location.href = map[role] || 'index.html';
  }
})();

