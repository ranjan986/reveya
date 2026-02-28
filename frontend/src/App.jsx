import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Dashboard from './pages/Dashboard';
import AutoCategoryGenerator from './pages/AutoCategoryGenerator';
import B2BProposalGenerator from './pages/B2BProposalGenerator';
import ImpactReporting from './pages/ImpactReporting';
import WhatsAppBot from './pages/WhatsAppBot';
import History from './pages/History';
import Login from './pages/Login';
import Register from './pages/Register';
import { useAuth } from './context/AuthContext';

const App = () => {
    const { user, loading } = useAuth();
    const [authMode, setAuthMode] = useState('login');
    const [activePage, setActivePage] = useState('dashboard');
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    const handlePageChange = (page) => {
        console.log('Switching to page:', page);
        setActivePage(page);
        setIsSidebarOpen(false); // Close sidebar on mobile after navigation
    };

    const renderPage = () => {
        console.log('Rendering page:', activePage);
        switch (activePage) {
            case 'dashboard': return <Dashboard setActivePage={handlePageChange} />;
            case 'auto-category': return <AutoCategoryGenerator />;
            case 'b2b-proposal': return <B2BProposalGenerator />;
            case 'impact-report': return <ImpactReporting />;
            case 'whatsapp': return <WhatsAppBot />;
            case 'history': return <History />;
            default: return <Dashboard />;
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-[#f8fafc] flex items-center justify-center">
                <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
            </div>
        );
    }

    if (!user) {
        return authMode === 'login'
            ? <Login onSwitchToRegister={() => setAuthMode('register')} />
            : <Register onSwitchToLogin={() => setAuthMode('login')} />;
    }

    return (
        <div className="flex min-h-screen bg-[#f8fafc]">
            {/* Sidebar Overlay for Mobile */}
            {isSidebarOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-40 lg:hidden"
                    onClick={() => setIsSidebarOpen(false)}
                />
            )}

            <div className={`fixed inset-y-0 left-0 z-50 transform lg:relative lg:transform-none transition-transform duration-300 ease-in-out ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
                <Sidebar activePage={activePage} setActivePage={handlePageChange} />
            </div>

            <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
                <Header activePage={activePage} toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)} />
                <main className="flex-1 overflow-y-auto p-4 md:p-8">
                    {renderPage()}
                </main>
            </div>
        </div>
    );
};

export default App;
