/**
 * Calculate a Financial Health Score (0–100) based on user profile
 */
export function calculateFinancialHealthScore(userProfile, riskProfile, portfolio) {
    if (!userProfile) return null;

    let score = 0;
    const details = [];

    // 1. Emergency fund check (savings vs monthly income)
    const monthlyIncome = parseFloat(userProfile.monthlyIncome || 0);
    const savings = parseFloat(userProfile.currentSavings || 0);
    const emergencyMonths = monthlyIncome > 0 ? savings / monthlyIncome : 0;
    if (emergencyMonths >= 6) {
        score += 20;
        details.push({ label: 'Emergency Fund', status: 'Excellent', points: 20, desc: `${emergencyMonths.toFixed(1)} months of expenses covered` });
    } else if (emergencyMonths >= 3) {
        score += 12;
        details.push({ label: 'Emergency Fund', status: 'Good', points: 12, desc: `${emergencyMonths.toFixed(1)} months covered — aim for 6+` });
    } else {
        score += 4;
        details.push({ label: 'Emergency Fund', status: 'Needs Work', points: 4, desc: `Only ${emergencyMonths.toFixed(1)} months — build this up first` });
    }

    // 2. Savings rate (monthly investment / monthly income)
    const monthlyInvestment = parseFloat(userProfile.monthlyInvestment || 0);
    const savingsRate = monthlyIncome > 0 ? (monthlyInvestment / monthlyIncome) * 100 : 0;
    if (savingsRate >= 30) {
        score += 25;
        details.push({ label: 'Savings Rate', status: 'Excellent', points: 25, desc: `${savingsRate.toFixed(0)}% — outstanding discipline` });
    } else if (savingsRate >= 20) {
        score += 18;
        details.push({ label: 'Savings Rate', status: 'Good', points: 18, desc: `${savingsRate.toFixed(0)}% — well above average` });
    } else if (savingsRate >= 10) {
        score += 10;
        details.push({ label: 'Savings Rate', status: 'Fair', points: 10, desc: `${savingsRate.toFixed(0)}% — try to reach 20%` });
    } else {
        score += 3;
        details.push({ label: 'Savings Rate', status: 'Needs Work', points: 3, desc: `${savingsRate.toFixed(0)}% — aim for at least 10%` });
    }

    // 3. Investment with goal alignment
    const timeHorizon = parseInt(userProfile.timeHorizon || 0);
    const targetAmount = parseFloat(userProfile.targetAmount || 0);
    const finalProjected = portfolio?.projection?.[portfolio.projection.length - 1]?.portfolioValue || 0;
    if (targetAmount > 0 && finalProjected >= targetAmount) {
        score += 25;
        details.push({ label: 'Goal Alignment', status: 'On Track', points: 25, desc: 'Current plan covers your financial goal' });
    } else if (targetAmount > 0 && finalProjected >= targetAmount * 0.7) {
        score += 15;
        details.push({ label: 'Goal Alignment', status: 'Partial', points: 15, desc: 'Plan covers 70%+ of your goal — consider increasing SIP' });
    } else {
        score += 5;
        details.push({ label: 'Goal Alignment', status: 'Needs Adjustment', points: 5, desc: 'Increase monthly investment to meet your goal' });
    }

    // 4. Diversification (based on number of assets in portfolio)
    const assetCount = portfolio?.allocations?.length || 0;
    if (assetCount >= 4) {
        score += 15;
        details.push({ label: 'Diversification', status: 'Excellent', points: 15, desc: `${assetCount} asset classes — well diversified` });
    } else if (assetCount >= 3) {
        score += 10;
        details.push({ label: 'Diversification', status: 'Good', points: 10, desc: `${assetCount} asset classes — decent spread` });
    } else {
        score += 4;
        details.push({ label: 'Diversification', status: 'Low', points: 4, desc: 'Consider adding more asset classes' });
    }

    // 5. Time horizon bonus
    if (timeHorizon >= 10) {
        score += 15;
        details.push({ label: 'Investment Horizon', status: 'Long-term', points: 15, desc: `${timeHorizon} years — compounding works in your favor` });
    } else if (timeHorizon >= 5) {
        score += 8;
        details.push({ label: 'Investment Horizon', status: 'Medium-term', points: 8, desc: `${timeHorizon} years — reasonable horizon` });
    } else {
        score += 3;
        details.push({ label: 'Investment Horizon', status: 'Short-term', points: 3, desc: `${timeHorizon} years — consider extending for better returns` });
    }

    const grade =
        score >= 80 ? { label: 'Excellent', color: '#10b981' } :
            score >= 65 ? { label: 'Good', color: '#6366f1' } :
                score >= 45 ? { label: 'Fair', color: '#f59e0b' } :
                    { label: 'Needs Improvement', color: '#ef4444' };

    return { score, grade, details };
}
