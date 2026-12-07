const balanceEl = document.getElementById('balance');
const moneyPlusEl = document.getElementById('money-plus');
const moneyMinusEl = document.getElementById('money-minus');
const listEl = document.getElementById('list');
const formEl = document.getElementById('transaction-form');

const textInput = document.getElementById('text');
const typeInput = document.getElementById('type');
const amountInput = document.getElementById('amount');
const categoryInput = document.getElementById('category');
const dateInput = document.getElementById('date');

const searchInput = document.getElementById('search-input');
const filterCategorySelect = document.getElementById('filter-category');
const chartCanvas = document.getElementById('expenseChart');
const themeToggleBtn = document.getElementById('theme-toggle');
const exportCsvBtn = document.getElementById('export-csv-btn');
const toastContainer = document.getElementById('toast-container');

let transactions = JSON.parse(localStorage.getItem('transactions_v2')) || [];
let expenseChart = null;

dateInput.valueAsDate = new Date();

function showToast(message) {
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    toastContainer.appendChild(toast);

    setTimeout(() => {
        toast.remove();
    }, 2600);
}

function applyTheme(theme) {
    const isDark = theme === 'dark';
    document.body.classList.toggle('dark-mode', isDark);
    themeToggleBtn.textContent = isDark ? '☀ Light Mode' : '🌙 Dark Mode';
    localStorage.setItem('theme_v2', isDark ? 'dark' : 'light');
    renderChart();
}

function initTheme() {
    const savedTheme = localStorage.getItem('theme_v2') || 'light';
    document.body.classList.toggle('dark-mode', savedTheme === 'dark');
    themeToggleBtn.textContent = savedTheme === 'dark' ? '☀ Light Mode' : '🌙 Dark Mode';
}

function saveTransactions() {
    localStorage.setItem('transactions_v2', JSON.stringify(transactions));
}

function formatCurrency(value) {
    return `${Number(value).toFixed(2)} €`;
}

function getFilteredTransactions() {
    const query = searchInput.value.trim().toLowerCase();
    const selectedCategory = filterCategorySelect.value;

    return transactions.filter((tx) => {
        const matchesText = tx.text.toLowerCase().includes(query);
        const matchesCategory =
            selectedCategory === 'ALL' || tx.category === selectedCategory;
        return matchesText && matchesCategory;
    });
}

function renderList() {
    const filtered = getFilteredTransactions();
    listEl.innerHTML = '';

    if (filtered.length === 0) {
        const empty = document.createElement('li');
        empty.className = 'empty-state';
        empty.textContent = 'Δεν βρέθηκαν συναλλαγές με αυτά τα κριτήρια.';
        listEl.appendChild(empty);
        return;
    }

    filtered.forEach((tx) => {
        const isNegative = tx.amount < 0;
        const sign = isNegative ? '-' : '+';

        const li = document.createElement('li');
        li.className = `transaction-item ${isNegative ? 'minus' : 'plus'}`;

        const leftDiv = document.createElement('div');
        const titleSpan = document.createElement('span');
        titleSpan.className = 'tx-title';
        titleSpan.textContent = tx.text;

        const metaDiv = document.createElement('div');
        metaDiv.className = 'tx-meta';

        const badgeSpan = document.createElement('span');
        badgeSpan.className = 'badge';
        badgeSpan.textContent = tx.category;

        const dateSpan = document.createElement('span');
        dateSpan.textContent = tx.date;

        metaDiv.append(badgeSpan, dateSpan);
        leftDiv.append(titleSpan, metaDiv);

        const rightDiv = document.createElement('div');
        rightDiv.className = 'tx-right';

        const amountSpan = document.createElement('span');
        amountSpan.className = `tx-amount ${isNegative ? 'minus' : 'plus'}`;
        amountSpan.textContent = `${sign}${Math.abs(tx.amount).toFixed(2)} €`;

        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'delete-btn';
        deleteBtn.type = 'button';
        deleteBtn.textContent = '×';
        deleteBtn.title = 'Διαγραφή';
        deleteBtn.addEventListener('click', () => removeTransaction(tx.id));

        rightDiv.append(amountSpan, deleteBtn);
        li.append(leftDiv, rightDiv);
        listEl.appendChild(li);
    });
}

