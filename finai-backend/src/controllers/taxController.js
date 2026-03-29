const { parseForm16 } = require('../services/parsing');
const { runTaxWizardAgent } = require('../services/agents');
const TaxData = require('../models/TaxData');

const uploadTaxDocument = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No PDF file provided.' });
        }

        const parsedData = await parseForm16(req.file.buffer);
        console.log('Parsed Form16 data:', parsedData);
        res.json({ 
            message: 'File parsed successfully', 
            extractedText: parsedData.rawText || parsedData.error || '', 
            structured: parsedData 
        });
    } catch (error) {
        console.error('Upload error:', error);
        res.status(500).json({ error: error.message });
    }
};

const calculateTax = async (req, res) => {
    try {
        const userId = req.user.userId;
        const taxInputData = req.body; // text or JSON details

        const aiResponse = await runTaxWizardAgent(taxInputData);

        const taxData = await TaxData.create({
            userId,
            regimeComparison: {
                oldRegimeTax: aiResponse.oldRegimeTax,
                newRegimeTax: aiResponse.newRegimeTax,
                recommended: aiResponse.recommended
            },
            missedOpportunities: aiResponse.missedDeductions || [],
            deductions: taxInputData.deductions || {}
        });

        res.json({
            message: 'Tax calculation completed.',
            taxId: taxData._id,
            analysis: aiResponse
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

module.exports = { uploadTaxDocument, calculateTax };
