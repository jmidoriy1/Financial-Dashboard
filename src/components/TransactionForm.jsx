import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Check, Settings as SettingsIcon } from 'lucide-react';
import { db } from '../services/db';

export default function TransactionForm({ isOpen, onClose, onSubmit, initialData, onManageCategories }) {
    const [amount, setAmount] = useState('');
    const [type, setType] = useState('Expense');
    const [categoryId, setCategoryId] = useState('');
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
    const [categories, setCategories] = useState([]);

    useEffect(() => {
        const fetchCats = async () => {
            const cats = await db.getCategories();
            setCategories(cats);

            if (initialData) {
                // Populate form for editing
                setAmount(Math.abs(initialData.amount).toString());
                setType(initialData.type);
                setDate(initialData.date);
                // Find category by name (since we store name in user field) or color
                // For now, try to find by name match or keep default
                const matchedCat = cats.find(c => c.name === initialData.user) || cats[0];
                if (matchedCat) setCategoryId(matchedCat.id);
            } else if (cats.length > 0 && !categoryId) {
                // Default for new transaction
                setCategoryId(cats[0].id);
            }
        };
        if (isOpen) fetchCats();
    }, [isOpen, initialData]);

    const handleSubmit = (e) => {
        e.preventDefault();

        const selectedCat = categories.find(c => c.id == categoryId);
        if (!selectedCat || !amount) return;

        onSubmit({
            user: selectedCat.name, // Treating 'user' as description/category name for consistency with existing UI
            amount: type === 'Expense' ? -Math.abs(parseFloat(amount)) : Math.abs(parseFloat(amount)),
            type,
            date,
            status: 'Completed',
            color: selectedCat.color // Save color data
        });

        // Reset
        setAmount('');
        onClose();
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    {/* Lighter backdrop as requested */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="absolute inset-0 bg-background/60 backdrop-blur-sm"
                    />

                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 20 }}
                        className="relative w-full max-w-md bg-card border border-border rounded-2xl shadow-2xl overflow-hidden"
                    >
                        <div className="p-6">
                            <div className="flex justify-between items-center mb-6">
                                <h3 className="text-xl font-bold">{initialData ? 'Edit Transaction' : 'Add Transaction'}</h3>
                                <button onClick={onClose} className="p-2 hover:bg-accent rounded-full transition-colors">
                                    <X size={20} />
                                </button>
                            </div>

                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-muted-foreground">Type</label>
                                    <div className="grid grid-cols-2 gap-2 p-1 bg-accent/50 rounded-lg">
                                        <button
                                            type="button"
                                            onClick={() => setType('Expense')}
                                            className={`py-2 rounded-md text-sm font-medium transition-all ${type === 'Expense' ? 'bg-card shadow-sm text-destructive' : 'text-muted-foreground hover:text-foreground'}`}
                                        >
                                            Expense
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setType('Income')}
                                            className={`py-2 rounded-md text-sm font-medium transition-all ${type === 'Income' ? 'bg-card shadow-sm text-emerald-500' : 'text-muted-foreground hover:text-foreground'}`}
                                        >
                                            Income
                                        </button>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-muted-foreground">Choice</label>
                                    <div className="flex gap-2">
                                        <select
                                            value={categoryId}
                                            onChange={(e) => setCategoryId(e.target.value)}
                                            className="flex-1 bg-background border border-border rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-primary/20 transition-all appearance-none"
                                        >
                                            {categories.map(cat => (
                                                <option key={cat.id} value={cat.id}>
                                                    {cat.name}
                                                </option>
                                            ))}
                                        </select>
                                        <button
                                            type="button"
                                            onClick={onManageCategories}
                                            className="px-3 bg-accent border border-border rounded-xl hover:bg-accent/80 transition-colors flex items-center justify-center text-muted-foreground hover:text-foreground"
                                            title="Manage Categories"
                                        >
                                            <SettingsIcon size={18} />
                                        </button>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-muted-foreground">Amount</label>
                                    <div className="relative">
                                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
                                        <input
                                            type="number"
                                            step="0.01"
                                            placeholder="0.00"
                                            value={amount}
                                            onChange={(e) => setAmount(e.target.value)}
                                            className="w-full bg-background border border-border rounded-xl pl-8 pr-4 py-3 outline-none focus:ring-2 focus:ring-primary/20 transition-all font-mono text-lg"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-muted-foreground">Date</label>
                                    <input
                                        type="date"
                                        value={date}
                                        onChange={(e) => setDate(e.target.value)}
                                        className="w-full bg-background border border-border rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-primary/20 transition-all"
                                    />
                                </div>

                                <button
                                    type="submit"
                                    className="w-full bg-primary text-primary-foreground py-3.5 rounded-xl font-medium shadow-lg shadow-primary/25 hover:shadow-primary/40 active:scale-[0.98] transition-all flex items-center justify-center gap-2 mt-4"
                                >
                                    <Check size={18} />
                                    Save Transaction
                                </button>
                            </form>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
}
