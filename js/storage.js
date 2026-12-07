const TRANSACTIONS_KEY = 'transactions_v2';
const THEME_KEY = 'theme_v2';

export function loadTransactions() {
    try {
        const raw = localStorage.getItem(TRANSACTIONS_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
}

export function saveTransactions(transactions) {
    localStorage.setItem(TRANSACTIONS_KEY, JSON.stringify(transactions));
}

export function loadTheme() {
    const saved = localStorage.getItem(THEME_KEY);
    return saved === 'dark' ? 'dark' : 'light';
}

export function saveTheme(theme) {
    localStorage.setItem(THEME_KEY, theme === 'dark' ? 'dark' : 'light');
}
