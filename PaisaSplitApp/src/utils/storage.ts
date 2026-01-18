import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEYS = {
    USER: '@user',
    GROUPS: '@groups',
    EXPENSES: '@expenses',
    AUTH_TOKEN: '@auth_token',
};

// User storage
export const saveUser = async (user: any) => {
    try {
        await AsyncStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
    } catch (error) {
        console.error('Error saving user:', error);
    }
};

export const getUser = async () => {
    try {
        const user = await AsyncStorage.getItem(STORAGE_KEYS.USER);
        return user ? JSON.parse(user) : null;
    } catch (error) {
        console.error('Error getting user:', error);
        return null;
    }
};

export const removeUser = async () => {
    try {
        await AsyncStorage.removeItem(STORAGE_KEYS.USER);
    } catch (error) {
        console.error('Error removing user:', error);
    }
};

// Groups storage
export const saveGroups = async (groups: any[]) => {
    try {
        await AsyncStorage.setItem(STORAGE_KEYS.GROUPS, JSON.stringify(groups));
    } catch (error) {
        console.error('Error saving groups:', error);
    }
};

export const getGroups = async () => {
    try {
        const groups = await AsyncStorage.getItem(STORAGE_KEYS.GROUPS);
        return groups ? JSON.parse(groups) : [];
    } catch (error) {
        console.error('Error getting groups:', error);
        return [];
    }
};

// Expenses storage
export const saveExpenses = async (expenses: any[]) => {
    try {
        await AsyncStorage.setItem(STORAGE_KEYS.EXPENSES, JSON.stringify(expenses));
    } catch (error) {
        console.error('Error saving expenses:', error);
    }
};

export const getExpenses = async () => {
    try {
        const expenses = await AsyncStorage.getItem(STORAGE_KEYS.EXPENSES);
        return expenses ? JSON.parse(expenses) : [];
    } catch (error) {
        console.error('Error getting expenses:', error);
        return [];
    }
};

// Auth token
export const saveAuthToken = async (token: string) => {
    try {
        await AsyncStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, token);
    } catch (error) {
        console.error('Error saving auth token:', error);
    }
};

export const getAuthToken = async () => {
    try {
        return await AsyncStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
    } catch (error) {
        console.error('Error getting auth token:', error);
        return null;
    }
};

export const removeAuthToken = async () => {
    try {
        await AsyncStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
    } catch (error) {
        console.error('Error removing auth token:', error);
    }
};
