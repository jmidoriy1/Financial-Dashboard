import { useState, useEffect } from 'react';
import { Home, PieChart, Wallet, Settings as SettingsIcon, Menu, Bell, ChevronLeft, ChevronRight, Search, FileText } from 'lucide-react';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import { db } from '../services/db';

// Import Pages (Components)
import Dashboard from '../pages/Dashboard';
import Analytics from '../pages/Analytics';
import Transactions from '../pages/Transactions';
import Settings from '../pages/Settings';

export default function DashboardLayout() {
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const [activeTab, setActiveTab] = useState('Dashboard');
    const [user, setUser] = useState({ name: '', email: '' });
    const [searchQuery, setSearchQuery] = useState('');
    const [showSearchDropdown, setShowSearchDropdown] = useState(false);

    const refreshUser = async () => {
        const u = await db.getUser();
        setUser(u);
    };

    useEffect(() => {
        refreshUser();
    }, []);

    const navItems = [
        { icon: Home, label: 'Dashboard' },
        { icon: PieChart, label: 'Analytics' },
        { icon: Wallet, label: 'Transactions' },
        { icon: SettingsIcon, label: 'Settings' },
    ];

    const handleSearch = (e) => {
        const query = e.target.value;
        setSearchQuery(query);
        setShowSearchDropdown(query.length > 0);
    };

    const handleSearchSubmit = (e) => {
        if (e.key === 'Enter') {
            setActiveTab('Transactions');
            setShowSearchDropdown(false);
        }
    };

    const navigateTo = (tab) => {
        setActiveTab(tab);
        setSearchQuery('');
        setShowSearchDropdown(false);
    };

    const renderContent = () => {
        switch (activeTab) {
            case 'Dashboard':
                return <Dashboard setActiveTab={setActiveTab} onManageCategories={() => navigateTo('Settings')} />;
            case 'Analytics':
                return <Analytics />;
            case 'Transactions':
                return <Transactions initialSearch={searchQuery} onManageCategories={() => navigateTo('Settings')} />;
            case 'Settings':
                return <Settings onUpdateUser={refreshUser} />;
            default:
                return <Dashboard setActiveTab={setActiveTab} />;
        }
    };

    return (
        <div className="min-h-screen bg-background text-foreground flex overflow-hidden">
            {/* Sidebar */}
            <motion.aside
                initial={false}
                animate={{
                    width: isSidebarOpen ? 280 : 80,
                }}
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
                className="hidden md:flex flex-col border-r border-border/40 bg-card/30 backdrop-blur-xl z-20 relative"
            >
                {/* Logo Section */}
                <div className="h-20 flex items-center justify-center border-b border-border/40 relative">
                    <AnimatePresence mode="wait">
                        {isSidebarOpen ? (
                            <motion.span
                                key="full-logo"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="font-bold text-2xl bg-gradient-to-tr from-blue-400 via-indigo-500 to-purple-500 bg-clip-text text-transparent"
                            >
                                Pera
                            </motion.span>
                        ) : (
                            <motion.span
                                key="mini-logo"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="font-bold text-2xl text-blue-500"
                            >
                                FD
                            </motion.span>
                        )}
                    </AnimatePresence>
                </div>

                {/* Toggle Button */}
                <button
                    onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                    className="absolute -right-3 top-9 z-50 bg-background border border-border rounded-full p-1 shadow-md hover:bg-accent transition-colors"
                >
                    {isSidebarOpen ? <ChevronLeft size={14} /> : <ChevronRight size={14} />}
                </button>

                {/* Nav Items */}
                <nav className="flex-1 p-4 space-y-2 mt-4">
                    {navItems.map((item) => (
                        <button
                            key={item.label}
                            onClick={() => setActiveTab(item.label)}
                            className={cn(
                                "flex items-center p-3.5 rounded-xl w-full transition-all duration-300 group relative overflow-hidden",
                                activeTab === item.label
                                    ? "bg-primary/10 text-primary font-medium"
                                    : "text-muted-foreground hover:bg-accent hover:text-foreground",
                                !isSidebarOpen && "justify-center px-0"
                            )}
                        >
                            <item.icon
                                size={22}
                                strokeWidth={activeTab === item.label ? 2 : 1.5}
                                className={cn("z-10 transition-transform duration-300", activeTab === item.label && "scale-110")}
                            />

                            {isSidebarOpen && (
                                <motion.span
                                    initial={{ opacity: 0, x: -10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    className="ml-3 z-10"
                                >
                                    {item.label}
                                </motion.span>
                            )}

                            {/* Active Indicator Glow */}
                            {activeTab === item.label && (
                                <motion.div
                                    layoutId="activeTab"
                                    className="absolute inset-0 bg-primary/5 rounded-xl"
                                    initial={false}
                                    transition={{ type: "spring", stiffness: 500, damping: 30 }}
                                />
                            )}
                        </button>
                    ))}
                </nav>

                {/* User Profile (Mini) */}
                <div className="p-4 border-t border-border/40">
                    <div className={cn("flex items-center gap-3", !isSidebarOpen && "justify-center")}>
                        <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-emerald-400 to-cyan-500 border-2 border-background shadow-lg" />
                        {isSidebarOpen && (
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                className="flex flex-col overflow-hidden"
                            >
                                <span className="text-sm font-semibold truncate">{user.name || 'User'}</span>
                                <span className="text-xs text-muted-foreground truncate">{user.email || 'user@example.com'}</span>
                            </motion.div>
                        )}
                    </div>
                </div>
            </motion.aside>

            {/* Main Content */}
            <main className="flex-1 flex flex-col relative overflow-hidden bg-dot-pattern">
                {/* Header */}
                <header className="h-20 border-b border-border/40 bg-background/80 backdrop-blur-md flex items-center justify-between px-8 sticky top-0 z-10 transition-all">
                    <div className="flex items-center gap-4 flex-1">
                        <div className="relative w-full max-w-md hidden md:block group">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors" size={18} />
                            <input
                                type="text"
                                placeholder="Search transactions (Enter to view)"
                                value={searchQuery}
                                onChange={handleSearch}
                                onKeyDown={handleSearchSubmit}
                                className="w-full bg-accent/50 border-none rounded-full py-2.5 pl-10 pr-4 text-sm focus:ring-2 focus:ring-primary/20 transition-all placeholder:text-muted-foreground/70"
                            />

                            {/* Search Dropdown / Command Palette */}
                            <AnimatePresence>
                                {showSearchDropdown && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: 10 }}
                                        className="absolute top-full mt-2 left-0 w-full bg-card border border-border rounded-xl shadow-xl overflow-hidden z-50"
                                    >
                                        <div className="p-2">
                                            <div className="text-xs font-semibold text-muted-foreground px-3 py-2">Navigate to</div>
                                            {navItems.filter(item => item.label.toLowerCase().includes(searchQuery.toLowerCase())).map((item) => (
                                                <button
                                                    key={item.label}
                                                    onClick={() => navigateTo(item.label)}
                                                    className="w-full flex items-center gap-3 px-3 py-2 text-sm rounded-lg hover:bg-accent text-left transition-colors"
                                                >
                                                    <item.icon size={16} />
                                                    {item.label}
                                                </button>
                                            ))}
                                            <div className="text-xs font-semibold text-muted-foreground px-3 py-2 mt-2 border-t border-border/50">Actions</div>
                                            <button
                                                onClick={() => navigateTo('Transactions')}
                                                className="w-full flex items-center gap-3 px-3 py-2 text-sm rounded-lg hover:bg-accent text-left transition-colors"
                                            >
                                                <Search size={16} />
                                                Search for "{searchQuery}" in Transactions
                                            </button>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                        <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-2 hover:bg-accent rounded-full transition-colors md:hidden">
                            <Menu size={20} />
                        </button>
                    </div>

                    <div className="flex items-center gap-4">
                        <button className="p-2.5 relative hover:bg-accent rounded-full transition-colors">
                            <Bell size={20} strokeWidth={1.5} />
                            <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-red-500 rounded-full animate-pulse ring-2 ring-background"></span>
                        </button>
                    </div>
                </header>

                <div className="flex-1 overflow-auto p-6 md:p-8 w-full max-w-[1600px] mx-auto scroll-smooth">
                    <motion.div
                        key={activeTab}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.3 }}
                    >
                        {renderContent()}
                    </motion.div>
                </div>
            </main>
        </div>
    );
}
