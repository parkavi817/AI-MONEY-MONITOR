const mongoose = require('mongoose');

const taxDataSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    regimeComparison: {
        oldRegimeTax: { type: Number },
        newRegimeTax: { type: Number },
        recommended: { type: String, enum: ['Old', 'New'] }
    },
    deductions: { type: Object }, // 80C, 80D, etc.
    missedOpportunities: [{ type: String }],
    hraBreakdown: {
        exempted: { type: Number },
        taxable: { type: Number }
    },
    recommendedInvestments: [{ type: String }]
}, { timestamps: true });

module.exports = mongoose.model('TaxData', taxDataSchema);
