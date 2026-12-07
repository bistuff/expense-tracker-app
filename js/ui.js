export function formatCurrency(value) {
    return `${Number(value).toFixed(2)} €`;
}

export function showToast(container, message) {
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    container.appendChild(toast);

    setTimeout(() => {
        toast.remove();
    }, 2600);
}

export function applyThemeUI(theme, toggleBtn) {
    const isDark = theme === 'dark';
    document.body.classList.toggle('dark-mode', isDark);
    if (toggleBtn) {
        toggleBtn.textContent = isDark ? '☀ Light Mode' : '🌙 Dark Mode';
    }
}

export function renderSummary(elements, transactions) {
    const amounts = transactions.map((tx) => tx.amount);

    const total = amounts.reduce((acc, item) => acc + item, 0);
    const income = amounts
        .filter((item) => item > 0)
        .reduce((acc, item) => acc + item, 0);
    const expense =
        amounts
            .filter((item) => item < 0)
            .reduce((acc, item) => acc + item, 0) * -1;

    elements.balance.textContent = formatCurrency(total);
    elements.moneyPlus.textContent = `+${formatCurrency(income)}`;
    elements.moneyMinus.textContent = `-${formatCurrency(expense)}`;
}

export function renderTransactionList(listEl, transactions, onDelete) {
    listEl.innerHTML = '';

    if (transactions.length === 0) {
        const empty = document.createElement('li');
        empty.className = 'empty-state';
        empty.textContent = 'Δεν βρέθηκαν συναλλαγές με αυτά τα κριτήρια.';
        listEl.appendChild(empty);
        return;
    }

    transactions.forEach((tx) => {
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
        deleteBtn.addEventListener('click', () => onDelete(tx.id));

        rightDiv.append(amountSpan, deleteBtn);
        li.append(leftDiv, rightDiv);
        listEl.appendChild(li);
    });
}

function escapeCSVField(value) {
    const str = String(value ?? '');
    return `"${str.replace(/"/g, '""')}"`;
}

export function exportTransactionsToCSV(rows, onEmpty) {
    if (!rows || rows.length === 0) {
        if (onEmpty) onEmpty();
        return;
    }

    const headers = ['Ημερομηνία', 'Περιγραφή', 'Κατηγορία', 'Τύπος', 'Ποσό (€)'];
    const csvLines = [
        headers.map(escapeCSVField).join(','),
        ...rows.map((tx) => {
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
}
