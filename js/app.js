import {
    loadTransactions,
    saveTransactions,
    loadTheme,
    saveTheme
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

let transactions = loadTransactions();
let currentTheme = loadTheme();

elements.date.valueAsDate = new Date();
applyThemeUI(currentTheme, elements.themeToggle);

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

function handleDelete(id) {
    transactions = transactions.filter((tx) => tx.id !== id);
    saveTransactions(transactions);
    refreshUI();
    showToast(elements.toastContainer, 'Η συναλλαγή διαγράφηκε.');
}

function handleAddTransaction(e) {
    e.preventDefault();

    const rawAmount = parseFloat(elements.amount.value);
    if (!elements.text.value.trim() || Number.isNaN(rawAmount) || rawAmount <= 0) {
        return;
    }

    const signedAmount =
        elements.type.value === 'expense'
            ? -Math.abs(rawAmount)
            : Math.abs(rawAmount);

    const transaction = {
        id: Date.now(),
        text: elements.text.value.trim(),
        amount: signedAmount,
        category: elements.category.value,
        date: elements.date.value
    };

    transactions.unshift(transaction);
    saveTransactions(transactions);
    refreshUI();

    elements.text.value = '';
    elements.amount.value = '';
    elements.text.focus();
    showToast(elements.toastContainer, 'Η συναλλαγή προστέθηκε.');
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

function refreshUI() {
    renderSummary(elements, transactions);
    renderTransactionList(elements.list, getFilteredTransactions(), handleDelete);
    renderExpenseChart(
        elements.chartCanvas,
        transactions,
        currentTheme === 'dark'
    );
}

elements.themeToggle.addEventListener('click', handleToggleTheme);
elements.exportCsvBtn.addEventListener('click', handleExportCSV);
elements.form.addEventListener('submit', handleAddTransaction);
elements.search.addEventListener('input', () => {
    renderTransactionList(elements.list, getFilteredTransactions(), handleDelete);
});
elements.filterCategory.addEventListener('change', () => {
    renderTransactionList(elements.list, getFilteredTransactions(), handleDelete);
});

refreshUI();
