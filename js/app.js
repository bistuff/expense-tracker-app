import {
    loadTheme,
    saveTheme,
    getCurrentUser,
    registerLocalUser,
    loginLocalUser,
    logoutLocalUser,
    loadUserTransactions,
    saveUserTransactions
} from './storage.js';
import { renderExpenseChart } from './chart.js';
import {
    applyThemeUI,
    renderSummary,
    renderTransactionList,
    exportTransactionsToCSV,
    showToast
} from './ui.js';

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

    if (isLoggedIn) {
        transactions = loadUserTransactions(user.id);
    } else {
        transactions = [];
    }
    refreshUI();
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

function handleDelete(id) {
    if (!currentUser) return;
    transactions = transactions.filter((tx) => tx.id !== id);
    saveUserTransactions(currentUser.id, transactions);
    refreshUI();
    showToast(elements.toastContainer, 'Η συναλλαγή διαγράφηκε.');
}

function handleAddTransaction(e) {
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
        id: Date.now(),
        text: elements.text.value.trim(),
        amount: signedAmount,
        category: elements.category.value,
        date: elements.date.value
    };

    transactions.unshift(newTx);
    saveUserTransactions(currentUser.id, transactions);
    refreshUI();

    elements.text.value = '';
    elements.amount.value = '';
    elements.text.focus();
    showToast(elements.toastContainer, 'Η συναλλαγή αποθηκεύτηκε τοπικά.');
}

function handleLogin(e) {
    e.preventDefault();
    const usernameOrEmail = elements.authEmail.value.trim();
    const password = elements.authPassword.value;

    const { user, error } = loginLocalUser(usernameOrEmail, password);
    if (error) {
        showToast(elements.toastContainer, error);
        return;
    }

    elements.authPassword.value = '';
    setAuthenticatedUI(user);
    showToast(elements.toastContainer, 'Συνδέθηκες επιτυχώς.');
}

function handleSignUp() {
    const usernameOrEmail = elements.authEmail.value.trim();
    const password = elements.authPassword.value;

    if (!usernameOrEmail || password.length < 4) {
        showToast(elements.toastContainer, 'Δώσε όνομα/email και κωδικό (4+ χαρακτήρες).');
        return;
    }

    const { user, error } = registerLocalUser(usernameOrEmail, password);
    if (error) {
        showToast(elements.toastContainer, error);
        return;
    }

    elements.authPassword.value = '';
    setAuthenticatedUI(user);
    showToast(elements.toastContainer, 'Ο τοπικός λογαριασμός δημιουργήθηκε.');
}

function handleLogout() {
    logoutLocalUser();
    setAuthenticatedUI(null);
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

setAuthenticatedUI(getCurrentUser());
