import mongoose from 'mongoose';

const chatSchema = new mongoose.Schema({
    id: { type: String, required: true, unique: true },
    fromURI: String,
    message: String,
    intent: String,
    confidence: Number,
    escalated: Boolean,
    botResponse: String,
    timestamp: { type: Date, default: Date.now },
}, { strict: false, timestamps: true });

const Chat = mongoose.model('Chat', chatSchema);
export default Chat;