function updateSummary() {
    const amounts = transactions.map((tx) => tx.amount);

    const total = amounts.reduce((acc, item) => acc + item, 0);
    const income = amounts
        .filter((item) => item > 0)
        .reduce((acc, item) => acc + item, 0);
    const expense =
        amounts
            .filter((item) => item < 0)
            .reduce((acc, item) => acc + item, 0) * -1;

    balanceEl.textContent = formatCurrency(total);
    moneyPlusEl.textContent = `+${formatCurrency(income)}`;
    moneyMinusEl.textContent = `-${formatCurrency(expense)}`;
}

function renderChart() {
    const isDark = document.body.classList.contains('dark-mode');
    const legendColor = isDark ? '#e2e8f0' : '#334155';
    const categoryTotals = {};

    transactions
        .filter((tx) => tx.amount < 0)
        .forEach((tx) => {
            const absAmount = Math.abs(tx.amount);
            categoryTotals[tx.category] =
                (categoryTotals[tx.category] || 0) + absAmount;
        });

    const labels = Object.keys(categoryTotals);
    const data = Object.values(categoryTotals);

    if (expenseChart) {
        expenseChart.destroy();
    }

    expenseChart = new Chart(chartCanvas, {
        type: 'doughnut',
        data: {
            labels: labels.length ? labels : ['Χωρίς έξοδα'],
            datasets: [
                {
                    data: data.length ? data : [1],
                    backgroundColor: labels.length
                        ? ['#ef4444', '#f59e0b', '#3b82f6', '#8b5cf6', '#10b981', '#64748b']
                        : [isDark ? '#334155' : '#e2e8f0'],
                    borderWidth: 1
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        color: legendColor
                    }
                }
            }
        }
    });
}

function escapeCSVField(value) {
    const str = String(value ?? '');
    return `"${str.replace(/"/g, '""')}"`;
}

function exportToCSV() {
    const rowsToExport = getFilteredTransactions();

    if (rowsToExport.length === 0) {
        showToast('Δεν υπάρχουν συναλλαγές για εξαγωγή.');
        return;
    }

    const headers = ['Ημερομηνία', 'Περιγραφή', 'Κατηγορία', 'Τύπος', 'Ποσό (€)'];
    const csvLines = [
        headers.map(escapeCSVField).join(','),
        ...rowsToExport.map((tx) => {
            const typeLabel = tx.amount < 0 ? 'Έξοδο' : 'Έσοδο';
            return [
                tx.date,
                tx.text,
                tx.category,
                typeLabel,
                tx.amount.toFixed(2)
            ]
                .map(escapeCSVField)
                .join(',');
        })
    ];

    // BOM (\uFEFF) ώστε το Excel να αναγνωρίζει σωστά τα ελληνικά
    const blob = new Blob(['\uFEFF' + csvLines.join('\n')], {
        type: 'text/csv;charset=utf-8;'
    });
    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = url;
    link.download = `transactions-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);

    showToast('Το αρχείο CSV κατέβηκε επιτυχώς.');
}

function addTransaction(e) {
    e.preventDefault();

    const rawAmount = parseFloat(amountInput.value);
    if (!textInput.value.trim() || Number.isNaN(rawAmount) || rawAmount <= 0) {
        return;
    }

    const signedAmount =
        typeInput.value === 'expense' ? -Math.abs(rawAmount) : Math.abs(rawAmount);

    const transaction = {
        id: Date.now(),
        text: textInput.value.trim(),
        amount: signedAmount,
        category: categoryInput.value,
        date: dateInput.value
    };

    transactions.unshift(transaction);
    saveTransactions();
    refreshUI();

    textInput.value = '';
    amountInput.value = '';
    textInput.focus();
    showToast('Η συναλλαγή προστέθηκε.');
}

function removeTransaction(id) {
    transactions = transactions.filter((tx) => tx.id !== id);
    saveTransactions();
    refreshUI();
    showToast('Η συναλλαγή διαγράφηκε.');
}

function refreshUI() {
    updateSummary();
    renderList();
    renderChart();
}

themeToggleBtn.addEventListener('click', () => {
    const nextTheme = document.body.classList.contains('dark-mode')
        ? 'light'
        : 'dark';
    applyTheme(nextTheme);
});

exportCsvBtn.addEventListener('click', exportToCSV);
formEl.addEventListener('submit', addTransaction);
searchInput.addEventListener('input', renderList);
filterCategorySelect.addEventListener('change', renderList);

initTheme();
refreshUI();
