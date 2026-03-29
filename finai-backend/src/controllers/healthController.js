const { runMoneyHealthAgent } = require('../services/agents');
const MoneyHealthScore = require('../models/MoneyHealthScore');
const Investment = require('../models/Investment');
const Goal = require('../models/Goal');

const getHealthScore = async (req, res) => {
    try {
        const userId = req.user.userId;
        const { answers, investments, goals } = req.body; 

        // 1. Sync Investments
        if (Array.isArray(investments)) {
            await Investment.deleteMany({ userId });
            const invDocs = investments.map(inv => ({ ...inv, userId }));
            if (invDocs.length > 0) await Investment.insertMany(invDocs);
        }

        // 2. Sync Goals
        if (Array.isArray(goals)) {
            await Goal.deleteMany({ userId });
            const goalDocs = goals.map(g => ({ ...g, userId }));
            if (goalDocs.length > 0) await Goal.insertMany(goalDocs);
        }

        // 3. Compute AI Health using combined payload
        const aiResponse = await runMoneyHealthAgent({ answers, investments, goals });

        const healthRecord = await MoneyHealthScore.create({
            userId,
            sixDimensionScores: {
                savings: aiResponse.savings,
                debt: aiResponse.debt,
                emergency: aiResponse.emergency,
                insurance: aiResponse.insurance,
                investments: aiResponse.investments,
                goals: aiResponse.goals
            },
            totalScore: aiResponse.totalScore,
            summaryReport: aiResponse.summary
        });

        res.json({
            message: 'Money health score calculated and portfolio Synced!',
            recordId: healthRecord._id,
            score: aiResponse
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

module.exports = { getHealthScore };
