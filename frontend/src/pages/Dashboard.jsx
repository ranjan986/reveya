import React from 'react';
import {
    TrendingUp,
    Package,
    Trash2,
    Wind,
    ArrowUpRight,
    ArrowDownRight,
    Play,
    Link
} from 'lucide-react';
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell
} from 'recharts';

const COLORS = ['#22c55e', '#14b8a6', '#0ea5e9', '#f59e0b'];

const StatCard = ({ title, value, unit, icon: Icon, trend, trendValue, color }) => (
    <div className="glass-card p-6 flex flex-col gap-4">
        <div className="flex items-center justify-between">
            <div className={`p-3 rounded-xl ${color} bg-opacity-10 text-opacity-100`}>
                <Icon size={24} className={color.replace('bg-', 'text-')} />
            </div>
            <div className={`flex items-center gap-1 text-sm font-bold ${trend === 'up' ? 'text-emerald-600' : 'text-rose-600'}`}>
                {trend === 'up' ? <ArrowUpRight size={16} /> : <ArrowDownRight size={16} />}
                {trendValue}%
            </div>
        </div>
        <div>
            <p className="text-sm font-medium text-slate-500">{title}</p>
            <div className="flex items-baseline gap-1 mt-1">
                <h3 className="text-2xl font-bold text-slate-800">{value}</h3>
                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">{unit}</span>
            </div>
        </div>
    </div>
);

// Convert any YouTube URL to embed URL
const getYouTubeEmbedUrl = (url) => {
    if (!url) return null;
    try {
        if (url.includes('youtube.com/embed/')) return url;
        const shortMatch = url.match(/youtu\.be\/([a-zA-Z0-9_-]{11})/);
        if (shortMatch) return `https://www.youtube.com/embed/${shortMatch[1]}`;
        const watchMatch = url.match(/[?&]v=([a-zA-Z0-9_-]{11})/);
        if (watchMatch) return `https://www.youtube.com/embed/${watchMatch[1]}`;
    } catch (_) { }
    return null;
};

