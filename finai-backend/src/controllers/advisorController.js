const { runLifeEventAgent, runChatbotAgent } = require('../services/agents');
const LifeEventAdvice = require('../models/LifeEventAdvice');

const getAdvice = async (req, res) => {
    try {
        const userId = req.user.userId;
        const eventDetails = req.body; // { eventType: 'Marriage', details: {} }

        const aiResponse = await runLifeEventAgent(eventDetails);

        const adviceRecord = await LifeEventAdvice.create({
            userId,
            eventType: eventDetails.eventType,
            details: eventDetails.details,
            AIRecommendations: JSON.stringify(aiResponse)
        });

        res.json({
            message: 'Life event advice generated',
            adviceId: adviceRecord._id,
            advice: aiResponse
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const askChatbot = async (req, res) => {
    try {
        const { message } = req.body;
        if (!message) {
            return res.status(400).json({ error: 'Message is required' });
        }
        
        const aiResponse = await runChatbotAgent(message);
        
        res.json({
            reply: aiResponse.reply
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

module.exports = { getAdvice, askChatbot };
