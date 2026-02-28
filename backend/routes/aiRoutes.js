import express from 'express';
import { classifyProduct } from '../controllers/classifyController.js';
import { createProposal } from '../controllers/proposalController.js';
import { getImpactEstimation } from '../controllers/impactController.js';
import { handleChat } from '../controllers/chatController.js';
import { getStats } from '../controllers/statsController.js';
import { twilioWebhook } from '../controllers/whatsappController.js';

const router = express.Router();

router.get('/stats', getStats);
router.post('/classify', classifyProduct);
router.post('/propose', createProposal);
router.post('/impact', getImpactEstimation);
router.post('/chat', handleChat);
router.post('/whatsapp', twilioWebhook);

export default router;
