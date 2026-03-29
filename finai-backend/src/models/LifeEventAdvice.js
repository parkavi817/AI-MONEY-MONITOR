const mongoose = require('mongoose');

const lifeEventAdviceSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    eventType: { type: String, required: true }, // e.g., Marriage, Childbirth, Job Loss
    details: { type: Object }, // JSON containing event-specific info
    AIRecommendations: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('LifeEventAdvice', lifeEventAdviceSchema);
