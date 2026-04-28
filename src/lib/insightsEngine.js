/**
 * Smart Insights Engine
 * Auto-generates financial insights from portfolio & profile data (no AI required)
 */

export function generateLocalInsights(userProfile, riskProfile, portfolio, healthScore) {
    const insights = [];
    if (!userProfile || !portfolio) return insights;

    const monthly = parseFloat(userProfile.monthlyInvestment || 0);
    const income = parseFloat(userProfile.monthlyIncome || 0);
    const savings = parseFloat(userProfile.currentSavings || 0);
    const targetAmount = parseFloat(userProfile.targetAmount || 0);
    const horizon = parseInt(userProfile.timeHorizon || 10);
    const cur = userProfile.currency || 'INR';
    const finalValue = portfolio?.projection?.[portfolio?.projection?.length - 1]?.portfolioValue || 0;
    const totalContributed = portfolio?.projection?.[portfolio?.projection?.length - 1]?.totalContributed || 0;
    const savingsRate = income > 0 ? (monthly / income) * 100 : 0;
    const emergencyMonths = income > 0 ? savings / income : 0;
    const goalPct = targetAmount > 0 ? (finalValue / targetAmount) * 100 : 0;

    // — Savings Rate Insight
    if (savingsRate < 10) {
        insights.push({ type: 'warning', icon: '⚠️', title: 'Low Savings Rate', text: `You're investing ${savingsRate.toFixed(0)}% of monthly income. Financial experts recommend 20%+. Try increasing by ${cur} ${Math.round(income * 0.1).toLocaleString()} per month.` });
    } else if (savingsRate >= 30) {
        insights.push({ type: 'success', icon: '🎯', title: 'Excellent Savings Discipline', text: `Investing ${savingsRate.toFixed(0)}% of your income is outstanding! You're in the top tier of disciplined savers.` });
    } else {
        insights.push({ type: 'tip', icon: '💡', title: 'Boost Your Savings Rate', text: `At ${savingsRate.toFixed(0)}% savings rate, you're doing well. Targeting 25% could help you reach your goal ${Math.round(horizon * 0.15)} years sooner.` });
    }

    // — Emergency Fund Insight
    if (emergencyMonths < 3) {
        insights.push({ type: 'warning', icon: '🛡️', title: 'Emergency Fund Needed', text: `You have ${emergencyMonths.toFixed(1)} months of income as a buffer. Build a 6-month emergency fund (${cur} ${Math.round(income * 6).toLocaleString()}) before maximizing investments.` });
    } else if (emergencyMonths >= 6) {
        insights.push({ type: 'success', icon: '✅', title: 'Emergency Fund Secured', text: `With ${emergencyMonths.toFixed(1)} months of expenses saved, you have a solid financial safety net. You're free to invest aggressively.` });
    }

    // — Goal Alignment Insight
    if (goalPct >= 100) {
        insights.push({ type: 'success', icon: '🏆', title: 'Goal Achievable!', text: `Your current plan is projected to reach ${cur} ${Math.round(finalValue).toLocaleString()} — exceeding your target by ${Math.round(goalPct - 100)}%! Consider increasing your goal or reinvesting the surplus.` });
    } else if (goalPct >= 70) {
        insights.push({ type: 'opportunity', icon: '📈', title: 'Close to Goal', text: `You're on track for ${goalPct.toFixed(0)}% of your ${cur} ${targetAmount.toLocaleString()} goal. Increasing monthly SIP by ${cur} ${Math.round(monthly * 0.15).toLocaleString()} could bridge the gap.` });
    } else {
        insights.push({ type: 'warning', icon: '🎯', title: 'Goal Gap Detected', text: `Currently projected to reach ${goalPct.toFixed(0)}% of your target. Consider extending your horizon by ${Math.ceil((horizon * (100 - goalPct)) / 100)} years or increasing your monthly SIP.` });
    }

    // — Diversification Insight
    const assetCount = portfolio?.allocations?.length || 0;
    const stockPct = portfolio?.allocations?.find(a => a.id === 'stocks')?.percentage || 0;
    const equityTotal = (portfolio?.allocations?.filter(a => ['stocks', 'etf', 'crypto', 'emerging'].includes(a.id)) || []).reduce((s, a) => s + a.percentage, 0);

    if (equityTotal > 75 && riskProfile?.level !== 'aggressive') {
        insights.push({ type: 'warning', icon: '⚖️', title: 'High Equity Concentration', text: `Your portfolio is ${equityTotal}% in equities. For a ${riskProfile?.label} profile, consider adding bonds or gold to reduce volatility.` });
    } else if (assetCount >= 4) {
        insights.push({ type: 'success', icon: '🌐', title: 'Well Diversified', text: `With ${assetCount} asset classes, your portfolio has excellent diversification. This reduces single-asset risk significantly.` });
    }

    // — Compound Power Insight
    const gains = finalValue - totalContributed;
    if (gains > 0 && totalContributed > 0) {
        const gainMultiple = (gains / totalContributed * 100).toFixed(0);
        insights.push({ type: 'opportunity', icon: '💰', title: 'Compounding Power', text: `Over ${horizon} years, your ${cur} ${Math.round(totalContributed).toLocaleString()} invested is projected to generate ${cur} ${Math.round(gains).toLocaleString()} in returns — a ${gainMultiple}% gain purely from compounding.` });
    }

    // — Risk Age Insight
    const age = parseInt(userProfile.age || 30);
    const recommendedEquity = Math.max(20, 100 - age);
    const currentEquity = equityTotal;
    const diff = Math.abs(currentEquity - recommendedEquity);
    if (diff > 15) {
        insights.push({ type: 'tip', icon: '🧭', title: 'Age-Based Rebalancing', text: `The "100 minus age" rule suggests ${recommendedEquity}% equity at age ${age}. Your current equity exposure is ${currentEquity}% — ${currentEquity > recommendedEquity ? 'consider reducing gradually' : 'you have room to grow'}.` });
    }

    return insights.slice(0, 5); // Return top 5
}

