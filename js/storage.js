const THEME_KEY = 'theme_v2';
const USERS_KEY = 'local_users_v1';
const SESSION_KEY = 'local_session_v1';

function safeGetItem(key) {
    try {
        return localStorage.getItem(key);
    } catch {
        return null;
    }
}

function safeSetItem(key, value) {
    try {
        localStorage.setItem(key, value);
        return true;
    } catch {
        return false;
    }
}

function safeRemoveItem(key) {
    try {
        localStorage.removeItem(key);
        return true;
    } catch {
        return false;
    }
}

export function loadTheme() {
    const saved = safeGetItem(THEME_KEY);
    return saved === 'dark' ? 'dark' : 'light';
}

export function saveTheme(theme) {
    safeSetItem(THEME_KEY, theme === 'dark' ? 'dark' : 'light');
}

function getUsers() {
    try {
        const raw = safeGetItem(USERS_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
}

function saveUsers(users) {
    return safeSetItem(USERS_KEY, JSON.stringify(users));
}

export function getCurrentUser() {
    try {
        const raw = safeGetItem(SESSION_KEY);
        return raw ? JSON.parse(raw) : null;
    } catch {
        return null;
    }
}

export function registerLocalUser(usernameOrEmail, password) {
    const trimmed = String(usernameOrEmail || '').trim();
    const normalized = trimmed.toLowerCase();
    const pass = String(password || '');

    if (!trimmed) {
        return { error: 'Συμπλήρωσε όνομα χρήστη ή email.' };
    }

    if (pass.length < 4) {
        return { error: 'Ο κωδικός πρέπει να έχει τουλάχιστον 4 χαρακτήρες.' };
    }

    const users = getUsers();
    const exists = users.some((u) => u.key === normalized);
    if (exists) {
        return { error: 'Υπάρχει ήδη λογαριασμός με αυτό το όνομα/email. Δοκίμασε Σύνδεση.' };
    }

    const newUser = {
        id: `user_${Date.now()}`,
        key: normalized,
        email: trimmed,
        password: pass
    };

    users.push(newUser);
    const savedUsers = saveUsers(users);

    const sessionUser = { id: newUser.id, email: newUser.email };
    const savedSession = safeSetItem(SESSION_KEY, JSON.stringify(sessionUser));

    if (!savedUsers || !savedSession) {
        return { error: 'Ο browser μπλόκαρε την τοπική αποθήκευση (localStorage).' };
    }

    return { user: sessionUser };
}

export function loginLocalUser(usernameOrEmail, password) {
    const normalized = String(usernameOrEmail || '').trim().toLowerCase();
    const pass = String(password || '');
    const users = getUsers();

    const found = users.find(
        (u) => u.key === normalized && u.password === pass
    );

    if (!found) {
        return { error: 'Λάθος όνομα/email ή κωδικός πρόσβασης.' };
    }

    const sessionUser = { id: found.id, email: found.email };
    safeSetItem(SESSION_KEY, JSON.stringify(sessionUser));
    return { user: sessionUser };
}

export function logoutLocalUser() {
    safeRemoveItem(SESSION_KEY);
}

export function loadUserTransactions(userId) {
    if (!userId) return [];
    try {
        const raw = JSON.parse(safeGetItem(`local_tx_${userId}`)) || [];
        return Array.isArray(raw)
            ? raw.map((row) => ({
                  id: row.id,
                  text: row.text,
                  amount: Number(row.amount),
                  category: row.category,
                  date: row.date
              }))
            : [];
    } catch {
        return [];
    }
}

export function saveUserTransactions(userId, transactions) {
    if (!userId) return;
    safeSetItem(`local_tx_${userId}`, JSON.stringify(transactions));
}
