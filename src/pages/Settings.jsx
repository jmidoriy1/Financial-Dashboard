import { useState, useEffect } from 'react';
import { db } from '../services/db';
import { motion } from 'framer-motion';
import { Save, Trash2, User, Mail, Tag, Plus } from 'lucide-react';

export default function Settings({ onUpdateUser }) {
    const [user, setUser] = useState({ name: '', email: '' });
    const [categories, setCategories] = useState([]);
    const [newCategory, setNewCategory] = useState('');
    const [newColor, setNewColor] = useState('#3b82f6');
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState(null);

    useEffect(() => {
        const loadUser = async () => {
            const u = await db.getUser();
            const cats = await db.getCategories();
            setUser(u);
            setCategories(cats);
        };
        loadUser();
    }, []);

    const handleAddCategory = async () => {
        if (!newCategory.trim()) return;
        const cat = await db.addCategory({ name: newCategory, color: newColor });
        setCategories([...categories, cat]);
        setNewCategory('');
    };

    const handleDeleteCategory = async (id) => {
        await db.deleteCategory(id);
        setCategories(categories.filter(c => c.id !== id));
    };

    const handleSave = async (e) => {
        e.preventDefault();
        setLoading(true);
        await db.updateUser(user);
        if (onUpdateUser) await onUpdateUser(); // Update sidebar immediately
        setLoading(false);
        setMessage({ type: 'success', text: 'Profile updated successfully!' });
        setTimeout(() => setMessage(null), 3000);
    };

    const handleClearData = async () => {
        if (confirm("Are you sure? This will delete all your local transaction data and reload the app.")) {
            await db.clearData();
        }
    };

    return (
        <div className="max-w-2xl space-y-8">
            <div>
                <h2 className="text-3xl font-bold tracking-tight">Settings</h2>
                <p className="text-muted-foreground mt-1">Manage your account and preferences.</p>
            </div>

            <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-card/40 backdrop-blur-md border border-white/10 rounded-2xl p-8"
            >
                <h3 className="text-xl font-semibold mb-6 flex items-center gap-2">
                    <User size={20} className="text-primary" />
                    Profile Information
                </h3>

                <form onSubmit={handleSave} className="space-y-6">
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-muted-foreground">Full Name</label>
                        <div className="relative">
                            <input
                                type="text"
                                value={user.name}
                                onChange={e => setUser({ ...user, name: e.target.value })}
                                className="w-full bg-background/50 border border-border rounded-lg pl-3 pr-4 py-2.5 focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all outline-none"
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium text-muted-foreground">Email Address</label>
                        <div className="relative">
                            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                            <input
                                type="email"
                                value={user.email}
                                onChange={e => setUser({ ...user, email: e.target.value })}
                                className="w-full bg-background/50 border border-border rounded-lg pl-10 pr-4 py-2.5 focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all outline-none"
                            />
                        </div>
                    </div>

                    <div className="pt-4 flex items-center gap-4">
                        <button
                            type="submit"
                            disabled={loading}
                            className="bg-primary text-primary-foreground px-6 py-2.5 rounded-lg font-medium shadow-lg shadow-primary/25 hover:shadow-primary/40 active:scale-[0.98] transition-all flex items-center gap-2"
                        >
                            <Save size={18} />
                            {loading ? 'Saving...' : 'Save Changes'}
                        </button>
                        {message && (
                            <span className="text-emerald-500 text-sm font-medium animate-fade-in">
                                {message.text}
                            </span>
                        )}
                    </div>
                </form>
            </motion.div>

            <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="bg-card/40 backdrop-blur-md border border-white/10 rounded-2xl p-8"
            >
                <div className="flex items-center justify-between mb-6">
                    <h3 className="text-xl font-semibold flex items-center gap-2">
                        <Tag size={20} className="text-primary" />
                        Manage Categories
                    </h3>
                </div>

                <div className="space-y-4">
                    <div className="flex gap-2">
                        <input
                            type="text"
                            placeholder="New Category Name"
                            value={newCategory}
                            onChange={(e) => setNewCategory(e.target.value)}
                            className="flex-1 bg-background/50 border border-border rounded-lg px-4 py-2 text-sm focus:ring-2 focus:ring-primary/20 outline-none"
                        />
                        <input
                            type="color"
                            value={newColor}
                            onChange={(e) => setNewColor(e.target.value)}
                            className="w-12 h-10 p-1 bg-background/50 border border-border rounded-lg cursor-pointer"
                        />
                        <button
                            onClick={handleAddCategory}
                            className="bg-primary text-primary-foreground px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors"
                        >
                            <Plus size={16} />
                        </button>
                    </div>

                    <div className="space-y-2">
                        {categories.map(cat => (
                            <div key={cat.id} className="flex items-center justify-between p-3 bg-white/5 rounded-lg border border-white/5 group">
                                <div className="flex items-center gap-3">
                                    <div className="w-4 h-4 rounded-full" style={{ backgroundColor: cat.color }} />
                                    <span className="font-medium">{cat.name}</span>
                                </div>
                                <button
                                    onClick={() => handleDeleteCategory(cat.id)}
                                    className="text-muted-foreground hover:text-destructive p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                                >
                                    <Trash2 size={16} />
                                </button>
                            </div>
                        ))}
                        {categories.length === 0 && (
                            <p className="text-muted-foreground text-sm py-2">No categories found.</p>
                        )}
                    </div>
                </div>
            </motion.div>

            <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="bg-destructive/5 border border-destructive/20 rounded-2xl p-8"
            >
                <h3 className="text-xl font-semibold text-destructive mb-2 flex items-center gap-2">
                    <Trash2 size={20} />
                    Danger Zone
                </h3>
                <p className="text-muted-foreground text-sm mb-6">
                    Permanently remove all your transaction data from this browser. This action cannot be undone.
                </p>
                <button
                    onClick={handleClearData}
                    className="bg-white text-destructive border border-destructive/30 px-4 py-2 rounded-lg font-medium hover:bg-destructive hover:text-white transition-all text-sm"
                >
                    Clear All Data
                </button>
            </motion.div>
        </div>
    );
}
