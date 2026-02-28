import React from 'react';
import {
    LayoutDashboard,
    Tag,
    FileText,
    BarChart3,
    MessageSquare,
    Settings,
    History,
    Leaf
} from 'lucide-react';

const Sidebar = ({ activePage, setActivePage }) => {
    const menuItems = [
        { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { id: 'auto-category', label: 'Auto Category AI', icon: Tag },
        { id: 'b2b-proposal', label: 'B2B Proposal AI', icon: FileText },
        { id: 'impact-report', label: 'Impact Reporting AI', icon: BarChart3 },
        { id: 'whatsapp', label: 'WhatsApp AI Bot', icon: MessageSquare },
    ];

    const secondaryItems = [
        { id: 'history', label: 'Activity History', icon: History },
        { id: 'settings', label: 'Settings', icon: Settings },
    ];

    return (
        <div className="w-64 border-r border-slate-200 bg-white flex flex-col h-screen sticky top-0">
            <div className="p-6 flex items-center gap-2">
                <div className="w-8 h-8 bg-[#22c55e] rounded-lg flex items-center justify-center text-white">
                    <Leaf size={20} />
                </div>
                <span className="text-xl font-bold font-['Poppins'] text-slate-800 tracking-tight">
                    Rayeva AI
                </span>
            </div>

            <div className="flex-1 px-4 py-4 space-y-1">
                {menuItems.map((item) => (
                    <button
                        key={item.id}
                        onClick={() => setActivePage(item.id)}
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${activePage === item.id
                            ? 'bg-[#22c55e]/10 text-[#22c55e]'
                            : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                            }`}
                    >
                        <item.icon size={20} strokeWidth={activePage === item.id ? 2.5 : 2} />
                        <span className="font-medium text-sm">{item.label}</span>
                    </button>
                ))}
            </div>

            <div className="px-4 py-4 border-t border-slate-100 space-y-1">
                {secondaryItems.map((item) => (
                    <button
                        key={item.id}
                        onClick={() => setActivePage(item.id)}
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${activePage === item.id
                            ? 'bg-[#22c55e]/10 text-[#22c55e]'
                            : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                            }`}
                    >
                        <item.icon size={20} />
                        <span className="font-medium text-sm">{item.label}</span>
                    </button>
                ))}
            </div>

            <div className="p-4 mx-4 mb-6 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 text-white overflow-hidden relative group">
                <div className="relative z-10">
                    <p className="text-xs text-slate-400 font-medium mb-1">Impact Goal</p>
                    <p className="text-sm font-bold mb-3">8.2k / 10k kg CO2</p>
                    <div className="w-full bg-slate-700 h-1.5 rounded-full overflow-hidden">
                        <div className="bg-[#22c55e] h-full w-[82%]" />
                    </div>
                </div>
                <div className="absolute -right-4 -bottom-4 opacity-10 group-hover:scale-110 transition-transform">
                    <Leaf size={80} />
                </div>
            </div>
        </div>
    );
};

export default Sidebar;
