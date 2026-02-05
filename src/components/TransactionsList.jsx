import { motion } from 'framer-motion';
import { cn } from '../lib/utils';
import { ArrowUpRight, ArrowDownRight, MoreHorizontal, Search, Pencil, Trash2 } from 'lucide-react';

export default function TransactionsList({ transactions, onViewAll, onEdit, onDelete }) {
    return (
        <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3, duration: 0.5 }}
            className="bg-card/40 backdrop-blur-md border border-white/10 p-6 rounded-2xl h-full overflow-hidden flex flex-col relative group hover:border-primary/20 transition-all duration-300"
        >
            <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

            <div className="flex justify-between items-center mb-6 relative z-10">
                <div>
                    <h3 className="text-lg font-semibold tracking-tight">Recent Transactions</h3>
                    <p className="text-xs text-muted-foreground">Latest financial activity</p>
                </div>
                {onViewAll && (
                    <button
                        onClick={onViewAll}
                        className="text-xs font-medium text-primary hover:text-primary/80 transition-colors px-3 py-1.5 bg-primary/10 rounded-full hover:bg-primary/20"
                    >
                        View All
                    </button>
                )}
            </div>

            <div className="flex-1 overflow-y-auto pr-2 space-y-2 custom-scrollbar relative z-10 -mr-2">
                {transactions.map((tx) => (
                    <motion.div
                        key={tx.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex items-center justify-between p-3.5 hover:bg-white/5 rounded-xl transition-all duration-200 group/item border border-transparent hover:border-white/5 relative"
                    >
                        <div className="flex items-center gap-4">
                            <div
                                className={cn(
                                    "p-2.5 rounded-full ring-4 ring-transparent group-hover/item:ring-white/5 transition-all",
                                    !tx.color && (tx.type === 'Income' ? "bg-emerald-500/10 text-emerald-500" : "bg-rose-500/10 text-rose-500")
                                )}
                                style={tx.color ? { backgroundColor: `${tx.color}20`, color: tx.color } : {}}
                            >
                                {tx.type === 'Income' ? <ArrowDownRight size={18} /> : <ArrowUpRight size={18} />}
                            </div>
                            <div>
                                <p className="font-medium text-sm text-foreground">{tx.user}</p>
                                <p className="text-xs text-muted-foreground">{tx.date}</p>
                            </div>
                        </div>

                        <div className="flex items-center gap-4">
                            <div className="text-right">
                                <p className={cn(
                                    "font-bold text-sm",
                                    tx.type === 'Income' ? "text-emerald-500" : "text-foreground"
                                )}>
                                    {tx.type === 'Income' ? '+' : ''}{tx.amount.toFixed(2)}
                                </p>
                                <span className={cn(
                                    "text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full",
                                    tx.status === 'Completed' ? "bg-blue-500/10 text-blue-500" : "bg-yellow-500/10 text-yellow-500"
                                )}>
                                    {tx.status}
                                </span>
                            </div>

                            {/* Actions (Only visible on hover or if managing) */}
                            {(onEdit || onDelete) && (
                                <div className="flex items-center gap-1 opacity-0 group-hover/item:opacity-100 transition-opacity">
                                    {onEdit && (
                                        <button
                                            onClick={() => onEdit(tx)}
                                            className="p-1.5 hover:bg-white/10 rounded-lg text-muted-foreground hover:text-primary transition-colors"
                                            title="Edit"
                                        >
                                            <Pencil size={14} />
                                        </button>
                                    )}
                                    {onDelete && (
                                        <button
                                            onClick={() => onDelete(tx.id)}
                                            className="p-1.5 hover:bg-white/10 rounded-lg text-muted-foreground hover:text-destructive transition-colors"
                                            title="Delete"
                                        >
                                            <Trash2 size={14} />
                                        </button>
                                    )}
                                </div>
                            )}
                        </div>
                    </motion.div>
                ))}
            </div>
        </motion.div>
    );
}
