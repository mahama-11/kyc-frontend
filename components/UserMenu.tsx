import React, { useRef, useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User as UserIcon, LayoutDashboard, Shield, LogOut, Sun, Moon, ChevronDown } from 'lucide-react';
import { useAuth } from '../AuthContext';
import { useTheme } from '../App';
import { TRANSLATIONS } from '../constants';
import { Avatar } from './UI';

export const UserMenu: React.FC<{ displayOrgName?: string }> = ({ displayOrgName }) => {
    const { user, logout } = useAuth();
    const { theme, toggleTheme, lang } = useTheme();
    const t = TRANSLATIONS[lang];
    const navigate = useNavigate();
    const [isOpen, setIsOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    if (!user) return null;

    return (
        <div className="relative" ref={menuRef}>
            <button 
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center space-x-2 pl-2 focus:outline-none"
                data-testid="user-menu-button"
            >
                <Avatar 
                    name={user.name || user.email}
                    email={user.email}
                    src={user.avatar} 
                    size="md"
                    className="w-9 h-9 rounded-full border-2 border-slate-200 dark:border-slate-700" 
                />
                <ChevronDown size={14} className="text-slate-500" />
            </button>
            
            {isOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-slate-100 dark:border-slate-700 animate-fade-in overflow-hidden z-50">
                    <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-700">
                        <p className="text-sm font-medium text-slate-900 dark:text-white truncate">{user.name || user.email?.split('@')[0]}</p>
                        <p className="text-xs text-slate-500 truncate">{user.email}</p>
                        {displayOrgName && (
                            <div className="mt-2 pt-2 border-t border-slate-100 dark:border-slate-700 flex items-center justify-between">
                                <span className="text-xs text-slate-400">{t.settings?.org || 'Org'}:</span>
                                <span className="text-xs font-semibold text-primary-600 dark:text-primary-400 truncate max-w-[120px]">{displayOrgName}</span>
                            </div>
                        )}
                    </div>

                    <div className="py-2 border-b border-slate-100 dark:border-slate-700">
                        <button
                            onClick={(e) => {
                                e.preventDefault();
                                toggleTheme();
                            }}
                            className="w-full text-left px-4 py-2 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 flex items-center gap-2"
                        >
                            {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />} 
                            {theme === 'dark' ? t.settings?.light_mode || 'Light Mode' : t.settings?.dark_mode || 'Dark Mode'}
                        </button>
                    </div>

                    <Link to="/console/account/profile" onClick={() => setIsOpen(false)} className="block px-4 py-2 mt-2 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 flex items-center gap-2">
                        <UserIcon size={16} /> {t.settings?.account_settings || 'User Settings'}
                    </Link>

                    {user.organizations && user.organizations.length > 0 && (
                        <Link to="/console" onClick={() => setIsOpen(false)} className="block px-4 py-2 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 flex items-center gap-2">
                            <LayoutDashboard size={16} /> {t.common?.dashboard || 'Dashboard'}
                        </Link>
                    )}

                    {user.isPlatformAdmin && (
                        <Link to="/admin" onClick={() => setIsOpen(false)} className="block px-4 py-2 text-sm text-red-600 hover:bg-slate-50 dark:hover:bg-slate-700 flex items-center gap-2">
                            <Shield size={16} /> {t.common?.admin_portal || 'Admin Portal'}
                        </Link>
                    )}
                            <button onClick={handleLogout} className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 flex items-center gap-2">
                                <LogOut size={16} /> {t.common?.logout || 'Logout'}
                            </button>
                </div>
            )}
        </div>
    );
};