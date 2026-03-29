const { runFirePlannerAgent } = require('../services/agents');
const Goal = require('../models/Goal');

const firePlan = async (req, res) => {
    try {
        const userId = req.user.userId;
        const { currentAge, retirementAge, monthlyExpenses, existingCorpus } = req.body;

        const aiResponse = await runFirePlannerAgent({
            currentAge,
            retirementAge,
            monthlyExpenses,
            existingCorpus
        });

        // Optionally save as a goal
        const targetDate = new Date();
        targetDate.setFullYear(targetDate.getFullYear() + (retirementAge - currentAge));
        const fireGoal = await Goal.create({
            userId,
            name: 'Retirement (FIRE)',
            targetAmount: aiResponse.requiredCorpus || 0,
            targetDate,
            monthlySIP: aiResponse.monthlySIP || 0
        });

        res.json({
            message: 'FIRE Plan generated logically.',
            goalId: fireGoal._id,
            plan: aiResponse
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

module.exports = { firePlan };