/**
 * Calculate portfolio diversification score (0-100)
 */
export function getDiversificationScore(portfolio) {
    if (!portfolio?.allocations?.length) return 0;

    const allocs = portfolio.allocations;
    const count = allocs.length;
    const max = Math.max(...allocs.map(a => a.percentage));
    const categories = new Set();

    allocs.forEach(a => {
        if (['bonds', 'gold'].includes(a.id)) categories.add('defensive');
        else if (['etf', 'emerging'].includes(a.id)) categories.add('passive_equity');
        else if (a.id === 'stocks') categories.add('active_equity');
        else if (a.id === 'crypto') categories.add('alternative');
        else if (a.id === 'reits') categories.add('real_estate');
    });

    let score = 0;
    score += Math.min(40, count * 10); // Up to 40pts for count
    score += Math.min(30, categories.size * 10); // Up to 30pts for category variety
    score += Math.max(0, 30 - Math.max(0, max - 50)); // Deduct if one asset > 50%

    return Math.min(100, Math.max(0, score));
}

/**
 * Get portfolio rebalancing suggestions
 */
export function getRebalancingSuggestions(portfolio, riskProfile) {
    if (!portfolio?.allocations) return [];
    const suggestions = [];
    const target = portfolio.allocations;

    // Simulate drift (in a real app you'd track actual vs target)
    target.forEach(asset => {
        if (asset.percentage > 50) {
            suggestions.push({
                type: 'overweight',
                asset: asset.name,
                message: `${asset.name} at ${asset.percentage}% is heavily concentrated. Consider capping at 45% for better diversification.`,
            });
        }
    });

    if (suggestions.length === 0) {
        suggestions.push({
            type: 'balanced',
            asset: 'All Assets',
            message: 'Your portfolio looks well-balanced. Review allocations annually and rebalance if any asset drifts by more than 5%.',
        });
    }

    return suggestions;
}

/**
 * Generate upcoming financial events for the calendar
 */
export function generateFinancialEvents(userProfile, portfolio, schedule) {
    const events = [];
    if (!userProfile || !portfolio) return events;

    const today = new Date();
    const cur = userProfile.currency || 'INR';

    // SIP contribution events for next 3 months
    for (let m = 0; m < 3; m++) {
        const date = new Date(today.getFullYear(), today.getMonth() + m, 5);
        portfolio.allocations?.forEach(asset => {
            if (asset.monthlyAmount > 0) {
                events.push({
                    id: `sip-${m}-${asset.id}`,
                    date: date.toISOString().split('T')[0],
                    type: 'sip',
                    title: `${asset.name} SIP`,
                    amount: asset.monthlyAmount,
                    currency: cur,
                    color: asset.color,
                });
            }
        });

        // Monthly portfolio review reminder
        const reviewDate = new Date(today.getFullYear(), today.getMonth() + m, 28);
        events.push({
            id: `review-${m}`,
            date: reviewDate.toISOString().split('T')[0],
            type: 'review',
            title: 'Monthly Portfolio Review',
            amount: null,
            currency: cur,
            color: '#6366f1',
        });
    }

    // Annual milestones
    const yearEnd = new Date(today.getFullYear(), 11, 31);
    events.push({
        id: 'rebalance-annual',
        date: yearEnd.toISOString().split('T')[0],
        type: 'milestone',
        title: 'Annual Rebalancing Day',
        amount: null,
        currency: cur,
        color: '#f59e0b',
    });

    return events.sort((a, b) => new Date(a.date) - new Date(b.date));
}
