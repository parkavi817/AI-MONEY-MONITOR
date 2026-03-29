const xirr = require('xirr');

// Calculate SIP future value
const calculateSIPFutureValue = (monthlyInvestment, annualInterestRate, years) => {
    const n = 12; // Compounded monthly
    const r = annualInterestRate / 100 / n;
    const t = years * n;
    
    // FV = P * [ (1 + r)^t - 1 ] / r * (1 + r)
    const futureValue = monthlyInvestment * ( (Math.pow(1 + r, t) - 1) / r ) * (1 + r);
    return futureValue;
};

const calculateInflationAdjustedCost = (currentCost, inflationRate, years) => {
    return currentCost * Math.pow(1 + (inflationRate / 100), years);
};

// Calculate XIRR
const calculateXIRR = (transactions) => {
    // transactions: [{ amount: -1000, date: '2020-01-01' }, { amount: 1500, date: '2021-01-01' }]
    // negative amount = outflow (investment), positive = inflow (current value)
    try {
        // xirr expects array of objects with amount and when attributes.
        const formattedTxs = transactions.map(t => ({
            amount: t.amount,
            when: new Date(t.date)
        }));
        return xirr(formattedTxs) * 100; // Return as percentage
    } catch (err) {
        return null; // Might happen if no positive/negative mix
    }
};

const calculateExpenseRatioDrag = (expenseRatio, currentValue, years = 1) => {
    // simplified drag computation
    return currentValue * (expenseRatio / 100) * years;
};

const calculateHRA = (basicSalary, hraReceived, rentPaid, isMetro = true) => {
    // basicSalary, hraReceived, rentPaid should be annual values
    const rule1 = hraReceived;
    const rule2 = isMetro ? 0.5 * basicSalary : 0.4 * basicSalary;
    const rule3 = rentPaid - (0.1 * basicSalary);
    
    const exemptedHRA = Math.max(0, Math.min(rule1, rule2, rule3));
    const taxableHRA = Math.max(0, hraReceived - exemptedHRA);
    
    return { exemptedHRA, taxableHRA };
};

const calculateOldTaxRegime = (income) => {
    let tax = 0;
    let taxableIncome = income;
    
    if (taxableIncome <= 250000) return 0;
    
    if (taxableIncome > 1000000) {
        tax += (taxableIncome - 1000000) * 0.30;
        taxableIncome = 1000000;
    }
    if (taxableIncome > 500000) {
        tax += (taxableIncome - 500000) * 0.20;
        taxableIncome = 500000;
    }
    if (taxableIncome > 250000) {
        tax += (taxableIncome - 250000) * 0.05;
    }
    return tax;
};

const calculateNewTaxRegime = (income) => {
    let tax = 0;
    let taxableIncome = income;
    
    if (taxableIncome <= 300000) return 0;
    
    if (taxableIncome > 1500000) {
        tax += (taxableIncome - 1500000) * 0.30;
        taxableIncome = 1500000;
    }
    if (taxableIncome > 1200000) {
        tax += (taxableIncome - 1200000) * 0.20;
        taxableIncome = 1200000;
    }
    if (taxableIncome > 900000) {
        tax += (taxableIncome - 900000) * 0.15;
        taxableIncome = 900000;
    }
    if (taxableIncome > 600000) {
        tax += (taxableIncome - 600000) * 0.10;
        taxableIncome = 600000;
    }
    if (taxableIncome > 300000) {
        tax += (taxableIncome - 300000) * 0.05;
    }
    return tax;
};

module.exports = {
    calculateSIPFutureValue,
    calculateInflationAdjustedCost,
    calculateXIRR,
    calculateExpenseRatioDrag,
    calculateHRA,
    calculateOldTaxRegime,
    calculateNewTaxRegime
};
