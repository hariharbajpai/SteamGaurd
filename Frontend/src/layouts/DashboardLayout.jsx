import React from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LayoutDashboard, Upload, LogOut, Search, Bell, User } from 'lucide-react';
import { Button } from '../components/ui';

const SidebarItem = ({ icon: Icon, label, to, active }) => (
    <Link
        to={to}
        className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 ${active
            ? 'bg-white text-black font-semibold shadow-[0_0_15px_rgba(255,255,255,0.3)]'
            : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}
    >
        <Icon className="h-5 w-5" />
        <span>{label}</span>
    </Link>
);

const DashboardLayout = () => {
    const { user, logout } = useAuth();
    const location = useLocation();

    return (
        <div className="flex h-screen bg-[var(--color-dark-bg)] text-white overflow-hidden">
            {/* Sidebar */}
            <aside className="w-64 border-r border-[var(--color-glass-border)] bg-[var(--color-dark-surface)] hidden md:flex flex-col p-6">
                <div className="flex items-center gap-3 mb-10 px-2">
                    <div className="h-10 w-10 flex items-center justify-center rounded-lg bg-white text-black">
                        <span className="font-bold text-black text-xl">S</span>
                    </div>
                    <span className="text-xl font-bold neon-text">StreamGuard</span>
                </div>

                <nav className="flex-1 space-y-2">
                    <SidebarItem
                        icon={LayoutDashboard}
                        label="Dashboard"
                        to="/dashboard"
                        active={location.pathname === '/dashboard'}
                    />
                    {/* Add more items here */}
                </nav>

                <div className="pt-6 border-t border-[var(--color-glass-border)]">
                    <div className="flex items-center gap-3 mb-4 px-2">
                        <div className="h-10 w-10 rounded-full bg-gray-800 flex items-center justify-center text-sm font-bold border border-gray-700">
                            {user?.name?.charAt(0) || 'U'}
                        </div>
                        <div className="overflow-hidden">
                            <p className="text-sm font-semibold truncate">{user?.name || 'User'}</p>
                            <p className="text-xs text-gray-500 truncate">{user?.email}</p>
                        </div>
                    </div>
                    <Button variant="ghost" className="w-full justify-start text-red-400 hover:text-red-300 hover:bg-red-500/10" onClick={logout}>
                        <LogOut className="h-4 w-4" />
                        Logout
                    </Button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
                {/* Topbar */}
                <header className="h-16 border-b border-[var(--color-glass-border)] bg-[var(--color-dark-surface)]/50 backdrop-blur-md flex items-center justify-between px-6 z-20">
                    <div className="flex items-center gap-4 flex-1">
                        <div className="relative w-full max-w-md hidden md:block">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search videos..."
                                className="w-full bg-[var(--color-dark-bg)] border border-[var(--color-glass-border)] rounded-lg pl-10 pr-4 py-2 text-sm focus:outline-none focus:border-[var(--color-neon-blue)] transition-colors"
                            />
                        </div>
                    </div>

                    <div className="flex items-center gap-4">
                        <Button className="md:hidden">
                            <Upload className="h-4 w-4" />
                        </Button>
                        <button className="relative p-2 text-gray-400 hover:text-white transition-colors">
                            <Bell className="h-5 w-5" />
                            <span className="absolute top-1 right-1 h-2 w-2 bg-[var(--color-neon-purple)] rounded-full animate-pulse" />
                        </button>
                    </div>
                </header>

                {/* Scrollable Content Area */}
                <div className="flex-1 overflow-y-auto p-6 md:p-8 scroll-smooth">
                    <Outlet />
                </div>
            </main>
        </div>
    );
};

export default DashboardLayout;
