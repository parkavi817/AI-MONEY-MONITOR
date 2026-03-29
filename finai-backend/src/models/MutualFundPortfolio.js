const mongoose = require('mongoose');

const fundSchema = new mongoose.Schema({
    schemeName: { type: String, required: true },
    ISIN: { type: String },
    units: { type: Number, required: true },
    currentValue: { type: Number },
    purchaseHistory: [{
        date: { type: Date },
        amount: { type: Number },
        units: { type: Number }
    }]
}, { _id: false });

const mutualFundPortfolioSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    parsedFrom: { type: String, enum: ['CAMS', 'KFintech', 'Manual'], default: 'Manual' },
    funds: [fundSchema],
    overlapMatrix: { type: Object }, // JSON object holding crossover percentages
    XIRR: { type: Number },
    expenseRatioDrag: { type: Number },
    rebalancingPlan: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('MutualFundPortfolio', mutualFundPortfolioSchema);
