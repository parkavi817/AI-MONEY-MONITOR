const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    passwordHash: { type: String, required: true },
    age: { type: Number },
    income: { type: Number },
    expenses: { type: Number },
    riskProfile: { type: String, enum: ['Conservative', 'Moderate', 'Aggressive'] }
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
