const mongoose = require('mongoose');

const investmentSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true },
    type: { type: String, enum: ['MF', 'Stock', 'FD', 'RealEstate'], required: true },
    currentValue: { type: Number, required: true },
    investedAmount: { type: Number, default: 0 },
    monthlyContribution: { type: Number, default: 0 },
    riskLevel: { type: String, enum: ['Low', 'Medium', 'High'], default: 'Medium' }
}, { timestamps: true });

module.exports = mongoose.model('Investment', investmentSchema);

