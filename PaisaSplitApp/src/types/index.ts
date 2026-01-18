export interface User {
    id: string;
    username: string;
    email: string;
    fullName: string;
    avatarUrl?: string;
    phone?: string;
    createdAt: string;
}

export interface Group {
    id: string;
    name: string;
    description?: string;
    iconUrl?: string;
    currencyCode: string;
    createdBy: string;
    members: GroupMember[];
    createdAt: string;
    totalExpenses: number;
}

export interface GroupMember {
    userId: string;
    role: 'admin' | 'moderator' | 'member';
    joinedAt: string;
}

export interface Expense {
    id: string;
    groupId: string;
    description: string;
    amount: number;
    currencyCode: string;
    category: ExpenseCategory;
    paidBy: string;
    receiptUrl?: string;
    notes?: string;
    expenseDate: string;
    createdAt: string;
    splits: ExpenseSplit[];
}

export interface ExpenseSplit {
    userId: string;
    amount: number;
    percentage?: number;
    isSettled: boolean;
    settledAt?: string;
}

export type ExpenseCategory =
    | 'dining'
    | 'groceries'
    | 'transport'
    | 'utilities'
    | 'entertainment'
    | 'shopping'
    | 'rent'
    | 'healthcare'
    | 'other';

export interface Balance {
    userId: string;
    groupId: string;
    owes: number;
    isOwed: number;
    netBalance: number;
}

export interface Settlement {
    id: string;
    groupId: string;
    fromUserId: string;
    toUserId: string;
    amount: number;
    currencyCode: string;
    paymentMethod: PaymentMethod;
    notes?: string;
    settlementDate: string;
}

export type PaymentMethod = 'bank' | 'upi' | 'paypal' | 'crypto' | 'cash';

export interface CategoryInfo {
    id: ExpenseCategory;
    name: string;
    icon: string;
    color: string;
}
