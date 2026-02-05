import { useState, useEffect } from 'react';
import { db } from '../services/db';
import RevenueChart from '../components/RevenueChart';
import { motion } from 'framer-motion';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';

export default function Analytics() {
    const [revenueData, setRevenueData] = useState([]);
    const [categoryData, setCategoryData] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadData = async () => {
            const rev = await db.getRevenueData();
            const txs = await db.getTransactions();

            // Mock Category logic using simplified regex or type
            // In a real app, this would be computed from tags or DB
            const expenses = txs.filter(t => t.type === 'Expense');
            const categories = {};

            expenses.forEach(tx => {
                // Simple auto-categorization based on name
                let cat = 'Other';
                const name = tx.user.toLowerCase();
                if (name.includes('netflix') || name.includes('spotify') || name.includes('hbo')) cat = 'Subscriptions';
                else if (name.includes('grocery') || name.includes('food') || name.includes('market')) cat = 'Food';
                else if (name.includes('uber') || name.includes('lyft') || name.includes('gas')) cat = 'Transport';
                else if (name.includes('bill') || name.includes('rent')) cat = 'Bills';

                categories[cat] = (categories[cat] || 0) + Math.abs(tx.amount);
            });

            const catData = Object.entries(categories).map(([name, value]) => ({ name, value }));

            setRevenueData(rev);
            setCategoryData(catData);
            setLoading(false);
        };
        loadData();
    }, []);

    const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

    if (loading) return null;

    return (
        <div className="space-y-6">
            <div>
                <h2 className="text-3xl font-bold tracking-tight">Analytics</h2>
                <p className="text-muted-foreground mt-1">Deep dive into your financial health.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="h-[400px]">
                    <RevenueChart data={revenueData} />
                </div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="bg-card/40 backdrop-blur-md border border-white/10 p-6 rounded-2xl h-[400px] flex flex-col relative group"
                >
                    <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

                    <h3 className="text-lg font-semibold mb-4 tracking-tight z-10">Expense Breakdown</h3>

                    <div className="flex-1 w-full relative z-10">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={categoryData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={100}
                                    paddingAngle={5}
                                    dataKey="value"
                                >
                                    {categoryData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} stroke="rgba(255,255,255,0.05)" />
                                    ))}
                                </Pie>
                                <Tooltip
                                    contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px' }}
                                    itemStyle={{ color: '#fff' }}
                                />
                                <Legend verticalAlign="bottom" height={36} iconType="circle" />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </motion.div>
            </div>
        </div>
    );
}
