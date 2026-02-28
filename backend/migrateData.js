import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import connectDB from './config/dbConnect.js';
import mongoose from 'mongoose';

// Models
import User from './models/User.js';
import Product from './models/Product.js';
import Order from './models/Order.js';
import Chat from './models/Chat.js';
import AILog from './models/AILog.js';
import ImpactReport from './models/ImpactReport.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_PATH = path.resolve(__dirname, 'db.json');

const migrateData = async () => {
    try {
        await connectDB();
        console.log('Connected to MongoDB for migration...');

        if (!fs.existsSync(DB_PATH)) {
            console.log('db.json not found, skipping migration.');
            process.exit(0);
        }

        const data = JSON.parse(fs.readFileSync(DB_PATH, 'utf-8'));

        console.log('Clearing existing collections...');
        await User.deleteMany();
        await Product.deleteMany();
        await Order.deleteMany();
        await Chat.deleteMany();
        await AILog.deleteMany();
        await ImpactReport.deleteMany();

        console.log('Migrating Products...');
        if (data.products && data.products.length > 0) {
            await Product.insertMany(data.products.map(p => ({ ...p, id: p.id || `PROD-${Math.random()}` })));
        }

        console.log('Migrating Orders...');
        if (data.orders && data.orders.length > 0) {
            await Order.insertMany(data.orders.map(o => ({ ...o, id: o.id || `ORD-${Math.random()}` })));
        }

        console.log('Migrating AI Logs...');
        if (data.ai_logs && data.ai_logs.length > 0) {
            await AILog.insertMany(data.ai_logs.map(log => ({ ...log, id: log.id || `LOG-${Math.random()}` })));
        }

        console.log('Migrating Chats...');
        if (data.chats && data.chats.length > 0) {
            await Chat.insertMany(data.chats.map(c => ({ ...c, id: c.id || `CHAT-${Math.random()}` })));
        }

        console.log('Migrating Users...');
        if (data.users && data.users.length > 0) {
            await User.insertMany(data.users.map(u => ({ ...u, id: u.id || `USR-${Math.random()}` })));
        }

        console.log('Migrating Impact Reports...');
        if (data.impactReports && data.impactReports.length > 0) {
            await ImpactReport.insertMany(data.impactReports.map(ir => ({ ...ir, id: ir.id || `IMP-${Math.random()}` })));
        }

        console.log('Migration Completed Successfully!');
        process.exit(0);
    } catch (error) {
        console.error('Migration failed:', error);
        process.exit(1);
    }
};

migrateData();
