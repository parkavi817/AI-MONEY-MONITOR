const express = require('express');
const router = express.Router();
const upload = require('../middlewares/upload');
const { authMiddleware } = require('../middlewares/authMiddleware');

const { firePlan } = require('../controllers/fireController');
const { uploadTaxDocument, calculateTax } = require('../controllers/taxController');
const { uploadMFStatement, analyzePortfolio } = require('../controllers/mfController');
const { getHealthScore } = require('../controllers/healthController');
const { getAdvice, askChatbot } = require('../controllers/advisorController');
const { couplePlan } = require('../controllers/coupleController');
const { getUserSummary, getDashboardInsight } = require('../controllers/userController');

// All routes here are protected
router.use(authMiddleware);

// A. FIRE Planner
router.post('/fire/plan', firePlan);

// B. Tax Wizard
router.post('/tax/upload', upload.single('document'), uploadTaxDocument);
router.post('/tax/calculate', calculateTax);

// C. Mutual Fund X-Ray
router.post('/mf/upload', upload.single('statement'), uploadMFStatement);
router.post('/mf/analyze', analyzePortfolio);

// D. Money Health Score
router.post('/health/score', getHealthScore);

// E. Life Event Advisor
router.post('/advisor/life-event', getAdvice);

// F. Couples Planner
router.post('/couple/plan', couplePlan);

// G. Dashboard Overview
router.get('/user/summary', getUserSummary);
router.post('/user/insight', getDashboardInsight);

// H. Chatbot
router.post('/chat/ask', askChatbot);

module.exports = router;
