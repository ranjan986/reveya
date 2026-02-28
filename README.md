# Rayeva AI – Sustainable Commerce Systems

## Overview
Rayeva AI is a high-performance, full-stack platform designed to automate and optimize sustainable B2B commerce. This project implements four core AI modules to reduce manual effort, improve procurement strategies, and automate environmental impact reporting.

## 🎬 Demo Video

<video src="assets/demo.mp4" controls width="100%" style="border-radius:12px; max-width:900px;">
  Your browser does not support the video tag.
</video>

> 📌 A 3–5 minute walkthrough of the Rayeva AI platform features.

---

## 🚀 Implemented Modules

### 1. AI Auto-Category & Tag Generator
- **Functionality**: Automatically assigns primary categories, suggests sub-categories, and generates 5-10 SEO tags based on product data.
- **Persistence**: Classified products are stored in `db.json`.
- **Logic**: Logic-based fallback with simulated AI classification.

### 2. AI B2B Proposal Generator
- **Functionality**: Generates a sustainable product mix within a specified budget.
- **Output**: Detailed budget allocation, cost breakdown, and impact positioning summary.

### 3. AI Impact Reporting Generator
- **Functionality**: Estimates environmental benefits (Plastic Saved, Carbon Avoided) using logic-based estimation.
- **Key Feature**: Supports itemized order details and applies logistics carbon reductions for local sourcing.

### 4. AI WhatsApp Support Bot
- **Functionality**: Answers order status queries using "real" database data and handles return policy questions.
- **Escalation**: Automatically flags refund or high-priority complaints for human intervention.
- **Logging**: All AI conversations are logged for audit (Technical Requirement #4).

## 🏗️ Architecture
- **Frontend**: React (Vite) + Tailwind CSS + Lucide Icons + Recharts.
- **Backend**: Node.js + Express.
- **Storage**: `db.json` (File-based JSON storage for persistence).
- **Security**: Environment-based configuration via `.env`.

## 🧠 AI Prompt Design
The AI logic is designed with **Strict Rule Grounding**:
- **Categorization**: Uses a predefined list to ensure consistency.
- **Estimation**: Follows specific ESG rules (15g plastic/unit, 0.2kg CO2/recycled unit).
- **Contextual Support**: The WhatsApp bot is provided with order-specific data and return policies to ensure grounded, accurate responses.

## 🛠️ Setup Instructions
1. **Prerequisites**: Node.js installed.
2. **Installation**:
   ```bash
   # Install dependencies for both environments
   cd frontend && npm install
   cd ../backend && npm install
   ```
3. **Running the App**:
   - Start Backend: `node backend/server.js` (Port 5000)
   - Start Frontend: `npm run dev` (Port 5173)

---
*Developed for Rayeva – AI Systems Assignment.*
