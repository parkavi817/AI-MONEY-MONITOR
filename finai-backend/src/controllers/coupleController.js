const { runCouplePlannerAgent } = require('../services/agents');
const CoupleProfile = require('../models/CoupleProfile');
const User = require('../models/User');

const couplePlan = async (req, res) => {
    try {
        // Assume req.user.userId is partnerA
        const partnerAId = req.user.userId;
        const { partnerBEmail, combinedGoals, jointInsurance } = req.body;

        const partnerB = await User.findOne({ email: partnerBEmail });
        if (!partnerB) {
            return res.status(404).json({ message: 'Partner not found with that email' });
        }

        const coupleDetails = {
            partnerA: partnerAId,
            partnerB: partnerB._id,
            combinedGoals,
            jointInsurance
        };

        const aiResponse = await runCouplePlannerAgent(coupleDetails);

        const profileRecord = await CoupleProfile.create({
            partnerA: partnerAId,
            partnerB: partnerB._id,
            SIPSplit: {
                partnerA_share: aiResponse.partnerASharePercent,
                partnerB_share: aiResponse.partnerBSharePercent
            },
            jointInsurance,
            consolidatedPlan: aiResponse.jointActionPlan
        });

        res.json({
            message: 'Couple plan created successfully',
            profileId: profileRecord._id,
            plan: aiResponse
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

module.exports = { couplePlan };
