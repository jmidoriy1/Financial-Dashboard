import { useEffect, useState } from 'react';
import { db } from '../services/db';
import StatsCard from '../components/StatsCard';
import RevenueChart from '../components/RevenueChart';
import TransactionsList from '../components/TransactionsList';
import TransactionForm from '../components/TransactionForm';
import ErrorBoundary from '../components/ErrorBoundary'; // Import
import { DollarSign, Wallet, TrendingUp, PiggyBank } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Dashboard({ setActiveTab, onManageCategories }) {
    const [loading, setLoading] = useState(true);
    const [isTransactionModalOpen, setIsTransactionModalOpen] = useState(false);
    const [editingTx, setEditingTx] = useState(null); // State for editing
    const [data, setData] = useState({
        user: null,
        stats: null,
        revenue: [],
        transactions: []
    });

    const fetchData = async () => {
        try {
            const [user, stats, revenue, transactions] = await Promise.all([
                db.getUser(),
                db.getStats(),
                db.getRevenueData(),
                db.getTransactions()
            ]);
            // Limit transactions in dashboard view
            setData({ user, stats, revenue, transactions: transactions.slice(0, 5) });
        } catch (error) {
            console.error("Failed to fetch dashboard data:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleSaveTransaction = async (txData) => {
        try {
            if (editingTx) {
                await db.updateTransaction(editingTx.id, txData);
            } else {
                await db.addTransaction(txData);
            }
            // Refresh
            await fetchData();
        } catch (error) {
            console.error("Failed to save transaction:", error);
        }
    };

    const handleDeleteTransaction = async (id) => {
        if (confirm("Are you sure you want to delete this transaction?")) {
            await db.deleteTransaction(id);
            await fetchData();
        }
    };

    const handleEditStart = (tx) => {
        setEditingTx(tx);
        setIsTransactionModalOpen(true);
    };

    const handleModalClose = () => {
        setIsTransactionModalOpen(false);
        setEditingTx(null);
    };

    if (loading) {
        return (
            <div className="flex h-[80vh] items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-primary border-b-2"></div>
            </div>
        );
    }

    const { user, stats, revenue, transactions } = data;

    return (
        <div className="space-y-6 pb-6">
            <ErrorBoundary>
                <TransactionForm
                    isOpen={isTransactionModalOpen}
                    onClose={handleModalClose}
                    onSubmit={handleSaveTransaction}
                    initialData={editingTx}
                    onManageCategories={onManageCategories}
                />
            </ErrorBoundary>

            {/* Header Section */}
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col md:flex-row md:items-center justify-between gap-4 py-2"
            >
                <div>
                    <h2 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
                        Welcome back, {user?.name.split(' ')[0]} 👋
                    </h2>
                    <p className="text-muted-foreground mt-1">Here's your financial overview for today.</p>
                </div>
                <div className="flex gap-3">
                    <button
                        onClick={() => setIsTransactionModalOpen(true)}
                        className="px-5 py-2.5 bg-primary text-primary-foreground rounded-xl font-medium shadow-lg shadow-primary/25 hover:shadow-primary/40 transition-all hover:-translate-y-0.5 active:scale-95"
                    >
                        + Add Transaction
                    </button>
                </div>
            </motion.div>

            {/* Custom Bento Grid Layout */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {/* Stats Row */}
                <StatsCard
                    title="Total Balance"
                    value={`$${stats.balance.toLocaleString('en-US', { minimumFractionDigits: 2 })}`}
                    icon={Wallet}
                    trend={stats.trends.balance}
                    delay={0}
                />
                <StatsCard
                    title="Monthly Income"
                    value={`$${stats.monthlyIncome.toLocaleString('en-US', { minimumFractionDigits: 2 })}`}
                    icon={DollarSign}
                    trend={stats.trends.income}
                    delay={0.1}
                />
                <StatsCard
                    title="Monthly Expenses"
                    value={`$${stats.monthlyExpenses.toLocaleString('en-US', { minimumFractionDigits: 2 })}`}
                    icon={TrendingUp}
                    trend={stats.trends.expenses}
                    delay={0.2}
                />
                <StatsCard
                    title="Total Savings"
                    value={`$${stats.savings.toLocaleString('en-US', { minimumFractionDigits: 2 })}`}
                    icon={PiggyBank}
                    trend={stats.trends.savings}
                    delay={0.3}
                />

                {/* Main Content Area: Charts & Lists */}
                <div className="lg:col-span-3 h-[450px]">
                    <RevenueChart data={revenue} />
                </div>
                <div className="lg:col-span-1 h-[450px]">
                    <TransactionsList
                        transactions={transactions}
                        onViewAll={() => setActiveTab('Transactions')}
                        onEdit={handleEditStart}
                        onDelete={handleDeleteTransaction}
                    />
                </div>
            </div>
        </div>
    );
}
