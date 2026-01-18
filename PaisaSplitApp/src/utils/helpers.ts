import { Expense, ExpenseSplit } from '../types';

// Generate unique ID
export const generateId = (): string => {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

// Calculate expense splits
export const calculateSplits = (
    amount: number,
    memberIds: string[],
    splitType: 'equal' | 'percentage' | 'exact' = 'equal',
    customSplits?: { [userId: string]: number }
): ExpenseSplit[] => {
    const splits: ExpenseSplit[] = [];

    if (splitType === 'equal') {
        const splitAmount = amount / memberIds.length;
        memberIds.forEach(userId => {
            splits.push({
                userId,
                amount: Math.round(splitAmount * 100) / 100,
                percentage: Math.round((100 / memberIds.length) * 100) / 100,
                isSettled: false,
            });
        });
    } else if (splitType === 'exact' && customSplits) {
        memberIds.forEach(userId => {
            const splitAmount = customSplits[userId] || 0;
            splits.push({
                userId,
                amount: splitAmount,
                percentage: Math.round((splitAmount / amount) * 100 * 100) / 100,
                isSettled: false,
            });
        });
    }

    return splits;
};

// Calculate user balance in a group
export const calculateUserBalance = (
    userId: string,
    expenses: Expense[]
): { owes: number; isOwed: number; netBalance: number } => {
    let owes = 0;
    let isOwed = 0;

    expenses.forEach(expense => {
        const split = expense.splits.find(s => s.userId === userId);

        if (expense.paidBy === userId && split) {
            // User paid for the expense
            const othersShare = expense.amount - split.amount;
            isOwed += othersShare;
        } else if (split && !split.isSettled) {
            // User owes money
            owes += split.amount;
        }
    });

    return {
        owes: Math.round(owes * 100) / 100,
        isOwed: Math.round(isOwed * 100) / 100,
        netBalance: Math.round((isOwed - owes) * 100) / 100,
    };
};

// Format currency
export const formatCurrency = (amount: number, currencyCode: string = 'USD'): string => {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: currencyCode,
    }).format(amount);
};

// Format date
export const formatDate = (date: string): string => {
    const d = new Date(date);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (d.toDateString() === today.toDateString()) {
        return 'Today';
    } else if (d.toDateString() === yesterday.toDateString()) {
        return 'Yesterday';
    } else {
        return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }
};

// Get category icon
export const getCategoryIcon = (category: string): string => {
    const icons: { [key: string]: string } = {
        dining: 'restaurant',
        groceries: 'cart',
        transport: 'car',
        utilities: 'flash',
        entertainment: 'film',
        shopping: 'bag',
        rent: 'home',
        healthcare: 'medkit',
        other: 'ellipsis-horizontal',
    };
    return icons[category] || 'ellipsis-horizontal';
};

// Get category color
export const getCategoryColor = (category: string): string => {
    const colors: { [key: string]: string } = {
        dining: '#EF4444',
        groceries: '#10B981',
        transport: '#3B82F6',
        utilities: '#F59E0B',
        entertainment: '#8B5CF6',
        shopping: '#EC4899',
        rent: '#6366F1',
        healthcare: '#14B8A6',
        other: '#6B7280',
    };
    return colors[category] || '#6B7280';
};

// Validate email
export const isValidEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
};

// Validate password
export const isValidPassword = (password: string): boolean => {
    return password.length >= 6;
};
