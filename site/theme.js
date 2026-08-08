(function initializeTheme() {
  const root = document.documentElement;
  const toggle = document.querySelector('[data-theme-toggle]');
  const toggleLabel = toggle?.querySelector('.theme-toggle-label');
  let storedTheme = null;
  try {
    storedTheme = window.localStorage.getItem('dev-theme');
  } catch (error) {
    // Some file:// and privacy-restricted contexts disable localStorage.
  }
  const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';

  function applyTheme(theme) {
    root.dataset.theme = theme;
    if (!toggle) return;
    const isDark = theme === 'dark';
    if (toggleLabel) toggleLabel.textContent = isDark ? 'Light mode' : 'Dark mode';
    toggle.setAttribute('aria-label', isDark ? 'Use light color theme' : 'Use dark color theme');
    toggle.setAttribute('aria-pressed', String(isDark));
  }

  applyTheme(storedTheme === 'dark' || storedTheme === 'light' ? storedTheme : systemTheme);

  toggle?.addEventListener('click', () => {
    const nextTheme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try {
      window.localStorage.setItem('dev-theme', nextTheme);
    } catch (error) {
      // Keep the current choice for this page even when persistence is blocked.
    }
    applyTheme(nextTheme);
  });
})();
