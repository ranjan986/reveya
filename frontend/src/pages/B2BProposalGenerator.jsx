import React, { useState } from 'react';
import {
    Sparkles,
    Target,
    DollarSign,
    ShieldCheck,
    FileText,
    Copy,
    Download,
    CheckCircle,
    BarChart,
    Users,
    Leaf
} from 'lucide-react';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const B2BProposalGenerator = () => {
    const [isGenerating, setIsGenerating] = useState(false);
    const [output, setOutput] = useState(null);
    const [copied, setCopied] = useState(false);

    // Form State
    const [companyType, setCompanyType] = useState("");
    const [budget, setBudget] = useState("");
    const [sustainabilityGoal, setSustainabilityGoal] = useState("Zero Waste");
    const [employeeCount, setEmployeeCount] = useState("");

    const handleGenerate = async () => {
        if (!companyType || !budget || isNaN(parseFloat(budget))) {
            alert("Please provide a valid Company Type and numeric Budget.");
            return;
        }

        console.log('Generating B2B Proposal...');
        setIsGenerating(true);
        setOutput(null);

        try {
            const response = await fetch(`${API_BASE}/api/propose`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    companyType,
                    budget: parseFloat(budget),
                    sustainabilityGoal,
                    employeeCount: employeeCount ? parseInt(employeeCount) : undefined
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || "Server failed to generate proposal.");
            }

            setOutput(data);
        } catch (error) {
            console.error('API Error:', error);
            alert(`Failed: ${error.message}`);
        } finally {
            setIsGenerating(false);
        }
    };

    const copyToClipboard = () => {
        navigator.clipboard.writeText(JSON.stringify(output, null, 2));
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="max-w-6xl mx-auto space-y-8 animate-in slide-in-from-bottom-4 duration-700">
            <div className="flex justify-between items-end">
                <div>
                    <h2 className="text-2xl font-bold text-slate-800">AI B2B Proposal Generator</h2>
                    <p className="text-slate-500 mt-1 font-medium">Create budget-optimized sustainable procurement strategies for your clients.</p>
                </div>
                <div className="px-3 py-1.5 rounded-full bg-emerald-100 text-emerald-700 text-xs font-bold border border-emerald-200">
                    Model: Eco-Procure-v3-Strict
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
                {/* Left Section: Inputs */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="glass-card p-8 space-y-6">
                        <div className="space-y-2">
                            <label className="text-sm font-bold text-slate-700">Company Type *</label>
                            <input
                                type="text"
                                value={companyType}
                                onChange={(e) => setCompanyType(e.target.value)}
                                placeholder="e.g. Retail, Healthcare, Tech Startup"
                                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#22c55e]/20 outline-none transition-all font-medium"
                            />
                        </div>

                        <div className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-sm font-bold text-slate-700">Max Budget ($) *</label>
                                    <div className="relative">
                                        <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                                        <input
                                            type="number"
                                            value={budget}
                                            onChange={(e) => setBudget(e.target.value)}
                                            placeholder="e.g. 15000"
                                            className="w-full pl-9 pr-3 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#22c55e]/20 outline-none transition-all font-medium"
                                        />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-bold text-slate-700">Employees</label>
                                    <div className="relative">
                                        <Users className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                                        <input
                                            type="number"
                                            value={employeeCount}
                                            onChange={(e) => setEmployeeCount(e.target.value)}
                                            placeholder="e.g. 250"
                                            className="w-full pl-9 pr-3 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#22c55e]/20 outline-none transition-all font-medium"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-bold text-slate-700">Sustainability Goal</label>
                            <select
                                value={sustainabilityGoal}
                                onChange={(e) => setSustainabilityGoal(e.target.value)}
                                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#22c55e]/20 outline-none transition-all font-medium"
                            >
                                <option value="Zero Waste">Zero Waste</option>
                                <option value="Carbon Neutral">Carbon Neutral</option>
                                <option value="Plastic Free Workplace">Plastic Free Workplace</option>
                                <option value="Circular Economy">Circular Economy</option>
                            </select>
                        </div>

                        <button
                            onClick={handleGenerate}
                            disabled={isGenerating}
                            className="w-full py-4 bg-[#212121] hover:bg-black text-white rounded-2xl font-bold flex items-center justify-center gap-3 transition-all disabled:opacity-50 mt-4"
                        >
                            {isGenerating ? (
                                <>
                                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    Optimizing Budget...
                                </>
                            ) : (
                                <>
                                    <Sparkles size={20} className="text-emerald-400" />
                                    Generate Proposal JSON
                                </>
                            )}
                        </button>
                    </div>

                    <div className="p-6 rounded-2xl bg-indigo-50 border border-indigo-100 flex gap-4">
                        <div className="w-10 h-10 shrink-0 rounded-xl bg-white border border-indigo-100 flex items-center justify-center text-indigo-600">
                            <ShieldCheck size={20} />
                        </div>
                        <div>
                            <p className="text-sm font-bold text-indigo-900">Strict Math Enforcement</p>
                            <p className="text-xs font-medium text-indigo-700 mt-1 leading-relaxed">
                                Our AI backend validates that the total budget is NEVER exceeded and dynamically calculates plastic and carbon offsets.
                            </p>
                        </div>
                    </div>
                </div>

                {/* Right Section: Output */}
                <div className="lg:col-span-3 space-y-6">
                    <div className="glass-card p-8 min-h-[500px]">
                        <div className="flex items-center justify-between mb-8">
                            <div className="flex items-center gap-2">
                                <div className="p-2 rounded-lg bg-teal-50 text-teal-600">
                                    <FileText size={18} />
                                </div>
                                <h3 className="text-sm font-bold text-slate-800 uppercase tracking-widest">Strict AI JSON Output</h3>
                            </div>
                            {output && (
                                <div className="flex gap-2">
                                    <button
                                        onClick={copyToClipboard}
                                        className="p-2.5 rounded-xl bg-slate-100 text-slate-600 hover:bg-slate-200 transition-colors"
                                        title="Copy JSON"
                                    >
                                        {copied ? <CheckCircle size={18} className="text-emerald-600" /> : <Copy size={18} />}
                                    </button>
                                    <button className="p-2.5 rounded-xl bg-slate-100 text-slate-600 hover:bg-slate-200 transition-colors">
                                        <Download size={18} />
                                    </button>
                                </div>
                            )}
                        </div>

                        {!output ? (
                            <div className="h-[400px] border-2 border-dashed border-slate-200 rounded-2xl flex flex-col items-center justify-center text-center p-8 bg-slate-50/50">
                                <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mb-4 shadow-sm">
                                    <Target size={32} className="text-slate-300" />
                                </div>
                                <p className="text-slate-400 font-bold mb-1">Waiting for inputs...</p>
                                <p className="text-xs text-slate-400 max-w-[250px]">Enter company details and budget to generate a custom procurement mix.</p>
                            </div>
                        ) : (
                            <div className="space-y-8 animate-in fade-in duration-500">
                                <div className="border-b border-slate-100 pb-6">
                                    <h4 className="text-xl font-bold text-slate-800">Proposal Summary</h4>
                                    <p className="mt-4 text-sm text-slate-600 leading-relaxed font-medium bg-emerald-50 p-4 rounded-xl border border-emerald-100">
                                        <span className="block text-[10px] uppercase tracking-widest text-emerald-600 font-bold mb-1">Impact Strategy</span>
                                        {output.impactPositioningSummary}
                                    </p>
                                </div>

                                <div className="space-y-4">
                                    <h5 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                        <BarChart size={14} />
                                        Recommended Product Mix
                                    </h5>
                                    <div className="grid grid-cols-1 gap-3">
                                        {output.recommendedProducts.map((item, idx) => (
                                            <div key={idx} className="p-4 bg-slate-50 rounded-xl border border-slate-100 flex justify-between items-center">
                                                <div className="space-y-1">
                                                    <p className="text-sm font-bold text-slate-800">{item.productName}</p>
                                                    <p className="text-[10px] text-slate-500 font-medium">
                                                        {item.quantity} units × ${item.unitPrice}
                                                    </p>
                                                </div>
                                                <div className="text-right">
                                                    <span className="text-sm font-extrabold text-[#22c55e]">${item.totalCost?.toLocaleString()}</span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="p-4 bg-slate-900 rounded-2xl relative overflow-hidden group">
                                        <div className="relative z-10">
                                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1 flex justify-between">
                                                <span>Budget Used</span>
                                                <span className="text-[#22c55e]">Max: ${budget}</span>
                                            </p>
                                            <p className="text-2xl font-bold text-white">${output.budgetUsed?.toLocaleString()}</p>
                                        </div>
                                        <div
                                            className="absolute bottom-0 left-0 h-1 bg-[#22c55e] transition-all duration-1000"
                                            style={{ width: `${Math.min(100, (output.budgetUsed / parseFloat(budget)) * 100)}%` }}
                                        />
                                    </div>
                                    <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-2xl text-emerald-900">
                                        <p className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest mb-2 flex items-center gap-1">
                                            <Leaf size={12} /> Estimated Impact
                                        </p>
                                        <div className="grid grid-cols-2 gap-2">
                                            <div>
                                                <p className="text-[10px] text-emerald-500 font-bold mb-0.5">Plastic Saved</p>
                                                <p className="text-lg font-black">{output.estimatedImpact?.plasticSavedKg}kg</p>
                                            </div>
                                            <div>
                                                <p className="text-[10px] text-emerald-500 font-bold mb-0.5">CO2 Avoided</p>
                                                <p className="text-lg font-black">{output.estimatedImpact?.carbonAvoidedKg}kg</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {output.remainingBudget > 0 && (
                                    <div className="text-center p-2 rounded-lg bg-orange-50 border border-orange-100 text-orange-700 text-xs font-bold">
                                        ${output.remainingBudget.toLocaleString()} remaining budget available for future purchases.
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default B2BProposalGenerator;
