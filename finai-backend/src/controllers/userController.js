const User = require('../models/User');
const Goal = require('../models/Goal');
const Investment = require('../models/Investment');
const MoneyHealthScore = require('../models/MoneyHealthScore');
const { runDashboardInsightAgent } = require('../services/agents');

const getUserSummary = async (req, res) => {
    try {
        const userId = req.user.userId;

        const user = await User.findById(userId).select('-passwordHash') || null;
        const goals = await Goal.find({ userId }).lean() || [];
        const investments = await Investment.find({ userId }).lean() || [];
        const latestHealthScore = await MoneyHealthScore.findOne({ userId }).sort({ createdAt: -1 }).lean();

        const totalInvestments = investments.reduce((acc, inv) => acc + (inv.currentValue || 0), 0);

        res.json({
            user,
            overview: {
                totalGoals: goals.length,
                totalInvestments,
                healthScore: latestHealthScore ? latestHealthScore.totalScore : null
            }
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const getDashboardInsight = async (req, res) => {
    try {
        const userId = req.user.userId;
        const { question } = req.body;

        if (!question) {
            return res.status(400).json({ error: 'A question is required for insights' });
        }

        const user = await User.findById(userId).select('-passwordHash').lean() || {};
        const latestHealthScore = await MoneyHealthScore.findOne({ userId }).sort({ createdAt: -1 }).lean() || {};

        const contextPayload = {
            userQuestion: question,
            userProfile: {
                age: user.age || "Unknown",
                income: user.income || 0,
                riskProfile: user.riskProfile || "Moderate"
            },
            healthMetrics: latestHealthScore.sixDimensionScores || "Take the health assessment first for better personalized advice."
        };

        const aiResponse = await runDashboardInsightAgent(contextPayload);

        res.json({
            message: 'Dashboard Insight Generated',
            report: aiResponse.report
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

module.exports = { getUserSummary, getDashboardInsight };
