import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';
dotenv.config();

async function listAllModels() {
    try {
        const apiKey = process.env.GEMINI_API_KEY;
        console.log("Using Key length:", apiKey.length);
        const genAI = new GoogleGenerativeAI(apiKey);
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`);
        const data = await response.json();
        console.log("Models:", data.models.map(m => m.name));
    } catch (e) {
        console.error(e);
    }
}
listAllModels();
