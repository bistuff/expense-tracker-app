let expenseChart = null;

export function renderExpenseChart(canvas, transactions, isDark) {
    if (!canvas || typeof Chart === 'undefined') {
        return;
    }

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

    expenseChart = new Chart(canvas, {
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
