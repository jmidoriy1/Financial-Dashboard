// Simulating a database using LocalStorage

const DB_KEY = 'financial_dashboard_db_v4';

const defaultData = {
    user: {
        name: "Joshua Doe",
        email: "joshua@example.com",
        avatar: "https://github.com/shadcn.png"
    },
    transactions: [],
    categories: [
        { id: 1, name: 'Food', color: '#10b981' },      // Emerald
        { id: 2, name: 'Transport', color: '#3b82f6' }, // Blue
        { id: 3, name: 'Bills', color: '#f43f5e' },     // Rose
        { id: 4, name: 'Savings', color: '#a855f7' },   // Purple
        { id: 5, name: 'Entertainment', color: '#f59e0b' } // Amber
    ]
};

// Helper: load data
const loadDB = () => {
    const data = localStorage.getItem(DB_KEY);
    if (!data) {
        localStorage.setItem(DB_KEY, JSON.stringify(defaultData));
        return defaultData;
    }
    return JSON.parse(data);
};

// Helper: save data
const saveDB = (data) => {
    localStorage.setItem(DB_KEY, JSON.stringify(data));
};

export const db = {
    getUser: async () => {
        const data = loadDB();
        return data.user;
    },

    updateUser: async (updates) => {
        const data = loadDB();
        data.user = { ...data.user, ...updates };
        saveDB(data);
        return data.user;
    },

    getTransactions: async () => {
        const data = loadDB();
        // Sort by date desc (newest first)
        return data.transactions.sort((a, b) => new Date(b.date) - new Date(a.date));
    },

    addTransaction: async (transaction) => {
        const data = loadDB();
        const newTx = { ...transaction, id: Date.now() };
        data.transactions = [newTx, ...data.transactions];
        saveDB(data);
        return newTx;
    },

    updateTransaction: async (id, updates) => {
        const data = loadDB();
        data.transactions = data.transactions.map(tx =>
            tx.id === id ? { ...tx, ...updates } : tx
        );
        saveDB(data);
    },

    deleteTransaction: async (id) => {
        const data = loadDB();
        data.transactions = data.transactions.filter(tx => tx.id !== id);
        saveDB(data);
    },

    deleteTransactionsRange: async (startDate, endDate) => {
        const data = loadDB();
        const start = new Date(startDate);
        const end = new Date(endDate);

        data.transactions = data.transactions.filter(tx => {
            const txDate = new Date(tx.date);
            return txDate < start || txDate > end;
        });
        saveDB(data);
    },

    getCategories: async () => {
        const data = loadDB();
        return data.categories || defaultData.categories;
    },

    addCategory: async (category) => {
        const data = loadDB();
        const newCat = { ...category, id: Date.now() };
        data.categories = [...(data.categories || []), newCat];
        saveDB(data);
        return newCat;
    },

    deleteCategory: async (id) => {
        const data = loadDB();
        data.categories = (data.categories || []).filter(c => c.id !== id);
        saveDB(data);
    },

    // Dynamically calculate stats based on transactions
    getStats: async () => {
        const data = loadDB();
        const transactions = data.transactions;

        const balance = transactions.reduce((acc, tx) => acc + tx.amount, 0);

        // Income: sum of positive amounts
        const monthlyIncome = transactions
            .filter(tx => tx.amount > 0)
            .reduce((acc, tx) => acc + tx.amount, 0);

        // Expenses: sum of negative amounts (absolute value for display)
        const monthlyExpenses = transactions
            .filter(tx => tx.amount < 0)
            .reduce((acc, tx) => acc + Math.abs(tx.amount), 0);

        // Savings: Simplified as (Income - Expenses) - specific "Savings" type transactions
        // For this demo, we'll just assume Savings is 20% of income
        const savings = monthlyIncome * 0.2;

        return {
            balance,
            monthlyIncome,
            monthlyExpenses,
            savings,
            trends: {
                balance: 0,
                income: 0,
                expenses: 0,
                savings: 0
            }
        };
    },

    // Aggregate revenue data for chart
    getRevenueData: async () => {
        const data = loadDB();
        const transactions = data.transactions;

        if (transactions.length === 0) {
            return [];
        }

        // Ideally we would aggregate real data here
        // For now, since we have no data, return empty to show empty state
        return [];
    },

    clearData: async () => {
        localStorage.removeItem(DB_KEY);
        window.location.reload();
    }
};
