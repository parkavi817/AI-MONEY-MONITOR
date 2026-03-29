const mongoose = require('mongoose');

const moneyHealthScoreSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    sixDimensionScores: {
        savings: { type: Number, default: 0 },
        debt: { type: Number, default: 0 },
        emergency: { type: Number, default: 0 },
        insurance: { type: Number, default: 0 },
        investments: { type: Number, default: 0 },
        goals: { type: Number, default: 0 }
    },
    totalScore: { type: Number, default: 0 },
    summaryReport: { type: String }
}, { timestamps: true });

// Note: Prompt mentions categoryScores in the endpoint list but sixDimensionScores in the schema list.
// We align with sixDimensionScores.

module.exports = mongoose.model('MoneyHealthScore', moneyHealthScoreSchema);
