import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';
dotenv.config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

async function test() {
    try {
        const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${process.env.GEMINI_API_KEY}`);
        const data = await res.json();
        const models = data.models.map(m => m.name.replace('models/', '')).filter(m => m.includes('gemini') && !m.includes('vision') && !m.includes('embedding') && !m.includes('audio') && !m.includes('image'));

        console.log("Testing:", models.join(', '));

        const promises = models.map(async (modelName) => {
            try {
                const model = genAI.getGenerativeModel({ model: modelName });
                const result = await Promise.race([
                    model.generateContent("hi"),
                    new Promise((_, reject) => setTimeout(() => reject(new Error('Timeout')), 5000))
                ]);
                console.log(`✅ ${modelName} SUCCESS`);
            } catch (e) {
                console.log(`❌ ${modelName} FAILED: ${e.message.split('\n')[0].substring(0, 80)}`);
            }
        });

        await Promise.allSettled(promises);
    } catch (e) {
        console.error("Script failed:", e);
    }
}
test();
