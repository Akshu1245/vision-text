import React, { useState, useContext } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { ThemeContext } from '../../context/ThemeContext';
import useAuth from '../../hooks/useAuth';
import {
    LayoutDashboard,
    ScanEye,
    FileSpreadsheet,
    History,
    Database,
    Settings,
    UserCog,
    LogOut,
    Sun,
    Moon,
    ChevronLeft,
    ChevronRight,
    Eye
} from 'lucide-react';

const Sidebar = () => {
    const [collapsed, setCollapsed] = useState(false);
    const { theme, toggleTheme } = useContext(ThemeContext);
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const menuItems = [
        { name: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
        { name: 'Detection', icon: ScanEye, path: '/detection' },
        { name: 'Reports', icon: FileSpreadsheet, path: '/reports' },
        { name: 'History', icon: History, path: '/history' },
        { name: 'Datasets', icon: Database, path: '/datasets' },
        { name: 'Settings', icon: Settings, path: '/settings' },
    ];

    // If user is Admin, add Admin page
    if (user && user.role === 'Admin') {
        menuItems.push({ name: 'Admin', icon: UserCog, path: '/admin' });
    }

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <div
            className={`h-screen bg-[#08152E] text-slate-300 flex flex-col justify-between transition-all duration-300 relative border-r border-slate-800 z-30 ${collapsed ? 'w-20' : 'w-64'
                }`}
        >
            {/* Sidebar Header / Logo */}
            <div>
                <div className="h-16 flex items-center px-5 border-b border-slate-800">
                    <div className="flex items-center gap-3 overflow-hidden cursor-pointer" onClick={() => navigate('/dashboard')}>
                        <div className="bg-primary-600 p-2 rounded-xl text-white flex items-center justify-center shrink-0">
                            <Eye size={20} className="animate-pulse" />
                        </div>
                        {!collapsed && (
                            <span className="font-extrabold text-lg text-white tracking-wide whitespace-nowrap bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
                                Vision Text AI
                            </span>
                        )}
                    </div>
                </div>

                {/* Toggle Collapse Button */}
                <button
                    onClick={() => setCollapsed(!collapsed)}
                    className="absolute -right-3 top-14 bg-primary-600 hover:bg-primary-500 text-white rounded-full p-1 border-2 border-[#08152E] z-40 transition-colors shadow-md"
                >
                    {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
                </button>

                {/* Menu Navigation */}
                <nav className="mt-6 px-3 space-y-1">
                    {menuItems.map((item) => (
                        <NavLink
                            key={item.name}
                            to={item.path}
                            className={({ isActive }) =>
                                `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group font-medium ${isActive
                                    ? 'bg-primary-600 text-white shadow-lg shadow-primary-900/30'
                                    : 'hover:bg-slate-800/50 hover:text-slate-100'
                                }`
                            }
                        >
                            <item.icon size={20} className="shrink-0" />
                            {!collapsed && (
                                <span className="transition-opacity duration-200 whitespace-nowrap">
                                    {item.name}
                                </span>
                            )}
                        </NavLink>
                    ))}
                </nav>
            </div>

            {/* Sidebar Footer Controls */}
            <div className="p-3 border-t border-slate-800/80 space-y-2">
                {/* Theme Toggler */}
                <button
                    onClick={toggleTheme}
                    className="w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-slate-800/50 transition-colors text-slate-400 hover:text-slate-100 font-medium"
                >
                    {theme === 'dark' ? (
                        <>
                            <Sun size={20} className="text-yellow-400 shrink-0" />
                            {!collapsed && <span className="whitespace-nowrap">Light Mode</span>}
                        </>
                    ) : (
                        <>
                            <Moon size={20} className="text-slate-300 shrink-0" />
                            {!collapsed && <span className="whitespace-nowrap">Dark Mode</span>}
                        </>
                    )}
                </button>

                {/* Logout Button */}
                <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-rose-950/30 hover:text-rose-400 text-rose-500 font-medium transition-colors"
                >
                    <LogOut size={20} className="shrink-0" />
                    {!collapsed && <span className="whitespace-nowrap">Logout</span>}
                </button>
            </div>
        </div>
    );
};

export default Sidebar;
