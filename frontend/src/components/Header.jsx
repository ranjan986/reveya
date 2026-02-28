import React from 'react';
import { Search, Bell, User, CheckCircle2, Menu, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Header = ({ activePage, toggleSidebar }) => {
    const { user, logout } = useAuth();
    const getPageTitle = () => {
        switch (activePage) {
            case 'dashboard': return 'Dashboard Overview';
            case 'auto-category': return 'AI Auto Category & Tag Generator';
            case 'b2b-proposal': return 'AI B2B Proposal Generator';
            case 'impact-report': return 'AI Impact Reporting Generator';
            case 'whatsapp': return 'AI WhatsApp Support Bot';
            default: return 'Overview';
        }
    };

    return (
        <header className="h-20 border-b border-slate-200 bg-white/80 backdrop-blur-md sticky top-0 z-30 px-4 md:px-8 flex items-center justify-between">
            <div className="flex items-center gap-4">
                <button
                    onClick={toggleSidebar}
                    className="p-2 lg:hidden text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                    <Menu size={20} />
                </button>
                <div>
                    <h1 className="text-lg md:text-xl font-bold text-slate-800 line-clamp-1">{getPageTitle()}</h1>
                    <p className="text-[10px] md:text-xs text-slate-500 font-medium mt-0.5">Welcome back, {user?.name || 'Admin'}</p>
                </div>
            </div>

            <div className="flex items-center gap-6">
                <div className="relative hidden lg:block">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input
                        type="text"
                        placeholder="Search AI modules..."
                        className="pl-10 pr-4 py-2 bg-slate-100 border-none rounded-xl text-sm focus:ring-2 focus:ring-[#22c55e]/20 transition-all w-64"
                    />
                </div>

                <div className="flex items-center gap-4 border-l border-slate-200 pl-6">
                    <div className="flex items-center gap-2 group cursor-pointer">
                        <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                        <span className="text-xs font-semibold text-emerald-600">API Status: Connected</span>
                    </div>

                    <button className="p-2 text-slate-500 hover:bg-slate-100 rounded-xl relative transition-all">
                        <Bell size={20} />
                        <span className="absolute top-2 right-2 w-2 h-2 bg-rose-500 rounded-full border-2 border-white" />
                    </button>

                    <div className="flex items-center gap-3 pl-2 border-l border-slate-100">
                        <div className="text-right hidden sm:block">
                            <p className="text-sm font-bold text-slate-800">{user?.name || 'Rayeva Admin'}</p>
                            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">{user?.role === 'admin' ? 'Platform Admin' : 'Eco Enterprise'}</p>
                        </div>
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#22c55e] to-teal-400 p-[2px]">
                                <div className="w-full h-full bg-white rounded-lg flex items-center justify-center overflow-hidden">
                                    <img
                                        src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.name || 'Felix'}`}
                                        alt="avatar"
                                        className="w-full h-full object-cover"
                                    />
                                </div>
                            </div>
                            <button
                                onClick={logout}
                                className="p-2 text-rose-500 hover:bg-rose-50 rounded-xl transition-all shadow-sm"
                                title="Logout"
                            >
                                <LogOut size={20} />
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </header>
    );
};

export default Header;
