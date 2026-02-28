import Order from '../models/Order.js';
import { logAIAction } from '../utils/logger.js';

import { GoogleGenerativeAI } from '@google/generative-ai';

const processChatMessageLogic = async (message, orderData, returnPolicy) => {
    const apiKey = process.env.GEMINI_API_KEY;
    const msg = message.toLowerCase();
    const escalationKeywords = ['refund', 'complaint', 'broken', 'damaged', 'fraud', 'stolen', 'wrong item'];
    const shouldEscalate = escalationKeywords.some(keyword => msg.includes(keyword));

    if (apiKey && apiKey !== 'your_gemini_api_key_here') {
        try {
            const genAI = new GoogleGenerativeAI(apiKey);
            const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash-lite" });

            const prompt = `
                Act as a helpful and professional customer support assistant for Rayeva, a sustainable B2B platform.
                
                Customer Message: "${message}"
                ${orderData ? `Customer Order Context: ${JSON.stringify(orderData)}` : "No specific order selected yet."}
                Platform Return Policy: "${returnPolicy || "Standard 30-day return for unused sustainable items."}"
                Escalation Status: ${shouldEscalate ? "IMMEDIATE ESCALATION REQUIRED" : "Normal query"}

                Rules:
                1. If Escalation Status is REQUIRED, be empathetic and say a human will step in.
                2. If the user asks about an order, use the provided Order Context to answer them.
                3. If the user asks about returns, use the Return Policy to answer them.
                4. For ALL OTHER questions, topics, or general chat, answer them conversationally as a knowledgeable and friendly assistant. Do not limit yourself to just orders and returns. You can answer general knowledge questions, converse with them, and be helpful in whatever they ask.
                5. Keep responses concise, helpful, and maintain a "sustainable & eco-friendly" brand tone when appropriate.
                6. **CRITICAL: AUTO-DETECT LANGUAGE.** You MUST reply to the user in the EXACT SAME LANGUAGE they used in their message (e.g., if they speak in Hindi, reply in Hindi. If they use Marathi, reply in Marathi). Translate the context (like Order Status or Return Policy) into their language before responding.

                Return ONLY a JSON object with:
                {"response": "your textual response", "escalate": boolean}
            `;

            const result = await model.generateContent(prompt);
            let text = await result.response.text();
            text = text.trim();
            if (text.startsWith('```json')) text = text.replace(/^```json\s*/, '');
            if (text.startsWith('```')) text = text.replace(/^```\s*/, '');
            text = text.replace(/```$/, '').trim();

            const parsed = JSON.parse(text);
            return { ...parsed, timestamp: new Date().toISOString() };
        } catch (error) {
            console.error("Gemini AI Chat Error (falling back):", error.message);
        }
    }

    // Fallback logic
    let response = "";
    if (shouldEscalate) {
        response = "I'm sorry to hear about this issue. I've flagged this for immediate human intervention. A member of our support team will reach out to you shortly via this chat.";
    } else if (msg.includes('order') || msg.includes('track')) {
        response = orderData ? `I found your order! It is currently ${orderData.status}. Expected delivery: ${orderData.delivery_date}.` : "Can you please provide your order ID? I'll check the status for you.";
    } else if (msg.includes('return') || msg.includes('policy')) {
        response = `Our return policy: ${returnPolicy || "Standard 30-day return for unused sustainable items."}`;
    } else {
        response = "Thank you for reaching out to Rayeva! How can I assist you with your sustainable procurement today?";
    }

    return { response, escalate: shouldEscalate, timestamp: new Date().toISOString() };
};

export const handleChat = async (req, res) => {
    const { message, orderId, returnPolicy } = req.body;
    if (!message) return res.status(400).json({ error: 'Message is required' });

    try {
        let orderData = null;
        if (orderId) {
            orderData = await Order.findOne({ id: orderId });
            // Convert to lean object if needed
            if (orderData) orderData = orderData.toObject();
        }
        const result = await processChatMessageLogic(message, orderData, returnPolicy);
        logAIAction('WhatsAppBot', { message, orderId, returnPolicy }, result);
        res.json(result);
    } catch (error) {
        console.error('Chat Error:', error);
        res.status(500).json({ error: 'Failed to process chat message' });
    }
};
