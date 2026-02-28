import React, { useState } from 'react';
import {
    Leaf,
    Wind,
    Droplets,
    Trash2,
    Truck,
    BarChart3,
    Calculator,
    RefreshCcw,
    Globe,
    Navigation
} from 'lucide-react';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const ImpactReporting = () => {
    const [isCalculating, setIsCalculating] = useState(false);
    const [result, setResult] = useState(null);

    const [orderId, setOrderId] = useState("ORD-9921");
    const [orderDetails, setOrderDetails] = useState([
        { product_name: "Eco Box", quantity: 100, productPlasticReplacementWeight: 0.15, is_local: true }
    ]);

    const addItem = () => {
        setOrderDetails([...orderDetails, { product_name: "", quantity: 0, productPlasticReplacementWeight: 0.1, is_local: false }]);
    };

    const removeItem = (index) => {
        setOrderDetails(orderDetails.filter((_, i) => i !== index));
    };

    const updateItem = (index, field, value) => {
        const newDetails = [...orderDetails];
        newDetails[index][field] = value;
        setOrderDetails(newDetails);
    };

    const handleCalculate = async () => {
        console.log('Calculating Detailed Impact...');
        setIsCalculating(true);

        try {
            const response = await fetch(`${API_BASE}/api/impact`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    orderId,
                    products: orderDetails
                }),
            });

            const data = await response.json();
            setResult(data);
        } catch (error) {
            console.error('API Error:', error);
            alert("Failed to connect to Rayeva AI Backend.");
        } finally {
            setIsCalculating(false);
        }
    };

    return (
        <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in duration-700">
            <div className="flex justify-between items-end">
                <div>
                    <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                        <Globe className="text-emerald-500" size={24} />
                        Detailed Impact Estimator
                    </h2>
                    <p className="text-slate-500 mt-1 font-medium">Analyze itemized order details for precise environmental footprinting.</p>
                </div>
                <div className="px-3 py-1.5 rounded-full bg-blue-50 text-blue-700 text-xs font-bold border border-blue-100 flex items-center gap-2">
                    <Calculator size={14} />
                    Engine: ESG-Itemizer v1.0
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Left: Configuration */}
                <div className="lg:col-span-12 space-y-6">
                    <div className="glass-card p-6 space-y-6">
                        <div className="flex justify-between items-center mb-4">
                            <div className="flex items-center gap-4">
                                <h3 className="text-sm font-bold text-slate-700 uppercase tracking-widest">Order Details</h3>
                                <input
                                    type="text"
                                    placeholder="Order ID"
                                    value={orderId}
                                    onChange={(e) => setOrderId(e.target.value)}
                                    className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-bold w-32 outline-none focus:ring-2 focus:ring-emerald-500/20"
                                />
                            </div>
                            <button
                                onClick={addItem}
                                className="px-4 py-2 bg-emerald-50 text-emerald-600 rounded-xl text-xs font-bold hover:bg-emerald-100 transition-colors"
                            >
                                + Add Product
                            </button>
                        </div>

                        <div className="space-y-4">
                            {orderDetails.map((item, idx) => (
                                <div key={idx} className="grid grid-cols-1 md:grid-cols-4 gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-100 items-end">
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-bold text-slate-400 uppercase leading-none">Product Name</label>
                                        <input
                                            type="text"
                                            placeholder="e.g. Eco Box"
                                            value={item.product_name}
                                            onChange={(e) => updateItem(idx, 'product_name', e.target.value)}
                                            className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-emerald-500/10 transition-all font-medium"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-bold text-slate-400 uppercase leading-none">Quantity</label>
                                        <input
                                            type="number"
                                            value={item.quantity}
                                            onChange={(e) => updateItem(idx, 'quantity', e.target.value)}
                                            className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-emerald-500/10 transition-all font-medium"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-bold text-slate-400 uppercase leading-none">Plastic Replaced (kg/unit)</label>
                                        <input
                                            type="number"
                                            step="0.01"
                                            value={item.productPlasticReplacementWeight}
                                            onChange={(e) => updateItem(idx, 'productPlasticReplacementWeight', e.target.value)}
                                            className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-emerald-500/10 transition-all font-medium"
                                        />
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <label className="flex items-center gap-2 cursor-pointer flex-1">
                                            <input
                                                type="checkbox"
                                                checked={item.is_local}
                                                onChange={(e) => updateItem(idx, 'is_local', e.target.checked)}
                                                className="w-4 h-4 accent-emerald-500 rounded"
                                            />
                                            <span className="text-xs font-bold text-slate-600">Local</span>
                                        </label>
                                        <button
                                            onClick={() => removeItem(idx)}
                                            className="p-2 text-slate-400 hover:text-red-500 transition-colors"
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <button
                            onClick={handleCalculate}
                            disabled={isCalculating}
                            className="w-full py-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl font-bold shadow-lg shadow-emerald-200 flex items-center justify-center gap-3 transition-all active:scale-95 disabled:opacity-50"
                        >
                            {isCalculating ? (
                                <>
                                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    Analyzing Order Impact...
                                </>
                            ) : (
                                <>
                                    <Leaf size={20} />
                                    Generate Logic-Based Estimation
                                </>
                            )}
                        </button>
                    </div>
                </div>

                {/* Bottom: Visualization */}
                <div className="lg:col-span-12 space-y-6">
                    {!result ? (
                        <div className="glass-card h-[300px] flex flex-col items-center justify-center text-center bg-slate-50/30">
                            <div className="w-16 h-16 bg-emerald-50 text-emerald-500 rounded-full flex items-center justify-center mb-4">
                                <BarChart3 size={24} />
                            </div>
                            <p className="text-slate-500 font-bold italic">Add items and click estimate to view detailed ESG data.</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 animate-in slide-in-from-bottom-4 duration-500">
                            {/* Summary Statement */}
                            <div className="md:col-span-8 glass-card p-8 border-l-4 border-l-emerald-500">
                                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                                    <Globe size={16} className="text-emerald-500" /> AI Impact Statement
                                </h3>
                                <p className="text-lg font-bold text-slate-800 leading-relaxed italic">"{result.humanReadableStatement}"</p>
                            </div>

                            {/* Sourcing Summary */}
                            <div className="md:col-span-4 glass-card p-6 bg-slate-900 text-white">
                                <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                                    <Truck size={14} className="text-emerald-400" />
                                    Logistics Factor
                                </h3>
                                <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                                    <p className="text-sm font-medium text-slate-200 leading-relaxed italic">
                                        {result.localSourcingImpact}
                                    </p>
                                </div>
                            </div>

                            {/* Metrics Grid */}
                            <div className="md:col-span-6 glass-card p-8 flex items-center gap-6 group hover:border-emerald-200 transition-all">
                                <div className="w-16 h-16 rounded-2xl bg-amber-50 text-amber-500 flex items-center justify-center group-hover:scale-110 transition-transform">
                                    <Droplets size={32} />
                                </div>
                                <div>
                                    <p className="text-4xl font-black text-slate-800">{result.plasticSavedKg}kg</p>
                                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Total Plastic Saved</p>
                                </div>
                            </div>

                            <div className="md:col-span-6 glass-card p-8 flex items-center gap-6 group hover:border-blue-200 transition-all">
                                <div className="w-16 h-16 rounded-2xl bg-blue-50 text-blue-500 flex items-center justify-center group-hover:scale-110 transition-transform">
                                    <Wind size={32} />
                                </div>
                                <div>
                                    <p className="text-4xl font-black text-slate-800">{result.carbonAvoidedKg}kg</p>
                                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Total Carbon Avoided</p>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ImpactReporting;
