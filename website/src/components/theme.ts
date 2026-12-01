export const siteThemeStorageKey = 'vs2015-mcp-theme';

export function toggleSiteTheme() {
  const root = document.documentElement;
  const theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  root.dataset.theme = theme;
  try {
    localStorage.setItem(siteThemeStorageKey, theme);
  } catch {
    // Keep the current document themed when browser storage is unavailable.
  }
}
