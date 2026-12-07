import { loadTheme, saveTheme } from './storage.js';
import { renderExpenseChart } from './chart.js';
import {
    applyThemeUI,
    renderSummary,
    renderTransactionList,
    exportTransactionsToCSV,
    showToast
} from './ui.js';
import {
    supabase,
    signInWithEmail,
    signUpWithEmail,
    signOut,
    fetchTransactions,
    insertTransaction,
    deleteTransactionById
} from './supabase.js';

const elements = {
    authPanel: document.getElementById('auth-panel'),
    authForm: document.getElementById('auth-form'),
    authEmail: document.getElementById('auth-email'),
    authPassword: document.getElementById('auth-password'),
    loginBtn: document.getElementById('login-btn'),
    signupBtn: document.getElementById('signup-btn'),
    userEmail: document.getElementById('user-email'),
    logoutBtn: document.getElementById('logout-btn'),
    dashboardGrid: document.getElementById('dashboard-grid'),
    balance: document.getElementById('balance'),
    moneyPlus: document.getElementById('money-plus'),
    moneyMinus: document.getElementById('money-minus'),
    list: document.getElementById('list'),
    form: document.getElementById('transaction-form'),
    text: document.getElementById('text'),
    type: document.getElementById('type'),
    amount: document.getElementById('amount'),
    category: document.getElementById('category'),
    date: document.getElementById('date'),
    search: document.getElementById('search-input'),
    filterCategory: document.getElementById('filter-category'),
    chartCanvas: document.getElementById('expenseChart'),
    themeToggle: document.getElementById('theme-toggle'),
    exportCsvBtn: document.getElementById('export-csv-btn'),
    toastContainer: document.getElementById('toast-container')
};

let transactions = [];
let currentUser = null;
let currentTheme = loadTheme();

elements.date.valueAsDate = new Date();
applyThemeUI(currentTheme, elements.themeToggle);

function setAuthenticatedUI(user) {
    currentUser = user;
    const isLoggedIn = Boolean(user);

    elements.authPanel.hidden = isLoggedIn;
    elements.dashboardGrid.hidden = !isLoggedIn;
    elements.logoutBtn.hidden = !isLoggedIn;
    elements.userEmail.hidden = !isLoggedIn;
    elements.userEmail.textContent = isLoggedIn ? user.email : '';
}

function getFilteredTransactions() {
    const query = elements.search.value.trim().toLowerCase();
    const selectedCategory = elements.filterCategory.value;

    return transactions.filter((tx) => {
        const matchesText = tx.text.toLowerCase().includes(query);
        const matchesCategory =
            selectedCategory === 'ALL' || tx.category === selectedCategory;
        return matchesText && matchesCategory;
    });
}

function refreshUI() {
    renderSummary(elements, transactions);
    renderTransactionList(elements.list, getFilteredTransactions(), handleDelete);
    renderExpenseChart(
        elements.chartCanvas,
        transactions,
        currentTheme === 'dark'
    );
}

async function loadUserTransactions() {
    try {
        transactions = await fetchTransactions();
        refreshUI();
    } catch (err) {
        showToast(elements.toastContainer, `Σφάλμα φόρτωσης: ${err.message}`);
    }
}

async function handleDelete(id) {
    try {
        await deleteTransactionById(id);
        transactions = transactions.filter((tx) => tx.id !== id);
        refreshUI();
        showToast(elements.toastContainer, 'Η συναλλαγή διαγράφηκε.');
    } catch (err) {
        showToast(elements.toastContainer, `Σφάλμα διαγραφής: ${err.message}`);
    }
}

async function handleAddTransaction(e) {
    e.preventDefault();
    if (!currentUser) return;

    const rawAmount = parseFloat(elements.amount.value);
    if (!elements.text.value.trim() || Number.isNaN(rawAmount) || rawAmount <= 0) {
        return;
    }

    const signedAmount =
        elements.type.value === 'expense'
            ? -Math.abs(rawAmount)
            : Math.abs(rawAmount);

    const newTx = {
        text: elements.text.value.trim(),
        amount: signedAmount,
        category: elements.category.value,
        date: elements.date.value
    };

    try {
        const saved = await insertTransaction(newTx, currentUser.id);
        transactions.unshift(saved);
        refreshUI();

        elements.text.value = '';
        elements.amount.value = '';
        elements.text.focus();
        showToast(elements.toastContainer, 'Η συναλλαγή αποθηκεύτηκε στο cloud.');
    } catch (err) {
        showToast(elements.toastContainer, `Σφάλμα αποθήκευσης: ${err.message}`);
    }
}

async function handleLogin(e) {
    e.preventDefault();
    const email = elements.authEmail.value.trim();
    const password = elements.authPassword.value;

    const { error } = await signInWithEmail(email, password);
    if (error) {
        showToast(elements.toastContainer, `Αποτυχία σύνδεσης: ${error.message}`);
        return;
    }
    showToast(elements.toastContainer, 'Συνδέθηκες επιτυχώς.');
}

async function handleSignUp() {
    const email = elements.authEmail.value.trim();
    const password = elements.authPassword.value;

    if (!email || password.length < 6) {
        showToast(elements.toastContainer, 'Δώσε έγκυρο email και κωδικό (6+ χαρακτήρες).');
        return;
    }

    const { data, error } = await signUpWithEmail(email, password);
    if (error) {
        showToast(elements.toastContainer, `Σφάλμα εγγραφής: ${error.message}`);
        return;
    }

    if (data.session) {
        showToast(elements.toastContainer, 'Ο λογαριασμός δημιουργήθηκε.');
    } else {
        showToast(elements.toastContainer, 'Έλεγξε το email σου για επιβεβαίωση λογαριασμού.');
    }
}

async function handleLogout() {
    const { error } = await signOut();
    if (error) {
        showToast(elements.toastContainer, `Σφάλμα αποσύνδεσης: ${error.message}`);
        return;
    }
    transactions = [];
    refreshUI();
    showToast(elements.toastContainer, 'Αποσυνδέθηκες.');
}

function handleToggleTheme() {
    currentTheme = currentTheme === 'dark' ? 'light' : 'dark';
    saveTheme(currentTheme);
    applyThemeUI(currentTheme, elements.themeToggle);
    renderExpenseChart(
        elements.chartCanvas,
        transactions,
        currentTheme === 'dark'
    );
}

function handleExportCSV() {
    exportTransactionsToCSV(getFilteredTransactions(), () => {
        showToast(elements.toastContainer, 'Δεν υπάρχουν συναλλαγές για εξαγωγή.');
    });
}

elements.authForm.addEventListener('submit', handleLogin);
elements.signupBtn.addEventListener('click', handleSignUp);
elements.logoutBtn.addEventListener('click', handleLogout);
elements.themeToggle.addEventListener('click', handleToggleTheme);
elements.exportCsvBtn.addEventListener('click', handleExportCSV);
elements.form.addEventListener('submit', handleAddTransaction);
elements.search.addEventListener('input', () => {
    renderTransactionList(elements.list, getFilteredTransactions(), handleDelete);
});
elements.filterCategory.addEventListener('change', () => {
    renderTransactionList(elements.list, getFilteredTransactions(), handleDelete);
});

supabase.auth.onAuthStateChange(async (_event, session) => {
    const user = session?.user ?? null;
    setAuthenticatedUI(user);

    if (user) {
        await loadUserTransactions();
    } else {
        transactions = [];
        refreshUI();
    }
});
