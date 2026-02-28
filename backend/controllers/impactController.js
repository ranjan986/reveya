import { logAIAction } from '../utils/logger.js';
import ImpactReport from '../models/ImpactReport.js';
import { GoogleGenerativeAI } from '@google/generative-ai';

const estimateImpactLogic = async (orderId, products) => {
    const apiKey = process.env.GEMINI_API_KEY;

    // 1. Calculate Metrics Programmatically
    let plasticSavedKg = 0;
    products.forEach(item => {
        const qty = Number(item.quantity) || 0;
        const weight = Number(item.productPlasticReplacementWeight) || 0;
        plasticSavedKg += (qty * weight);
    });

    const carbonAvoidedKg = plasticSavedKg * 2.5;

    // 2. Generate Narrative via AI
    let localSourcingImpact = "No local sourcing data available.";
    let humanReadableStatement = `By opting for sustainable products, you have averted ${plasticSavedKg.toFixed(2)}kg of plastic and ${carbonAvoidedKg.toFixed(2)}kg of carbon emissions.`;

    if (apiKey && apiKey !== 'your_gemini_api_key_here') {
        try {
            const genAI = new GoogleGenerativeAI(apiKey);
            const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash-lite" });

            const prompt = `
                Act as a sustainability consultant. We just processed an order with ${products.length} products.
                The order saved exactly ${plasticSavedKg.toFixed(2)} kg of plastic and averted ${carbonAvoidedKg.toFixed(2)} kg of carbon emissions.
                Some products might be locally sourced if they are marked with "isLocal: true" in the payload: ${JSON.stringify(products)}.
                
                Generate a strict JSON response containing:
                1. "localSourcingImpact": a 1-sentence description of the impact of their local sourcing (if any, else say "No local procurement this time").
                2. "humanReadableStatement": a highly professional, congratulatory 2-sentence certificate-style statement summarizing their total environmental impact.

                Do not include markdown blocks. Only return valid JSON:
                {"localSourcingImpact": "string", "humanReadableStatement": "string"}
            `;

            const result = await model.generateContent(prompt);
            let text = await result.response.text();
            text = text.trim();
            if (text.startsWith('```json')) text = text.replace(/^```json\s*/, '');
            if (text.startsWith('```')) text = text.replace(/^```\s*/, '');
            text = text.replace(/```$/, '').trim();

            const parsed = JSON.parse(text);
            localSourcingImpact = parsed.localSourcingImpact;
            humanReadableStatement = parsed.humanReadableStatement;
        } catch (error) {
            console.error("Gemini Impact Error (falling back):", error.message);
        }
    }

    const finalReport = {
        orderId,
        plasticSavedKg: Number(plasticSavedKg.toFixed(2)),
        carbonAvoidedKg: Number(carbonAvoidedKg.toFixed(2)),
        localSourcingImpact,
        humanReadableStatement,
        timestamp: new Date().toISOString()
    };

    // 3. Save to Database
    const reportDoc = new ImpactReport({
        id: `IMP-${Date.now()}`,
        ...finalReport
    });
    await reportDoc.save();

    return finalReport;
};

export const getImpactEstimation = async (req, res) => {
    const { orderId, products } = req.body;
    if (!orderId || !products || !Array.isArray(products)) {
        return res.status(400).json({ error: 'Valid orderId and products array are required' });
    }

    try {
        const result = await estimateImpactLogic(orderId, products);
        logAIAction('ImpactReporting', { orderId, productCount: products.length }, result);
        res.json(result);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to generate impact report' });
    }
};
