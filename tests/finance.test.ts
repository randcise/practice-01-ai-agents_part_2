/**
 * @fileoverview Unit tests for refactored/finance.ts
 *
 * Test runner: Jest (or Vitest — API-compatible).
 * Pattern:     Arrange / Act / Assert
 * Coverage:    calculateNetBalance (9 cases) + getMonthlyCategorySummary (9 cases)
 */

// Ми змінюємо імпорт, щоб брати ВСЕ з одного файлу finance.ts
import {
    calculateNetBalance,
    getMonthlyCategorySummary,
    Transaction,
    TransactionType
} from '../refactored/finance';

// ---------------------------------------------------------------------------
// Test fixtures
// ---------------------------------------------------------------------------

const makeIncome = (amount: number, date: string, category = 'salary'): Transaction => ({
    type: TransactionType.Income,
    amount,
    date,
    category,
});

const makeExpense = (amount: number, date: string, category = 'groceries'): Transaction => ({
    type: TransactionType.Expense,
    amount,
    date,
    category,
});

// ---------------------------------------------------------------------------
// calculateNetBalance
// ---------------------------------------------------------------------------

describe('calculateNetBalance', () => {
    it('TC-01 | returns 0 for an empty array', () => {
        const transactions: Transaction[] = [];
        const result = calculateNetBalance(transactions);
        expect(result).toBe(0);
    });

    it('TC-02 | returns the correct positive balance for income-only transactions', () => {
        const transactions: Transaction[] = [
            makeIncome(1000, '2024-03-01'),
            makeIncome(500, '2024-03-15'),
        ];
        const result = calculateNetBalance(transactions);
        expect(result).toBe(1500);
    });

    it('TC-03 | returns a negative balance for expense-only transactions', () => {
        const transactions: Transaction[] = [
            makeExpense(300, '2024-03-02'),
            makeExpense(200, '2024-03-10'),
        ];
        const result = calculateNetBalance(transactions);
        expect(result).toBe(-500);
    });

    it('TC-04 | calculates net balance correctly for mixed income and expenses', () => {
        const transactions: Transaction[] = [
            makeIncome(2000, '2024-03-01'),
            makeExpense(800, '2024-03-05'),
            makeExpense(300, '2024-03-20'),
        ];
        const result = calculateNetBalance(transactions);
        expect(result).toBe(900);
    });

    it('TC-05 | handles large monetary amounts without precision loss', () => {
        const transactions: Transaction[] = [
            makeIncome(999_999_999, '2024-01-01'),
            makeExpense(1, '2024-01-02'),
        ];
        const result = calculateNetBalance(transactions);
        expect(result).toBe(999_999_998);
    });

    it('TC-06 | returns 0 when income and expenses perfectly cancel out', () => {
        const transactions: Transaction[] = [
            makeIncome(500, '2024-05-01'),
            makeExpense(500, '2024-05-15'),
        ];
        const result = calculateNetBalance(transactions);
        expect(result).toBe(0);
    });

    it('TC-07 | handles a single income transaction', () => {
        const transactions: Transaction[] = [makeIncome(42, '2024-06-01')];
        const result = calculateNetBalance(transactions);
        expect(result).toBe(42);
    });

    it('TC-08 | throws TypeError when called with null', () => {
        expect(() => calculateNetBalance(null as unknown as Transaction[])).toThrow(TypeError);
    });

    it('TC-09 | throws TypeError when called with a non-array value', () => {
        expect(() => calculateNetBalance('invalid' as unknown as Transaction[])).toThrow(TypeError);
    });
});

// ---------------------------------------------------------------------------
// getMonthlyCategorySummary
// ---------------------------------------------------------------------------

describe('getMonthlyCategorySummary', () => {
    it('TC-10 | returns an empty object when no transactions match the month', () => {
        const transactions: Transaction[] = [makeExpense(100, '2024-01-10', 'food')];
        const result = getMonthlyCategorySummary(transactions, 5); // June
        expect(result).toEqual({});
    });

    it('TC-11 | aggregates amounts correctly for a single category in a given month', () => {
        const transactions: Transaction[] = [
            makeExpense(50, '2024-03-01', 'food'),
            makeExpense(75, '2024-03-15', 'food'),
            makeExpense(100, '2024-04-01', 'food'),
        ];
        const result = getMonthlyCategorySummary(transactions, 2); // March
        expect(result).toEqual({ food: 125 });
    });

    it('TC-12 | separates totals across multiple categories', () => {
        const transactions: Transaction[] = [
            makeExpense(300, '2024-03-01', 'rent'),
            makeExpense(50, '2024-03-10', 'food'),
            makeIncome(1000, '2024-03-15', 'salary'),
        ];
        const result = getMonthlyCategorySummary(transactions, 2); // March
        expect(result).toEqual({ rent: 300, food: 50, salary: 1000 });
    });

    it('TC-13 | returns an empty object for an empty transactions array', () => {
        const transactions: Transaction[] = [];
        const result = getMonthlyCategorySummary(transactions, 0);
        expect(result).toEqual({});
    });

    it('TC-14 | handles boundary month index 0 (January) correctly', () => {
        const transactions: Transaction[] = [makeIncome(800, '2024-01-20', 'freelance')];
        const result = getMonthlyCategorySummary(transactions, 0);
        expect(result).toEqual({ freelance: 800 });
    });

    it('TC-15 | handles boundary month index 11 (December) correctly', () => {
        const transactions: Transaction[] = [makeExpense(200, '2024-12-25', 'gifts')];
        const result = getMonthlyCategorySummary(transactions, 11);
        expect(result).toEqual({ gifts: 200 });
    });

    it('TC-16 | throws RangeError for monthIndex above 11', () => {
        expect(() => getMonthlyCategorySummary([], 12)).toThrow(RangeError);
    });

    it('TC-17 | throws RangeError for negative monthIndex', () => {
        expect(() => getMonthlyCategorySummary([], -1)).toThrow(RangeError);
    });

    it('TC-18 | throws TypeError when transactions argument is undefined', () => {
        expect(() => getMonthlyCategorySummary(undefined as any, 0)).toThrow(TypeError);
    });
});