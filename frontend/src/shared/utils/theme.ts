function readTheme() {
  try {
    return localStorage.getItem('theme');
  } catch {
    return null;
  }
}

export function initTheme() {
  const saved = readTheme();
  const isDark = saved ? saved === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches;
  document.documentElement.classList.toggle('dark', isDark);
}

export function toggleTheme() {
  const isDark = document.documentElement.classList.toggle('dark');

  try {
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
  } catch {
    return isDark;
  }

  return isDark;
}