import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { motion } from 'framer-motion';

export default function RevenueChart({ data }) {
    if (!data || data.length === 0) {
        return (
            <div className="h-full w-full bg-card/40 backdrop-blur-md rounded-2xl border border-white/10 flex items-center justify-center text-muted-foreground">
                No data available
            </div>
        );
    }

    const CustomTooltip = ({ active, payload, label }) => {
        if (active && payload && payload.length) {
            return (
                <div className="bg-card/90 backdrop-blur-xl border border-border p-4 rounded-xl shadow-xl">
                    <p className="font-semibold mb-2">{label}</p>
                    {payload.map((entry, index) => (
                        <div key={index} className="flex items-center gap-2 text-sm">
                            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
                            <span className="text-muted-foreground capitalize">{entry.name}:</span>
                            <span className="font-medium font-mono">${entry.value.toLocaleString()}</span>
                        </div>
                    ))}
                </div>
            );
        }
        return null;
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.5 }}
            className="group relative bg-card/40 backdrop-blur-md border border-white/10 p-6 rounded-2xl h-full shadow-sm hover:border-primary/20 transition-all duration-300"
        >
            <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

            <div className="relative z-10 h-full flex flex-col">
                <div className="mb-6">
                    <h3 className="text-lg font-semibold tracking-tight">Revenue Analytics</h3>
                    <p className="text-xs text-muted-foreground">Monthly revenue vs expenses</p>
                </div>

                <div className="flex-1 w-full min-h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                            <XAxis
                                dataKey="name"
                                axisLine={false}
                                tickLine={false}
                                tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                                dy={10}
                            />
                            <YAxis
                                axisLine={false}
                                tickLine={false}
                                tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                                tickFormatter={(value) => `$${value}`}
                            />
                            <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.02)' }} />
                            <Bar
                                dataKey="revenue"
                                name="Revenue"
                                fill="hsl(var(--primary))"
                                radius={[4, 4, 0, 0]}
                                barSize={32}
                                className="hover:opacity-90 transition-opacity"
                            />
                            <Bar
                                dataKey="expenses"
                                name="Expenses"
                                fill="hsl(var(--destructive))"
                                radius={[4, 4, 0, 0]}
                                barSize={32}
                                className="hover:opacity-90 transition-opacity"
                            />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </motion.div>
    );
}
