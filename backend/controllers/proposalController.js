import Order from '../models/Order.js';
import { logAIAction } from '../utils/logger.js';

import { GoogleGenerativeAI } from '@google/generative-ai';

const generateProposalLogic = async (companyType, budget, sustainabilityGoal, employeeCount) => {
    const apiKey = process.env.GEMINI_API_KEY;
    const totalBudget = parseFloat(budget);

    // Default Fallback Function
    const getFallback = () => {
        const catalog = [
            { name: "Eco Packaging Kits", unitPrice: 25, type: "Retail & E-commerce" },
            { name: "Bamboo Office Sets", unitPrice: 45, type: "Corporate Offices" },
            { name: "Organic Cleaning Bulk", unitPrice: 80, type: "Hospitality" },
            { name: "Recycled Uniforms", unitPrice: 35, type: "Manufacturing" },
            { name: "Reusable Water Bottles", unitPrice: 15, type: "Logistics" }
        ];

        let targetProduct = catalog.find(c => c.type === companyType) || catalog[1];
        let allocated = 0;

        const recommendedProducts = [];

        // Base allocation
        let maxQty = Math.floor((totalBudget * 0.8) / targetProduct.unitPrice);
        if (maxQty < 1) maxQty = 1;

        let itemCost = maxQty * targetProduct.unitPrice;
        if (itemCost > totalBudget) {
            maxQty = Math.floor(totalBudget / targetProduct.unitPrice);
            itemCost = maxQty * targetProduct.unitPrice;
        }

        if (maxQty > 0) {
            recommendedProducts.push({
                productName: targetProduct.name,
                quantity: maxQty,
                unitPrice: targetProduct.unitPrice,
                totalCost: itemCost
            });
            allocated += itemCost;
        }

        return {
            recommendedProducts,
            budgetUsed: allocated,
            remainingBudget: totalBudget - allocated,
            estimatedImpact: {
                plasticSavedKg: Math.floor(allocated * 0.05),
                carbonAvoidedKg: Math.floor(allocated * 0.12)
            },
            impactPositioningSummary: `This baseline proposal provides core essential sustainability upgrades for ${companyType} within the strict constraints of the $${totalBudget} budget.`
        };
    };

    if (apiKey && apiKey !== 'your_gemini_api_key_here') {
        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash-lite" });

        const prompt = `
            Act as a sustainability procurement expert. Create a B2B procurement proposal.
            
            Inputs:
            Company Type: ${companyType}
            Maximum Budget: $${totalBudget}
            Sustainability Goal: ${sustainabilityGoal || 'General eco-friendliness'}
            Employee Count: ${employeeCount || 'Unknown'}

            Rules:
            1. Recommend an array of exactly 3 to 5 realistic sustainable products.
            2. Assign realistic "quantity" and "unitPrice" for each product. 
            3. calculate "totalCost" for each item (quantity * unitPrice).
            4. THE SUM OF ALL "totalCost" ('budgetUsed') MUST STRICTLY BE LESS THAN OR EQUAL TO $${totalBudget}. DO NOT EXCEED THE BUDGET.
            5. Provide an "impactPositioningSummary" (2-3 sentences max) explaining how these items meet the Sustainability Goal.

            Return ONLY a JSON object. Do not wrap in markdown blocks like \`\`\`json.
            STRICT JSON FORMAT:
            {
              "recommendedProducts": [
                 {
                    "productName": "string",
                    "quantity": number,
                    "unitPrice": number,
                    "totalCost": number
                 }
              ],
              "impactPositioningSummary": "string"
            }
        `;

        let retries = 2;
        while (retries >= 0) {
            try {
                const result = await model.generateContent(prompt);
                const response = await result.response;
                let text = response.text().trim();

                if (text.startsWith('```json')) text = text.replace(/^```json\s*/, '');
                if (text.startsWith('```')) text = text.replace(/^```\s*/, '');
                text = text.replace(/```$/, '').trim();

                const parsed = JSON.parse(text);

                // Mathematical Enforcement Local Check
                let calculatedBudgetUsed = 0;

                parsed.recommendedProducts = parsed.recommendedProducts.map(item => {
                    const actualItemCost = item.quantity * item.unitPrice;
                    calculatedBudgetUsed += actualItemCost;
                    return { ...item, totalCost: actualItemCost }; // Enforce realistic internal math
                });

                if (calculatedBudgetUsed > totalBudget) {
                    throw new Error(`AI exceeded budget limit. Used ${calculatedBudgetUsed}, Allowed: ${totalBudget}`);
                }

                // Add calculated fields dynamically rather than making AI do weak math
                parsed.budgetUsed = calculatedBudgetUsed;
                parsed.remainingBudget = totalBudget - calculatedBudgetUsed;

                // Use standard impact formulas
                parsed.estimatedImpact = {
                    plasticSavedKg: parseFloat((calculatedBudgetUsed * 0.05).toFixed(2)),
                    carbonAvoidedKg: parseFloat((calculatedBudgetUsed * 0.12).toFixed(2))
                };

                return parsed;

            } catch (error) {
                console.error(`Gemini B2B Proposal Error (Retries left: ${retries}):`, error.message);
                if (retries === 0) break;
                retries--;
                await new Promise(resolve => setTimeout(resolve, 1000));
            }
        }
    }

    return getFallback();
};

export const createProposal = async (req, res) => {
    const { companyType, budget, sustainabilityGoal, employeeCount } = req.body;

    if (!companyType || !budget || isNaN(parseFloat(budget)) || parseFloat(budget) <= 0) {
        return res.status(400).json({ error: 'Valid companyType and positive numeric budget are required' });
    }

    try {
        const result = await generateProposalLogic(companyType, budget, sustainabilityGoal, employeeCount);

        // DB Storage
        const newOrder = new Order({
            id: `PROP-${Date.now()}`,
            type: "B2B_PROPOSAL",
            status: "Generated",
            date: new Date().toISOString(),
            companyType,
            budgetRequest: budget,
            ...result
        });
        await newOrder.save();

        logAIAction('B2BProposal', { companyType, budget, sustainabilityGoal, employeeCount }, result);
        res.json(result);
    } catch (error) {
        res.status(500).json({ error: 'Failed to generate proposal' });
    }
};
