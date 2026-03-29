const mongoose = require('mongoose');

const goalSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true },
    targetAmount: { type: Number, required: true },
    targetDate: { type: Date, required: true },
    currentProgress: { type: Number, default: 0 },
    monthlySIP: { type: Number, default: 0 },
    status: { type: String, enum: ['Active', 'Completed', 'Paused'], default: 'Active' }
}, { timestamps: true });

module.exports = mongoose.model('Goal', goalSchema);

