const mongoose = require('mongoose');

const coupleProfileSchema = new mongoose.Schema({
    partnerA: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    partnerB: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    combinedIncome: { type: Number },
    combinedGoals: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Goal' }],
    SIPSplit: {
        partnerA_share: { type: Number }, // Amount or percentage
        partnerB_share: { type: Number }
    },
    jointInsurance: { type: Boolean, default: false },
    consolidatedPlan: { type: Object }
}, { timestamps: true });

module.exports = mongoose.model('CoupleProfile', coupleProfileSchema);
