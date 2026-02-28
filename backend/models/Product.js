import mongoose from 'mongoose';

const productSchema = new mongoose.Schema({
    id: { type: String, required: true, unique: true }
}, { strict: false, timestamps: true });

const Product = mongoose.model('Product', productSchema);
export default Product;
