import Product from '../models/Product.js';
import { logAIAction } from '../utils/logger.js';

import { GoogleGenerativeAI } from '@google/generative-ai';

const PREDEFINED_CATEGORIES = [
    "Packaging", "Kitchenware", "Office Supplies", "Personal Care", "Apparel", "Cleaning", "Food Containers"
];

const SUSTAINABILITY_FILTERS = [
    "plastic-free", "compostable", "vegan", "recycled", "biodegradable", "organic"
];

const classifyProductLogic = async (productTitle, description, materials, targetAudience) => {
    const apiKey = process.env.GEMINI_API_KEY;

    if (apiKey && apiKey !== 'your_gemini_api_key_here') {
        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash-lite" });

        const prompt = `
            Analyze the following product details and categorize it strictly according to the provided schema.

            Product Title: ${productTitle}
            Description: ${description}
            Materials: ${materials ? materials.join(', ') : 'Not specified'}
            Target Audience: ${targetAudience || 'Not specified'}

            RULES:
            1. Select ONE primaryCategory exactly from this list: ${JSON.stringify(PREDEFINED_CATEGORIES)}
            2. Suggest a suitable short string for subCategory.
            3. Generate an array of 5-10 highly relevant seoTags as strings.
            4. Select applicable sustainabilityFilters ONLY from this list: ${JSON.stringify(SUSTAINABILITY_FILTERS)}. Return an array.
            5. Provide a confidenceScore between 0 and 100 based on how well the product fits the category.

            IMPORTANT: Return ONLY a raw JSON object. Do not wrap in markdown blocks like \`\`\`json.
            STRICT JSON SCHEMA REQUIRED:
            {
              "primaryCategory": "string",
              "subCategory": "string",
              "seoTags": ["string"],
              "sustainabilityFilters": ["string"],
              "confidenceScore": number
            }
        `;

        let retries = 2;
        while (retries >= 0) {
            try {
                const result = await model.generateContent(prompt);
                const response = await result.response;
                let text = response.text().trim();

                // Clean up potential markdown formatting
                if (text.startsWith('```json')) text = text.replace(/^```json\s*/, '');
                if (text.startsWith('```')) text = text.replace(/^```\s*/, '');
                text = text.replace(/```$/, '').trim();

                const parsed = JSON.parse(text);

                // Validation
                if (!PREDEFINED_CATEGORIES.includes(parsed.primaryCategory)) {
                    throw new Error(`Invalid primaryCategory generated: ${parsed.primaryCategory}`);
                }

                // Ensure sustainabilityFilters only contains allowed values
                if (parsed.sustainabilityFilters && Array.isArray(parsed.sustainabilityFilters)) {
                    parsed.sustainabilityFilters = parsed.sustainabilityFilters.filter(f => SUSTAINABILITY_FILTERS.includes(f));
                }

                return parsed;

            } catch (error) {
                console.error(`Gemini Classification Error (Retries left: ${retries}):`, error.message);
                if (retries === 0) break; // Fallback will handle it
                retries--;
                // Wait briefly before retrying
                await new Promise(resolve => setTimeout(resolve, 1000));
            }
        }
    }

    // Fallback logic if AI fails completely
    const content = `${productTitle} ${description}`.toLowerCase();
    let primaryCategory = "Packaging"; // Default
    if (content.match(/kitchen|plate|cup|bowl/)) primaryCategory = "Kitchenware";
    else if (content.match(/paper|pen|desk/)) primaryCategory = "Office Supplies";
    else if (content.match(/soap|skin|hair/)) primaryCategory = "Personal Care";
    else if (content.match(/shirt|clothing|fabric/)) primaryCategory = "Apparel";
    else if (content.match(/clean|wash|detergent/)) primaryCategory = "Cleaning";
    else if (content.match(/container|box|food/)) primaryCategory = "Food Containers";

    return {
        primaryCategory,
        subCategory: "Eco Friendly Standard",
        seoTags: ["sustainable", "eco-friendly", "b2b", "commerce", "green"],
        sustainabilityFilters: ["plastic-free"],
        confidenceScore: 50
    };
};

export const classifyProduct = async (req, res) => {
    // Expected incoming format matched to user request
    const { productTitle, description, materials, targetAudience } = req.body;

    if (!productTitle || !description) {
        return res.status(400).json({ error: 'productTitle and description are required' });
    }

    try {
        const result = await classifyProductLogic(productTitle, description, materials, targetAudience);

        const newProduct = new Product({
            id: `PROD-${Date.now()}`,
            productTitle,
            description,
            materials,
            targetAudience,
            ...result
        });
        await newProduct.save();

        // Log Prompt and AI response
        logAIAction('AutoCategoryAI', { productTitle, description, materials, targetAudience }, result);

        res.json(result);
    } catch (error) {
        console.error("Classification Endpoint Error:", error);
        res.status(500).json({ error: 'Failed to classify product' });
    }
};
