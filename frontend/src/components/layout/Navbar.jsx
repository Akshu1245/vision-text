import React, { useState } from 'react';
import useAuth from '../../hooks/useAuth';
import { Bell, Search, Settings, ChevronDown, User, Shield, AlertTriangle } from 'lucide-react';
import Breadcrumb from './Breadcrumb';

const Navbar = () => {
    const { user } = useAuth();
    const [showProfileDropdown, setShowProfileDropdown] = useState(false);
    const [showNotifications, setShowNotifications] = useState(false);

    // Mock notifications matching detection reports
    const [notifications, setNotifications] = useState([
        { id: 1, text: 'New Crack anomaly detected in Metal Sheets dataset', type: 'error', read: false },
        { id: 2, text: 'Solder Bridge anomaly detected in PCB Soldering', type: 'error', read: false },
        { id: 3, text: 'ML Host server status verified: Connected', type: 'info', read: true }
    ]);

    const unreadCount = notifications.filter(n => !n.read).length;

    const markAllRead = () => {
        setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    };

    return (
        <header className="h-16 bg-white dark:bg-[#0d1b38] border-b border-slate-200 dark:border-slate-800 flex items-center justify-between px-6 z-20 shadow-sm transition-colors duration-300">
            {/* Left side: Breadcrumb navigation */}
            <div className="flex items-center">
                <Breadcrumb />
            </div>

            {/* Right side: Tools, Notifications, User Profile */}
            <div className="flex items-center gap-4">
                {/* Search Bar */}
                <div className="relative hidden md:block w-64">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
                        <Search size={18} />
                    </span>
                    <input
                        type="text"
                        placeholder="Search anomalies, reports..."
                        className="w-full pl-10 pr-4 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#08152e] text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-all duration-200"
                    />
                </div>

                {/* Notifications Icon & Popover */}
                <div className="relative">
                    <button
                        onClick={() => {
                            setShowNotifications(!showNotifications);
                            setShowProfileDropdown(false);
                        }}
                        className="p-2 rounded-xl text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/80 transition-colors relative"
                    >
                        <Bell size={20} />
                        {unreadCount > 0 && (
                            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-500 rounded-full ring-2 ring-white dark:ring-[#0d1b38]" />
                        )}
                    </button>

                    {/* Notifications Dropdown Panel */}
                    {showNotifications && (
                        <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-[#0d1b38] border border-slate-200 dark:border-slate-800 rounded-2xl shadow-soft-lg z-50 overflow-hidden font-sans">
                            <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-900/10">
                                <span className="font-semibold text-sm text-slate-800 dark:text-slate-100">Notifications</span>
                                {unreadCount > 0 && (
                                    <button
                                        onClick={markAllRead}
                                        className="text-xs text-primary-600 dark:text-primary-400 hover:underline font-medium"
                                    >
                                        Mark all read
                                    </button>
                                )}
                            </div>
                            <div className="max-h-60 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
                                {notifications.length === 0 ? (
                                    <div className="p-4 text-center text-slate-400 text-xs">No notifications.</div>
                                ) : (
                                    notifications.map((n) => (
                                        <div
                                            key={n.id}
                                            className={`p-3.5 flex gap-3 text-xs leading-5 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors ${!n.read ? 'bg-primary-50/20 dark:bg-primary-950/10' : ''
                                                }`}
                                        >
                                            <span className={`p-1.5 rounded-lg shrink-0 h-7 w-7 flex items-center justify-center ${n.type === 'error'
                                                    ? 'bg-rose-50 dark:bg-rose-950/20 text-rose-500'
                                                    : 'bg-blue-50 dark:bg-blue-950/20 text-primary-500'
                                                }`}>
                                                {n.type === 'error' ? <AlertTriangle size={15} /> : <Settings size={15} />}
                                            </span>
                                            <div className="flex-1">
                                                <p className={`text-slate-700 dark:text-slate-300 ${!n.read ? 'font-medium' : ''}`}>
                                                    {n.text}
                                                </p>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    )}
                </div>

                {/* Vertical divider */}
                <span className="w-px h-6 bg-slate-200 dark:bg-slate-800 block" />

                {/* User Info Profile Dropdown */}
                <div className="relative">
                    <button
                        onClick={() => {
                            setShowProfileDropdown(!showProfileDropdown);
                            setShowNotifications(false);
                        }}
                        className="flex items-center gap-2.5 p-1.5 pr-2.5 rounded-xl hover:bg-slate-150/40 dark:hover:bg-slate-800/50 transition-colors"
                    >
                        <div className="w-8 h-8 rounded-full bg-primary-600 text-white font-bold flex items-center justify-center uppercase shadow-sm">
                            {user?.name ? user.name[0] : 'U'}
                        </div>
                        <div className="hidden sm:block text-left text-xs">
                            <span className="font-semibold text-slate-800 dark:text-slate-200 block truncate w-24">
                                {user?.name || 'Visitor User'}
                            </span>
                            <span className="text-slate-400 dark:text-slate-400 capitalize text-[10px] tracking-wide block leading-none mt-0.5">
                                {user?.role || 'Guest'}
                            </span>
                        </div>
                        <ChevronDown size={14} className="text-slate-400" />
                    </button>

                    {/* Profile Dropdown panel */}
                    {showProfileDropdown && (
                        <div className="absolute right-0 mt-2 w-52 bg-white dark:bg-[#0d1b38] border border-slate-200 dark:border-slate-800 rounded-2xl shadow-soft-lg z-50 overflow-hidden py-1">
                            <div className="px-4 py-2 border-b border-slate-100 dark:border-slate-800">
                                <span className="text-xs text-slate-400 block">Logged in as</span>
                                <span className="text-xs font-semibold text-slate-700 dark:text-slate-200 truncate block">
                                    {user?.email || 'guest@visiontext.ai'}
                                </span>
                            </div>
                            <div className="p-1">
                                <button
                                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-slate-700 dark:text-slate-350 hover:bg-slate-100 dark:hover:bg-slate-800/80 text-xs font-medium transition-colors"
                                >
                                    <User size={16} className="text-slate-400" />
                                    My Profile
                                </button>
                                <div className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-slate-700 dark:text-slate-350 hover:bg-slate-100 dark:hover:bg-slate-800/80 text-xs font-medium transition-colors">
                                    <Shield size={16} className="text-slate-400" />
                                    Permissions
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
};

export default Navbar;
