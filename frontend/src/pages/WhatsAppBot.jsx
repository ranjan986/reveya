import React, { useState, useRef, useEffect } from 'react';
import {
    Send,
    User,
    Bot,
    ExternalLink,
    MoreVertical,
    PhoneCall,
    History,
    ShieldCheck,
    Search
} from 'lucide-react';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const WhatsAppBot = () => {
    const [messages, setMessages] = useState([
        { id: 1, type: 'ai', text: "Hello! I'm Rayeva's sustainability assistant. How can I help you today?", time: '10:00 AM' },
        { id: 2, type: 'user', text: "Can you tell me more about your plastic-free packaging options?", time: '10:01 AM' },
        { id: 3, type: 'ai', text: "Of course! We offer bamboo-based cushioning and mushroom packaging for fragile items. Both are 100% home compostable.", time: '10:01 AM' },
    ]);
    const [inputText, setInputText] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const chatEndRef = useRef(null);

    const scrollToBottom = () => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, isTyping]);

    const handleSend = async () => {
        if (!inputText.trim()) return;

        const newUserMsg = {
            id: Date.now(),
            type: 'user',
            text: inputText,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };

        setMessages(prev => [...prev, newUserMsg]);
        setInputText('');
        setIsTyping(true);

        try {
            const response = await fetch(`${API_BASE}/api/chat`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    message: inputText,
                    orderId: "ORD-9921", // Simulating a logged-in user's order ID
                    returnPolicy: "Our return policy involves a 30-day window for unopened sustainable products."
                })
            });

            if (!response.ok) throw new Error("Server responded with status: " + response.status);

            const data = await response.json();

            const aiResponse = {
                id: Date.now() + 1,
                type: 'ai',
                text: data.response,
                time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                escalated: data.escalate
            };
            setMessages(prev => [...prev, aiResponse]);
        } catch (error) {
            console.error('Chat error:', error);
            const errorMsg = {
                id: Date.now() + 1,
                type: 'ai',
                text: "⚠️ Connection failed. Please ensure the backend server (node server.js) is currently running on port 5000.",
                time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            };
            setMessages(prev => [...prev, errorMsg]);
        } finally {
            setIsTyping(false);
        }
    };

    return (
        <div className="max-w-7xl mx-auto h-[calc(100vh-160px)] flex gap-8 animate-in fade-in duration-700">
            {/* Sidebar: Conversation History */}
            <div className="w-80 h-full hidden lg:flex flex-col glass-card overflow-hidden">
                <div className="p-6 border-b border-slate-100 bg-white/50">
                    <h3 className="font-bold text-slate-800">Support Logs</h3>
                    <div className="mt-4 relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                        <input
                            type="text"
                            placeholder="Filter chats..."
                            className="w-full pl-9 pr-4 py-2 bg-slate-100 border-none rounded-xl text-xs font-medium"
                        />
                    </div>
                </div>
                <div className="flex-1 overflow-y-auto p-4 space-y-2">
                    {[
                        { name: 'John Doe', status: 'Active', time: '2m ago' },
                        { name: 'Eco Mart', status: 'Resolved', time: '1h ago' },
                        { name: 'Sarah Green', status: 'Escalated', time: '3h ago' },
                        { name: 'Sustainable Co', status: 'Resolved', time: '1d ago' },
                    ].map((chat, i) => (
                        <div key={i} className={`p-3 rounded-xl cursor-pointer transition-all ${i === 0 ? 'bg-emerald-50 border border-emerald-100' : 'hover:bg-slate-50'}`}>
                            <div className="flex justify-between items-start">
                                <p className="text-sm font-bold text-slate-800">{chat.name}</p>
                                <span className="text-[10px] font-bold text-slate-400">{chat.time}</span>
                            </div>
                            <div className="flex items-center gap-2 mt-1">
                                <div className={`w-1.5 h-1.5 rounded-full ${chat.status === 'Active' ? 'bg-emerald-500' : 'bg-slate-300'}`} />
                                <p className="text-xs text-slate-500 font-medium">{chat.status}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Main Chat Area */}
            <div className="flex-1 h-full flex flex-col glass-card overflow-hidden">
                {/* Chat Header */}
                <div className="px-6 py-4 border-b border-slate-100 bg-white/50 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-full bg-[#25D366] flex items-center justify-center text-white">
                            <Bot size={24} />
                        </div>
                        <div>
                            <h3 className="text-sm font-bold text-slate-800">WhatsApp AI Agent</h3>
                            <div className="flex items-center gap-1.5">
                                <div className="w-2 h-2 rounded-full bg-emerald-500" />
                                <p className="text-[10px] font-bold text-emerald-600 uppercase">Live Assistance</p>
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <button className="flex items-center gap-2 px-4 py-2 bg-rose-50 text-rose-600 border border-rose-100 rounded-xl text-xs font-bold hover:bg-rose-100 transition-colors">
                            <PhoneCall size={14} />
                            Escalate to Human
                        </button>
                        <button className="p-2 hover:bg-slate-100 rounded-lg text-slate-400">
                            <MoreVertical size={20} />
                        </button>
                    </div>
                </div>

                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50/50">
                    {messages.map((msg) => (
                        <div key={msg.id} className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}>
                            <div className={`flex gap-3 max-w-[80%] ${msg.type === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                                <div className={`w-8 h-8 rounded-full shrink-0 flex items-center justify-center ${msg.type === 'user' ? 'bg-slate-200' : 'bg-emerald-100 text-emerald-600'}`}>
                                    {msg.type === 'user' ? <User size={16} /> : <Bot size={16} />}
                                </div>
                                <div className="space-y-1">
                                    <div className={`p-4 rounded-2xl shadow-sm ${msg.type === 'user' ? 'bg-[#22c55e] text-white rounded-tr-none' : 'bg-white text-slate-700 rounded-tl-none border border-slate-100'}`}>
                                        <p className="text-sm font-medium leading-relaxed">{msg.text}</p>
                                        {msg.escalated && (
                                            <div className="mt-3 pt-3 border-t border-rose-100 flex items-center gap-2 text-rose-600">
                                                <PhoneCall size={12} />
                                                <span className="text-[10px] font-black uppercase tracking-wider">Escalated to Human Support</span>
                                            </div>
                                        )}
                                    </div>
                                    <p className={`text-[10px] font-bold text-slate-400 ${msg.type === 'user' ? 'text-right' : 'text-left'}`}>
                                        {msg.time}
                                    </p>
                                </div>
                            </div>
                        </div>
                    ))}
                    {isTyping && (
                        <div className="flex justify-start">
                            <div className="flex gap-3 max-w-[80%] flex-row">
                                <div className="w-8 h-8 rounded-full shrink-0 flex items-center justify-center bg-emerald-100 text-emerald-600">
                                    <Bot size={16} />
                                </div>
                                <div className="p-4 rounded-2xl shadow-sm bg-white text-slate-700 rounded-tl-none border border-slate-100 flex items-center gap-1">
                                    <div className="w-2 h-2 rounded-full bg-slate-300 animate-bounce"></div>
                                    <div className="w-2 h-2 rounded-full bg-slate-300 animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                                    <div className="w-2 h-2 rounded-full bg-slate-300 animate-bounce" style={{ animationDelay: '0.4s' }}></div>
                                </div>
                            </div>
                        </div>
                    )}
                    <div ref={chatEndRef} />
                </div>

                {/* Input Area */}
                <div className="p-6 bg-white border-t border-slate-100">
                    <div className="flex gap-4 p-2 bg-slate-50 border border-slate-200 rounded-2xl focus-within:ring-2 focus-within:ring-[#22c55e]/20 transition-all">
                        <input
                            type="text"
                            value={inputText}
                            onChange={(e) => setInputText(e.target.value)}
                            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                            placeholder="Type your message..."
                            className="flex-1 bg-transparent border-none outline-none px-2 text-sm font-medium"
                        />
                        <button
                            onClick={handleSend}
                            className="p-3 bg-[#22c55e] text-white rounded-xl hover:bg-[#16a34a] transition-all shadow-lg shadow-emerald-200"
                        >
                            <Send size={18} />
                        </button>
                    </div>
                    <div className="flex items-center gap-2 mt-4 text-xs text-slate-400 justify-center">
                        <ShieldCheck size={14} />
                        <p className="font-medium font-['Inter']">All messages are encrypted and audited for sustainability standards.</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default WhatsAppBot;