const Dashboard = ({ setActivePage }) => {
    const [stats, setStats] = React.useState(null);
    const [chartData, setChartData] = React.useState([]);
    const [pieData, setPieData] = React.useState([]);
    const [loading, setLoading] = React.useState(true);
    const [videoInput, setVideoInput] = React.useState('');
    const [embedUrl, setEmbedUrl] = React.useState(null);
    const [videoError, setVideoError] = React.useState('');

    React.useEffect(() => {
        const fetchStats = async () => {
            try {
                const response = await fetch('http://localhost:5000/api/stats');
                const data = await response.json();
                setStats(data.stats);
                setChartData(data.chartData);
                setPieData(data.pieData);
            } catch (error) {
                console.error("Failed to fetch stats:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchStats();
    }, []);

    const handleLoadVideo = () => {
        setVideoError('');
        const url = getYouTubeEmbedUrl(videoInput.trim());
        if (url) {
            setEmbedUrl(url);
        } else {
            setVideoError('Invalid YouTube URL. Please enter a valid link like https://youtu.be/xxxx or https://youtube.com/watch?v=xxxx');
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-emerald-500"></div>
            </div>
        );
    }

    return (
        <div className="space-y-8 animate-in fade-in duration-700">
            {/* Welcome Section */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-slate-800">Environmental Impact Dashboard</h2>
                    <p className="text-slate-500 mt-1 font-medium">Real-time AI insights for sustainable commerce operations.</p>
                </div>
                <button
                    className="btn-primary"
                    onClick={() => setActivePage && setActivePage('impact-report')}
                >
                    <TrendingUp size={18} />
                    View Detailed Reports
                </button>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard title="Total AI Requests" value={stats?.totalRequests || 0} unit="Req" icon={TrendingUp} trend="up" trendValue="12.5" color="bg-emerald-500" />
                <StatCard title="Active Modules" value={stats?.activeModules || 4} unit="Active" icon={Package} trend="up" trendValue="0" color="bg-blue-500" />
                <StatCard title="Plastic Saved" value={stats?.plasticSaved || 0} unit="kg" icon={Trash2} trend="up" trendValue="8.2" color="bg-teal-500" />
                <StatCard title="Carbon Avoided" value={stats?.carbonAvoided || 0} unit="kg CO2" icon={Wind} trend="up" trendValue="15.8" color="bg-emerald-600" />
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 glass-card p-8">
                    <div className="flex items-center justify-between mb-8">
                        <h3 className="text-lg font-bold">AI Usage Trend</h3>
                        <div className="flex items-center gap-4">
                            <div className="flex items-center gap-2">
                                <div className="w-3 h-3 rounded-full bg-[#22c55e]" />
                                <span className="text-xs font-bold text-slate-500">Requests</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="w-3 h-3 rounded-full bg-slate-200" />
                                <span className="text-xs font-bold text-slate-500">Impact</span>
                            </div>
                        </div>
                    </div>
                    <div className="h-[300px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={chartData}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fontWeight: 600, fill: '#64748b' }} dy={10} />
                                <YAxis hide />
                                <Tooltip contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', padding: '12px' }} />
                                <Line type="monotone" dataKey="requests" stroke="#22c55e" strokeWidth={4} dot={{ r: 6, fill: '#22c55e', strokeWidth: 4, stroke: '#fff' }} activeDot={{ r: 8, strokeWidth: 0 }} />
                                <Line type="monotone" dataKey="impact" stroke="#e2e8f0" strokeWidth={4} dot={false} />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="glass-card p-8 flex flex-col items-center">
                    <h3 className="text-lg font-bold w-full mb-8 text-left">Module Distribution</h3>
                    <div className="h-[250px] w-full flex items-center justify-center relative">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie data={pieData} cx="50%" cy="50%" innerRadius={65} outerRadius={85} paddingAngle={8} dataKey="value">
                                    {pieData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip />
                            </PieChart>
                        </ResponsiveContainer>
                        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Total</p>
                            <p className="text-2xl font-bold text-slate-800">{stats?.totalRequests || 0}</p>
                        </div>
                    </div>
                    <div className="w-full mt-6 space-y-3">
                        {pieData.map((entry, index) => (
                            <div key={entry.name} className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[index] }} />
                                    <span className="text-sm font-semibold text-slate-600">{entry.name}</span>
                                </div>
                                <span className="text-sm font-bold text-slate-800">{entry.value}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* ── Demo Video Section ── */}
            <div className="glass-card p-8">
                <div className="flex items-center gap-3 mb-6">
                    <div className="p-3 rounded-xl bg-emerald-50">
                        <Play size={22} className="text-emerald-600" />
                    </div>
                    <div>
                        <h3 className="text-lg font-bold text-slate-800">Platform Demo Video</h3>
                        <p className="text-sm text-slate-500 font-medium">Watch the 3–5 minute walkthrough of Rayeva AI features</p>
                    </div>
                </div>

                {/* URL Input Row */}
                <div className="flex gap-3 mb-4">
                    <div className="relative flex-1">
                        <Link size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                            id="demo-video-url-input"
                            type="text"
                            value={videoInput}
                            onChange={(e) => { setVideoInput(e.target.value); setVideoError(''); }}
                            onKeyDown={(e) => e.key === 'Enter' && handleLoadVideo()}
                            placeholder="Paste YouTube URL (e.g. https://youtu.be/xxxx or ?v=xxxx)"
                            className="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400 transition-all"
                        />
                    </div>
                    <button
                        id="demo-video-load-btn"
                        onClick={handleLoadVideo}
                        className="btn-primary whitespace-nowrap"
                    >
                        <Play size={16} />
                        Load Video
                    </button>
                </div>

                {/* Error message */}
                {videoError && (
                    <p className="text-sm text-rose-500 font-medium mb-4">{videoError}</p>
                )}

                {/* Video Player */}
                <div className="w-full rounded-2xl overflow-hidden bg-slate-900 aspect-video flex items-center justify-center shadow-xl">
                    {embedUrl ? (
                        <iframe
                            src={embedUrl}
                            title="Rayeva Platform Demo"
                            className="w-full h-full"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                        />
                    ) : (
                        <div className="flex flex-col items-center gap-4 text-slate-500 select-none">
                            <div className="w-20 h-20 rounded-full bg-slate-800 flex items-center justify-center shadow-inner">
                                <Play size={36} className="text-emerald-400 ml-1" />
                            </div>
                            <p className="text-sm font-medium">
                                Enter a YouTube URL above and click{' '}
                                <span className="text-emerald-400 font-bold">Load Video</span>
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
