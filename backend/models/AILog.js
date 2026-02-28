import mongoose from 'mongoose';

const aiLogSchema = new mongoose.Schema({
    id: { type: String, required: true, unique: true },
    module: String,
    timestamp: { type: Date, default: Date.now },
    prompt: mongoose.Schema.Types.Mixed,
    response: mongoose.Schema.Types.Mixed
}, { strict: false, timestamps: true });

const AILog = mongoose.model('AILog', aiLogSchema);
export default AILog;
