import { useState, useEffect } from 'react';
import { db } from '../services/db';
import { ArrowUpRight, ArrowDownRight, Search, Filter, Trash2, Pencil } from 'lucide-react';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import TransactionForm from '../components/TransactionForm';
import ErrorBoundary from '../components/ErrorBoundary';

export default function Transactions({ initialSearch = '', onManageCategories }) {
    const [transactions, setTransactions] = useState([]);
    const [filter, setFilter] = useState('All'); // All, Income, Expense
    const [search, setSearch] = useState(initialSearch);

    // Edit/Delete State
    const [isTransactionModalOpen, setIsTransactionModalOpen] = useState(false);
    const [editingTx, setEditingTx] = useState(null);

    // Batch Delete State
    const [batchStart, setBatchStart] = useState('');
    const [batchEnd, setBatchEnd] = useState('');

    useEffect(() => {
        setSearch(initialSearch);
    }, [initialSearch]);

    const fetchTx = async () => {
        const data = await db.getTransactions();
        setTransactions(data);
    };

    useEffect(() => {
        fetchTx();
    }, []);

    const handleEdit = (tx) => {
        setEditingTx(tx);
        setIsTransactionModalOpen(true);
    };

    const handleDelete = async (id) => {
        if (confirm("Are you sure you want to delete this transaction?")) {
            await db.deleteTransaction(id);
            await fetchTx();
        }
    };

    const handleBatchDelete = async () => {
        if (!batchStart || !batchEnd) return;
        if (confirm(`Are you sure you want to delete all transactions between ${batchStart} and ${batchEnd}? This cannot be undone.`)) {
            await db.deleteTransactionsRange(batchStart, batchEnd);
            setBatchStart('');
            setBatchEnd('');
            await fetchTx();
        }
    };

    const handleSaveTransaction = async (txData) => {
        try {
            if (editingTx) {
                await db.updateTransaction(editingTx.id, txData);
            } else {
                await db.addTransaction(txData);
            }
            await fetchTx();
        } catch (error) {
            console.error("Failed to save transaction:", error);
        }
    };

    const handleModalClose = () => {
        setIsTransactionModalOpen(false);
        setEditingTx(null);
    };

    const filteredTransactions = transactions.filter(tx => {
        const matchesFilter = filter === 'All' || tx.type === filter;
        const matchesSearch = tx.user.toLowerCase().includes(search.toLowerCase());
        return matchesFilter && matchesSearch;
    });

    return (
        <div className="space-y-6">
            <ErrorBoundary>
                <TransactionForm
                    isOpen={isTransactionModalOpen}
                    onClose={handleModalClose}
                    onSubmit={handleSaveTransaction}
                    initialData={editingTx}
                    onManageCategories={onManageCategories}
                />
            </ErrorBoundary>

            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight">Transactions</h2>
                    <p className="text-muted-foreground mt-1">Manage and view your financial activity.</p>
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
                        <input
                            type="text"
                            placeholder="Search..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="pl-9 pr-4 py-2 bg-card border border-border rounded-lg text-sm focus:ring-2 focus:ring-primary/20 outline-none w-full md:w-64"
                        />
                    </div>
                    <div className="flex bg-card border border-border rounded-lg p-1">
                        {['All', 'Income', 'Expense'].map(f => (
                            <button
                                key={f}
                                onClick={() => setFilter(f)}
                                className={cn(
                                    "px-3 py-1.5 text-sm font-medium rounded-md transition-all",
                                    filter === f ? "bg-primary text-primary-foreground shadow-sm" : "hover:text-foreground text-muted-foreground"
                                )}
                            >
                                {f}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Batch Delete Section */}
            <div className="bg-destructive/5 border border-destructive/10 p-4 rounded-xl flex flex-col md:flex-row items-center gap-4">
                <span className="text-destructive font-medium text-sm flex items-center gap-2 whitespace-nowrap">
                    <Trash2 size={16} /> Batch Delete
                </span>
                <div className="flex items-center gap-2 w-full md:w-auto">
                    <input
                        type="date"
                        value={batchStart}
                        onChange={(e) => setBatchStart(e.target.value)}
                        className="bg-background/50 border border-destructive/20 rounded-lg px-2 py-1.5 text-xs w-full focus:ring-2 focus:ring-destructive/20 outline-none"
                    />
                    <span className="text-muted-foreground">-</span>
                    <input
                        type="date"
                        value={batchEnd}
                        onChange={(e) => setBatchEnd(e.target.value)}
                        className="bg-background/50 border border-destructive/20 rounded-lg px-2 py-1.5 text-xs w-full focus:ring-2 focus:ring-destructive/20 outline-none"
                    />
                </div>
                <button
                    onClick={handleBatchDelete}
                    disabled={!batchStart || !batchEnd}
                    className="bg-destructive text-destructive-foreground px-4 py-1.5 rounded-lg text-xs font-medium hover:bg-destructive/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap w-full md:w-auto"
                >
                    Delete Range
                </button>
            </div>

            <div className="bg-card/40 backdrop-blur-md border border-white/10 rounded-2xl overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-muted/30 border-b border-border">
                            <tr>
                                <th className="p-4 font-medium text-muted-foreground">Description</th>
                                <th className="p-4 font-medium text-muted-foreground">Type</th>
                                <th className="p-4 font-medium text-muted-foreground">Date</th>
                                <th className="p-4 font-medium text-muted-foreground">Status</th>
                                <th className="p-4 font-medium text-muted-foreground text-right">Amount</th>
                                <th className="p-4 font-medium text-muted-foreground text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border/40">
                            {filteredTransactions.map((tx, i) => (
                                <motion.tr
                                    key={tx.id}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: i * 0.05 }}
                                    className="hover:bg-white/5 transition-colors group"
                                >
                                    <td className="p-4 font-medium flex items-center gap-2">
                                        <div
                                            className="w-2 h-2 rounded-full"
                                            style={{ backgroundColor: tx.color || 'gray' }}
                                        />
                                        {tx.user}
                                    </td>
                                    <td className="p-4">
                                        <span className={cn(
                                            "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border",
                                            tx.type === 'Income'
                                                ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20"
                                                : "bg-rose-500/10 text-rose-500 border-rose-500/20"
                                        )}>
                                            {tx.type === 'Income' ? <ArrowDownRight size={12} /> : <ArrowUpRight size={12} />}
                                            {tx.type}
                                        </span>
                                    </td>
                                    <td className="p-4 text-muted-foreground">{tx.date}</td>
                                    <td className="p-4">
                                        <span className={cn(
                                            "px-2 py-1 rounded-full text-xs font-semibold",
                                            tx.status === 'Completed' ? "bg-blue-500/10 text-blue-500" : "bg-yellow-500/10 text-yellow-500"
                                        )}>
                                            {tx.status}
                                        </span>
                                    </td>
                                    <td className={cn(
                                        "p-4 text-right font-bold",
                                        tx.type === 'Income' ? "text-emerald-500" : "text-foreground"
                                    )}>
                                        {tx.type === 'Income' ? '+' : ''}{tx.amount.toFixed(2)}
                                    </td>
                                    <td className="p-4 text-right">
                                        <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <button
                                                onClick={() => handleEdit(tx)}
                                                className="p-1.5 hover:bg-white/10 rounded-lg text-muted-foreground hover:text-primary transition-colors"
                                                title="Edit"
                                            >
                                                <Pencil size={14} />
                                            </button>
                                            <button
                                                onClick={() => handleDelete(tx.id)}
                                                className="p-1.5 hover:bg-white/10 rounded-lg text-muted-foreground hover:text-destructive transition-colors"
                                                title="Delete"
                                            >
                                                <Trash2 size={14} />
                                            </button>
                                        </div>
                                    </td>
                                </motion.tr>
                            ))}
                        </tbody>
                    </table>
                    {filteredTransactions.length === 0 && (
                        <div className="p-12 text-center text-muted-foreground">
                            No transactions found matching your criteria.
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
