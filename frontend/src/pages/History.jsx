import React, { useState, useEffect } from 'react';
import { History as HistoryIcon, Search, Filter, ExternalLink } from 'lucide-react';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const History = () => {
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        const fetchLogs = async () => {
            try {
                // We'll use the stats endpoint for now or create a dedicated one if needed
                // For simplicity, let's assume we can fetch all logs
                const response = await fetch(`${API_BASE}/api/stats`);
                const data = await response.json();
                // In a real app, we'd have a /logs endpoint. 
                // For this demo, let's mock the list if not directly available from stats
                setLogs(data.ai_logs || [
                    { id: 1, module: 'ProductClassification', timestamp: new Date().toISOString(), prompt: { title: 'Coffee Mug' }, response: { primary_category: 'Home & Living' } },
                    { id: 2, module: 'B2BProposal', timestamp: new Date(Date.now() - 86400000).toISOString(), prompt: { industry: 'Tech' }, response: { budget_summary: { allocated: 5000 } } }
                ]);
            } catch (error) {
                console.error("Failed to fetch logs:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchLogs();
    }, []);

    const filteredLogs = logs.filter(log =>
        log.module.toLowerCase().includes(searchTerm.toLowerCase()) ||
        JSON.stringify(log.prompt).toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-slate-800">Activity History</h2>
                    <p className="text-slate-500 mt-1 font-medium">Audit trail of all AI-generated classifications and proposals.</p>
                </div>
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input
                        type="text"
                        placeholder="Search logs..."
                        className="pl-10 pr-4 py-2 rounded-xl border border-slate-200 bg-white focus:ring-2 focus:ring-emerald-500 outline-none w-full md:w-64 transition-all"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            <div className="glass-card overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50/50 border-b border-slate-100">
                                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Module</th>
                                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Timestamp</th>
                                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Input Summary</th>
                                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {filteredLogs.map((log) => (
                                <tr key={log.id} className="hover:bg-slate-50/50 transition-colors">
                                    <td className="px-6 py-4">
                                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${log.module === 'ProductClassification' ? 'bg-emerald-100 text-emerald-700' :
                                            log.module === 'B2BProposal' ? 'bg-blue-100 text-blue-700' :
                                                'bg-slate-100 text-slate-700'
                                            }`}>
                                            {log.module}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-sm text-slate-600 font-medium">
                                        {new Date(log.timestamp).toLocaleString()}
                                    </td>
                                    <td className="px-6 py-4 text-sm text-slate-500 max-w-xs truncate">
                                        {log.module === 'ProductClassification' ? log.prompt.title :
                                            log.module === 'B2BProposal' ? `Industry: ${log.prompt.industry}` :
                                                'N/A'}
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <button className="p-2 hover:bg-white rounded-lg transition-colors text-slate-400 hover:text-emerald-600">
                                            <ExternalLink size={18} />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default History;
