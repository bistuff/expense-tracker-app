const THEME_KEY = 'theme_v2';
const USERS_KEY = 'local_users_v1';
const SESSION_KEY = 'local_session_v1';

export function loadTheme() {
    const saved = localStorage.getItem(THEME_KEY);
    return saved === 'dark' ? 'dark' : 'light';
}

export function saveTheme(theme) {
    localStorage.setItem(THEME_KEY, theme === 'dark' ? 'dark' : 'light');
}

function getUsers() {
    try {
        return JSON.parse(localStorage.getItem(USERS_KEY)) || [];
    } catch {
        return [];
    }
}

function saveUsers(users) {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

export function getCurrentUser() {
    try {
        return JSON.parse(localStorage.getItem(SESSION_KEY)) || null;
    } catch {
        return null;
    }
}

export function registerLocalUser(usernameOrEmail, password) {
    const normalized = usernameOrEmail.trim().toLowerCase();
    const displayName = usernameOrEmail.trim();
    const users = getUsers();

    const exists = users.some((u) => u.key === normalized);
    if (exists) {
        return { error: 'Υπάρχει ήδη λογαριασμός με αυτό το όνομα/email.' };
    }

    const newUser = {
        id: `user_${Date.now()}`,
        key: normalized,
        email: displayName,
        password: password
    };

    users.push(newUser);
    saveUsers(users);

    const sessionUser = { id: newUser.id, email: newUser.email };
    localStorage.setItem(SESSION_KEY, JSON.stringify(sessionUser));
    return { user: sessionUser };
}

export function loginLocalUser(usernameOrEmail, password) {
    const normalized = usernameOrEmail.trim().toLowerCase();
    const users = getUsers();

    const found = users.find(
        (u) => u.key === normalized && u.password === password
    );

    if (!found) {
        return { error: 'Λάθος όνομα/email ή κωδικός πρόσβασης.' };
    }

    const sessionUser = { id: found.id, email: found.email };
    localStorage.setItem(SESSION_KEY, JSON.stringify(sessionUser));
    return { user: sessionUser };
}

export function logoutLocalUser() {
    localStorage.removeItem(SESSION_KEY);
}

export function loadUserTransactions(userId) {
    if (!userId) return [];
    try {
        const raw = JSON.parse(localStorage.getItem(`local_tx_${userId}`)) || [];
        return raw.map((row) => ({
            id: row.id,
            text: row.text,
            amount: Number(row.amount),
            category: row.category,
            date: row.date
        }));
    } catch {
        return [];
    }
}

export function saveUserTransactions(userId, transactions) {
    if (!userId) return;
    localStorage.setItem(`local_tx_${userId}`, JSON.stringify(transactions));
}
