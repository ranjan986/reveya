import mongoose from 'mongoose';

const orderSchema = new mongoose.Schema({
    id: { type: String, required: true, unique: true }
}, { strict: false, timestamps: true });

// Note: Using strict: false to allow both standard Orders and B2B Proposals 
// which share the same 'orders' array in the legacy db.json

const Order = mongoose.model('Order', orderSchema);
export default Order;
