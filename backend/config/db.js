import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_PATH = path.resolve(__dirname, '../db.json');

export const getDB = () => JSON.parse(fs.readFileSync(DB_PATH, 'utf-8'));
export const saveDB = (data) => fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
