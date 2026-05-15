/**
 * ТИПИ ДАНИХ (Раніше були в types.ts)
 */
export enum TransactionType {
    Income = 'income',
    Expense = 'expense'
}

export interface Transaction {
    type: TransactionType;
    amount: number;
    date: string;
    category: string;
}

export interface CategorySummary {
    [category: string]: number;
}

/**
 * ДОПОМІЖНІ ФУНКЦІЇ (Раніше були в helpers.ts)
 */
export function assertTransactionsArray(transactions: Transaction[], funcName: string): void {
    if (!Array.isArray(transactions)) {
        throw new TypeError(`[${funcName}] transactions must be an array, received: ${typeof transactions}`);
    }
}

export function filterTransactionsByMonth(transactions: Transaction[], monthIndex: number): Transaction[] {
    return transactions.filter(t => new Date(t.date).getMonth() === monthIndex);
}

/**
 * ОСНОВНА ЛОГІКА (Ваш відрефакторений код)
 */

/**
 * Calculates the net balance across all provided transactions.
 */
export function calculateNetBalance(transactions: Transaction[]): number {
    assertTransactionsArray(transactions, 'calculateNetBalance');

    return transactions.reduce((balance, transaction) => {
        return transaction.type === TransactionType.Income
            ? balance + transaction.amount
            : balance - transaction.amount;
    }, 0);
}

/**
 * Generates a per-category spending summary for a given calendar month.
 */
export function getMonthlyCategorySummary(
    transactions: Transaction[],
    monthIndex: number,
): CategorySummary {
    assertTransactionsArray(transactions, 'getMonthlyCategorySummary');

    if (!Number.isInteger(monthIndex) || monthIndex < 0 || monthIndex > 11) {
        throw new RangeError(
            `[getMonthlyCategorySummary] monthIndex must be an integer between 0 and 11, received: ${monthIndex}`,
        );
    }

    const monthlyTransactions = filterTransactionsByMonth(transactions, monthIndex);

    return monthlyTransactions.reduce<CategorySummary>((summary, transaction) => {
        const current = summary[transaction.category] ?? 0;
        return { ...summary, [transaction.category]: current + transaction.amount };
    }, {});
}