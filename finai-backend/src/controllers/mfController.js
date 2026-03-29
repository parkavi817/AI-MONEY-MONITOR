const { parseMutualFundStatement } = require('../services/parsing');
const { runMFXRayAgent } = require('../services/agents');
const MutualFundPortfolio = require('../models/MutualFundPortfolio');

const uploadMFStatement = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No PDF file provided.' });
        }

        const parsedData = await parseMutualFundStatement(req.file.buffer);
        res.json({ message: 'MF Statement parsed', extractedText: parsedData.rawText });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const analyzePortfolio = async (req, res) => {
    try {
        const userId = req.user.userId;
        const portfolioData = req.body; 

        const aiResponse = await runMFXRayAgent(JSON.stringify(portfolioData));

        // Create the MF Portfolio record
        const mfRecord = await MutualFundPortfolio.create({
            userId,
            parsedFrom: 'Manual',
            rebalancingPlan: JSON.stringify(aiResponse.suggestions)
        });

        res.json({
            message: 'Portfolio X-Ray completed',
            portfolioId: mfRecord._id,
            analysis: aiResponse
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

module.exports = { uploadMFStatement, analyzePortfolio };
