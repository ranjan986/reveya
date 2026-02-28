import mongoose from 'mongoose';

const impactReportSchema = new mongoose.Schema({
    id: { type: String, unique: true, sparse: true }
}, { strict: false, timestamps: true });

const ImpactReport = mongoose.model('ImpactReport', impactReportSchema);
export default ImpactReport;
