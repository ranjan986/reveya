import Chat from '../models/Chat.js';
import Order from '../models/Order.js';
import { logAIAction } from '../utils/logger.js';
import { GoogleGenerativeAI } from '@google/generative-ai';
import twilio from 'twilio';

const { MessagingResponse } = twilio.twiml;

const classifyIntent = async (message) => {
    const apiKey = process.env.GEMINI_API_KEY;

    // Quick keyword fallback if AI is down
    const defaultClassification = () => {
        const msg = message.toLowerCase();
        let intent = "General Inquiry";
        let requiresEscalation = false;

        if (msg.includes('order') || msg.includes('track') || msg.includes('status')) intent = "Order Status";
        if (msg.includes('return') || msg.includes('policy') || msg.includes('refund')) intent = "Return Policy";
        if (msg.includes('broken') || msg.includes('damaged') || msg.includes('complaint')) {
            intent = "Complaint";
            requiresEscalation = true;
        }

        return { intent, confidence: 50, requiresEscalation };
    };

    if (!apiKey || apiKey === 'your_gemini_api_key_here') {
        return defaultClassification();
    }

    try {
        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash-lite" });

        const prompt = `
            Analyze the following customer WhatsApp message for a sustainable B2B platform.
            Message: "${message}"

            Rules:
            1. Classify the "intent" strictly as ONE of: "Order Status", "Return Policy", "Complaint", or "General Inquiry".
            2. Assign a "confidence" score from 0 to 100.
            3. Set "requiresEscalation" to true ONLY IF the message implies high urgency, refund demand, broken products, or extreme frustration.
            4. **CRITICAL:** The user may message in ANY language (Hindi, Marathi, Gujarati, Tamil, etc.). You must understand their intent regardless of the language they type in.

            Return ONLY a JSON object. Do not format with markdown.
            Format: {"intent": "string", "confidence": number, "requiresEscalation": boolean}
        `;

        const result = await model.generateContent(prompt);
        let text = result.response.text().trim();

        // Clean markdown if present
        if (text.startsWith('```json')) text = text.replace(/^```json\s*/, '');
        if (text.startsWith('```')) text = text.replace(/^```\s*/, '');
        text = text.replace(/```$/, '').trim();

        return JSON.parse(text);
    } catch (error) {
        console.error("Gemini Intent Classification Error:", error.message);
        return defaultClassification();
    }
};

const extractOrderId = (message) => {
    // Looks for standard order formats like ORD-12345 or just 12345
    const match = message.match(/(?:ORD-)?\d{4,}/i);
    return match ? match[0].toUpperCase() : null;
};

export const twilioWebhook = async (req, res) => {
    const incomingMsg = req.body.Body || "";
    const fromNumber = req.body.From || "Unknown";
    const twiml = new MessagingResponse();

    try {
        // 1. Classify Intent
        const classification = await classifyIntent(incomingMsg);
        let responseText = "";

        // 2. Business Logic Routing
        if (classification.requiresEscalation || classification.intent === "Complaint") {
            responseText = "I'm sorry to hear you are facing an issue. I have flagged this as a HIGH PRIORITY escalation. A human support agent will review your account and contact you shortly.";
        }
        else if (classification.intent === "Order Status") {
            const orderId = extractOrderId(incomingMsg);
            if (!orderId) {
                responseText = "I can help with your order! Please reply with your Order ID (e.g., ORD-12345).";
            } else {
                const queryId = orderId.replace('ORD-', '');
                const exactOrder = await Order.findOne({ id: new RegExp(queryId, 'i') });

                if (exactOrder) {
                    responseText = `Your order ${exactOrder.id} is currently: *${exactOrder.status}*. Expected delivery was marked around ${exactOrder.delivery_date}.`;
                } else {
                    responseText = `I couldn't find an active order matching ${orderId}. Please verify the number and try again.`;
                }
            }
        }
        else if (classification.intent === "Return Policy") {
            responseText = "Our Return Policy: We accept returns for unused sustainable items within 30 days of delivery. Refunds are processed to the original payment method within 5-7 business days. Would you like to start a return?";
        }
        else {
            // Forward "General Inquiry" to the fully conversational AI (Gemini)
            try {
                const apiKey = process.env.GEMINI_API_KEY;
                if (apiKey && apiKey !== 'your_gemini_api_key_here') {
                    const genAI = new GoogleGenerativeAI(apiKey);
                    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash-lite" });

                    const prompt = `
                        Act as a helpful and conversational customer support assistant for Rayeva, a sustainable B2B platform.
                        Customer Message: "${incomingMsg}"
                        
                        Rules:
                        1. Answer them conversationally as a knowledgeable and friendly assistant. Do not limit yourself to just orders and returns.
                        2. You can answer general knowledge questions, converse with them, and be helpful in whatever they ask.
                        3. Keep responses concise, helpful, and maintain a "sustainable & eco-friendly" brand tone when appropriate.
                        4. **CRITICAL: AUTO-DETECT LANGUAGE.** You MUST reply to the user in the EXACT SAME LANGUAGE they used in their message (e.g., if they speak in Hindi, reply in Hindi. If Marathi, reply in Marathi).
                        5. DO NOT output JSON. Output ONLY your direct conversational text response to the user.
                    `;

                    const result = await model.generateContent(prompt);
                    responseText = result.response.text().trim();
                } else {
                    responseText = "Welcome to Rayeva Support! How can we assist with your sustainable procurement today? You can ask about your order status or our return policies.";
                }
            } catch (e) {
                console.error("Gemini Conversational Chat Error:", e.message);
                responseText = "Welcome to Rayeva Support! How can we assist with your sustainable procurement today? You can ask about your order status or our return policies.";
            }
        }

        // 3. Database Logging
        const newChat = new Chat({
            id: `MSG-${Date.now()}`,
            fromURI: fromNumber,
            message: incomingMsg,
            intent: classification.intent,
            confidence: classification.confidence,
            escalated: classification.requiresEscalation,
            botResponse: responseText
        });
        await newChat.save();

        logAIAction('TwilioWhatsAppBot', { message: incomingMsg, fromNumber }, { classification, responseText });

        // 4. Send TwiML Response
        twiml.message(responseText);
        res.writeHead(200, { 'Content-Type': 'text/xml' });
        res.end(twiml.toString());

    } catch (error) {
        console.error('Twilio Webhook Error:', error);
        twiml.message("We are currently experiencing technical difficulties. Please try again later.");
        res.writeHead(500, { 'Content-Type': 'text/xml' });
        res.end(twiml.toString());
    }
};
