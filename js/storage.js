const THEME_KEY = 'theme_v2';

export function loadTheme() {
    const saved = localStorage.getItem(THEME_KEY);
    return saved === 'dark' ? 'dark' : 'light';
}

export function saveTheme(theme) {
    localStorage.setItem(THEME_KEY, theme === 'dark' ? 'dark' : 'light');
}
