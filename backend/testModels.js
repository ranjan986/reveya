import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';
dotenv.config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

async function test() {
    try {
        const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${process.env.GEMINI_API_KEY}`);
        const data = await res.json();

        if (!data.models) {
            console.log("No models returned:", data);
            return;
        }

        const models = data.models.map(m => m.name.replace('models/', ''));

        let foundWorkingModel = false;
        for (const modelName of models) {
            if (!modelName.includes('vision') && !modelName.includes('embedding') && !modelName.includes('audio') && !modelName.includes('image')) {
                console.log(`Testing ${modelName}...`);
                try {
                    const model = genAI.getGenerativeModel({ model: modelName });
                    const result = await model.generateContent("reply 'hi' if you see this");
                    console.log(`✅ ${modelName} SUCCESS: ${result.response.text()}`);
                    foundWorkingModel = true;
                } catch (e) {
                    console.log(`❌ ${modelName} FAILED: ${e.message.split('\n')[0].substring(0, 100)}`);
                }
            }
        }

        if (!foundWorkingModel) {
            console.log("❌ NO WORKING TEXT MODELS FOUND FOR THIS API KEY.");
        }
    } catch (e) {
        console.error("Script failed:", e);
    }
}
test();
