import React, { useState } from 'react';
import {
    Sparkles,
    Upload,
    Copy,
    Save,
    RotateCcw,
    CheckCircle,
    FileJson,
    Code
} from 'lucide-react';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const AutoCategoryGenerator = () => {
    const [isGenerating, setIsGenerating] = useState(false);
    const [output, setOutput] = useState(null);
    const [copied, setCopied] = useState(false);
    const [productTitle, setProductTitle] = useState("");
    const [description, setDescription] = useState("");
    const [materials, setMaterials] = useState("");
    const [targetAudience, setTargetAudience] = useState("");

    const handleGenerate = async () => {

        if (!productTitle || !description) {
            alert("Please provide a product title and description.");
            return;
        }

        console.log('Starting AI generation via Backend...');
        setIsGenerating(true);
        setOutput(null);

        try {
            const materialsArray = materials.split(',').map(m => m.trim()).filter(Boolean);

            const response = await fetch(`${API_BASE}/api/classify`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    productTitle,
                    description,
                    materials: materialsArray.length > 0 ? materialsArray : undefined,
                    targetAudience: targetAudience || undefined
                }),
            });

            const data = await response.json();
            console.log('AI generation complete from Backend');
            setOutput(data);
        } catch (error) {
            console.error('API Error:', error);
            alert("Failed to connect to Rayeva AI Backend. Make sure server.js is running.");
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
                    <h2 className="text-2xl font-bold text-slate-800">Auto Category & Tag Generator</h2>
                    <p className="text-slate-500 mt-1 font-medium">Instantly analyze products and generate SEO-optimized sustainable categories.</p>
                </div>
                <div className="flex gap-2">
                    <div className="px-3 py-1.5 rounded-full bg-emerald-100 text-emerald-700 text-xs font-bold border border-emerald-200">
                        AI Model: Rayeva-Eco-v3-Strict
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
                {/* Left Section: Inputs */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="glass-card p-8 space-y-6">
                        <div className="space-y-2">
                            <label className="text-sm font-bold text-slate-700">Product Title *</label>
                            <input
                                type="text"
                                value={productTitle}
                                onChange={(e) => setProductTitle(e.target.value)}
                                placeholder="e.g. Bamboo Reusable Coffee Cup"
                                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#22c55e]/20 outline-none transition-all font-medium"
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-bold text-slate-700">Product Description *</label>
                            <textarea
                                rows={3}
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                placeholder="Describe the product usage and features..."
                                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#22c55e]/20 outline-none transition-all font-medium resize-none"
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-bold text-slate-700">Materials (Comma separated)</label>
                            <input
                                type="text"
                                value={materials}
                                onChange={(e) => setMaterials(e.target.value)}
                                placeholder="e.g. Bamboo, Silicone, Recycled Paper"
                                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#22c55e]/20 outline-none transition-all font-medium"
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-bold text-slate-700">Target Audience</label>
                            <input
                                type="text"
                                value={targetAudience}
                                onChange={(e) => setTargetAudience(e.target.value)}
                                placeholder="e.g. Eco-conscious professionals, Cafes"
                                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#22c55e]/20 outline-none transition-all font-medium"
                            />
                        </div>

                        <button
                            onClick={handleGenerate}
                            disabled={isGenerating}
                            className="w-full py-4 bg-[#212121] hover:bg-black text-white rounded-2xl font-bold flex items-center justify-center gap-3 transition-all disabled:opacity-50"
                        >
                            {isGenerating ? (
                                <>
                                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    Analyzing Product...
                                </>
                            ) : (
                                <>
                                    <Sparkles size={20} className="text-emerald-400" />
                                    Generate AI Categorization
                                </>
                            )}
                        </button>
                    </div>

                    <div className="p-6 rounded-2xl bg-emerald-50 border border-emerald-100 flex gap-4">
                        <div className="w-10 h-10 shrink-0 rounded-xl bg-white border border-emerald-100 flex items-center justify-center text-emerald-600">
                            <CheckCircle size={20} />
                        </div>
                        <div>
                            <p className="text-sm font-bold text-emerald-900">Sustainability Driven</p>
                            <p className="text-xs font-medium text-emerald-700 mt-1 leading-relaxed">
                                Our AI model dynamically evaluates materials and description to generate strict SEO tags and eco-filters.
                            </p>
                        </div>
                    </div>
                </div>

                {/* Right Section: Output */}
                <div className="lg:col-span-3 space-y-6">
                    <div className="glass-card p-8 min-h-[500px] flex flex-col">
                        <div className="flex items-center justify-between mb-6">
                            <div className="flex items-center gap-2">
                                <div className="p-2 rounded-lg bg-indigo-50 text-indigo-600">
                                    <Code size={18} />
                                </div>
                                <h3 className="text-sm font-bold text-slate-800 uppercase tracking-widest">AI Output (Strict JSON)</h3>
                            </div>
                            <div className="flex gap-2">
                                {output && (
                                    <>
                                        <button
                                            onClick={copyToClipboard}
                                            className="p-2.5 rounded-xl bg-slate-100 text-slate-600 hover:bg-slate-200 transition-colors flex items-center gap-2 text-xs font-bold"
                                        >
                                            {copied ? <CheckCircle size={14} className="text-emerald-600" /> : <Copy size={14} />}
                                            {copied ? 'Copied!' : 'Copy'}
                                        </button>
                                        <button onClick={handleGenerate} className="p-2.5 rounded-xl bg-slate-100 text-slate-600 hover:bg-slate-200 transition-colors">
                                            <RotateCcw size={16} />
                                        </button>
                                    </>
                                )}
                            </div>
                        </div>

                        <div className={`flex-1 rounded-2xl flex flex-col ${output ? 'bg-slate-900 overflow-hidden' : 'border-2 border-dashed border-slate-200 items-center justify-center'}`}>
                            {!output ? (
                                <div className="text-center p-8">
                                    <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                        <FileJson size={32} className="text-slate-300" />
                                    </div>
                                    <p className="text-slate-400 font-bold mb-1">No output generated yet</p>
                                    <p className="text-xs text-slate-400 max-w-[200px] mx-auto">Fill in the product details and click generate to see AI magic.</p>
                                </div>
                            ) : (
                                <div className="p-6 font-mono text-sm overflow-auto custom-scrollbar">
                                    <pre className="text-emerald-400">
                                        {JSON.stringify(output, null, 2)}
                                    </pre>
                                </div>
                            )}
                        </div>
                    </div>

                    {output && (
                        <div className="grid grid-cols-2 gap-4">
                            <div className="p-4 bg-indigo-50 border border-indigo-100 rounded-2xl">
                                <p className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest mb-1">Status</p>
                                <p className="text-xl font-bold text-indigo-900 flex items-center gap-2">
                                    <CheckCircle size={20} className="text-indigo-500" /> Validated
                                </p>
                            </div>
                            <div className="p-4 bg-teal-50 border border-teal-100 rounded-2xl">
                                <p className="text-[10px] font-bold text-teal-400 uppercase tracking-widest mb-1">AI Confidence Score</p>
                                <p className="text-xl font-bold text-teal-900">{output.confidenceScore ? `${output.confidenceScore}%` : 'N/A'}</p>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default AutoCategoryGenerator;
