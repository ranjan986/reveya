import AILog from '../models/AILog.js';

export const logAIAction = async (module, prompt, response) => {
    try {
        const logEntry = new AILog({
            id: `LOG-${Date.now()}`,
            module,
            prompt,
            response
        });
        await logEntry.save();
        console.log(`[AI LOG] ${module}: Recorded at ${logEntry.timestamp}`);
    } catch (err) {
        console.error(`[AI LOG ERROR] failed to save log for ${module}`, err);
    }
};
