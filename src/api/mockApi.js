// Simulating API latency
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export const mockApi = {
    getUser: async () => {
        await delay(500);
        return {
            name: "Joshua Doe",
            email: "joshua@example.com",
            avatar: "https://github.com/shadcn.png"
        };
    },

    getStats: async () => {
        await delay(600);
        return {
            balance: 124500.80,
            monthlyIncome: 8500.00,
            monthlyExpenses: 3200.50,
            savings: 5300.30,
            trends: {
                balance: 12.5,
                income: 5.2,
                expenses: -2.1,
                savings: 8.4
            }
        };
    },

    getRevenueData: async () => {
        await delay(800);
        return [
            { name: 'Jan', revenue: 4000, expenses: 2400 },
            { name: 'Feb', revenue: 3000, expenses: 1398 },
            { name: 'Mar', revenue: 2000, expenses: 9800 },
            { name: 'Apr', revenue: 2780, expenses: 3908 },
            { name: 'May', revenue: 1890, expenses: 4800 },
            { name: 'Jun', revenue: 2390, expenses: 3800 },
            { name: 'Jul', revenue: 3490, expenses: 4300 },
        ];
    },

    getTransactions: async () => {
        await delay(700);
        return [
            { id: 1, user: "Spotify Subscription", date: "2024-01-20", amount: -15.00, status: "Completed", type: "Expense" },
            { id: 2, user: "Freelance Payment", date: "2024-01-19", amount: 1200.00, status: "Completed", type: "Income" },
            { id: 3, user: "Grocery Store", date: "2024-01-18", amount: -85.50, status: "Completed", type: "Expense" },
            { id: 4, user: "Netflix", date: "2024-01-15", amount: -12.00, status: "Pending", type: "Expense" },
            { id: 5, user: "Consulting", date: "2024-01-14", amount: 2500.00, status: "Completed", type: "Income" },
        ];
    }
};
