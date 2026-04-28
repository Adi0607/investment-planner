/**
 * In-App Smart Notification Engine
 * Generates contextual alerts based on user profile & portfolio
 */

/**
 * Generate smart notifications from user data
 * @returns {Array} notifications with id, type, title, message, icon, timestamp
 */
export function generateNotifications(userProfile, portfolio, riskProfile) {
    if (!userProfile) return [];

    const now = new Date();
    const notifs = [];

    const monthly = parseFloat(userProfile.monthlyInvestment || 0);
    const income = parseFloat(userProfile.monthlyIncome || 0);
    const savings = parseFloat(userProfile.currentSavings || 0);
    const targetAmount = parseFloat(userProfile.targetAmount || 0);
    const horizon = parseInt(userProfile.timeHorizon || 10);
    const cur = userProfile.currency || 'INR';

    const last = portfolio?.projection?.[portfolio?.projection?.length - 1];
    const projectedValue = last?.portfolioValue || 0;
    const totalContributed = last?.totalContributed || 0;
    const goalPct = targetAmount > 0 ? (projectedValue / targetAmount) * 100 : 0;
    const emergencyMonths = income > 0 ? savings / income : 0;
    const savingsRate = income > 0 ? (monthly / income) * 100 : 0;

    // — SIP date reminder (day 1-5 of month)
    const dayOfMonth = now.getDate();
    if (dayOfMonth <= 5) {
        notifs.push({
            id: 'sip_reminder',
            type: 'info',
            icon: '📅',
            title: 'SIP Date This Week',
            message: `Your monthly SIP of ${cur} ${monthly.toLocaleString()} is due. Make sure your account is funded!`,
            timestamp: now.toISOString(),
            read: false,
        });
    }

    // — Goal milestone notifications
    if (goalPct >= 100) {
        notifs.push({
            id: 'goal_achieved',
            type: 'success',
            icon: '🏆',
            title: 'Goal Target Met!',
            message: `Your current plan projects ${cur} ${Math.round(projectedValue).toLocaleString()}, exceeding your ${cur} ${Math.round(targetAmount).toLocaleString()} goal!`,
            timestamp: now.toISOString(),
            read: false,
        });
    } else if (goalPct >= 80) {
        notifs.push({
            id: 'goal_close',
            type: 'success',
            icon: '🎯',
            title: 'Almost at Your Goal!',
            message: `You're tracking ${goalPct.toFixed(0)}% of your target. A small SIP boost could get you there!`,
            timestamp: now.toISOString(),
            read: false,
        });
    } else if (goalPct < 60) {
        notifs.push({
            id: 'goal_gap',
            type: 'warning',
            icon: '⚠️',
            title: 'Goal Gap Detected',
            message: `You're only projected to reach ${goalPct.toFixed(0)}% of your target. Consider increasing your SIP or extending your horizon.`,
            timestamp: now.toISOString(),
            read: false,
        });
    }

    // — Emergency fund alert
    if (emergencyMonths < 3) {
        notifs.push({
            id: 'emergency_fund',
            type: 'warning',
            icon: '🛡️',
            title: 'Low Emergency Fund',
            message: `You have ${emergencyMonths.toFixed(1)} months of expenses saved. Build a 6-month buffer (${cur} ${Math.round(income * 6).toLocaleString()}) before maximizing SIP.`,
            timestamp: now.toISOString(),
            read: false,
        });
    }

    // — Savings rate tip
    if (savingsRate > 0 && savingsRate < 15) {
        notifs.push({
            id: 'low_savings_rate',
            type: 'tip',
            icon: '💡',
            title: 'Savings Rate Opportunity',
            message: `At ${savingsRate.toFixed(0)}% savings rate, you're below the 20% benchmark. Even ${cur} ${Math.round(income * 0.05).toLocaleString()} more/month compounded over ${horizon}yrs makes a big difference.`,
            timestamp: now.toISOString(),
            read: false,
        });
    }

    // — Rebalancing reminder (annual ~Dec or quarterly)
    const month = now.getMonth();
    if (month === 11 || month === 2 || month === 5 || month === 8) {
        notifs.push({
            id: 'rebalance_reminder',
            type: 'info',
            icon: '⚖️',
            title: 'Portfolio Review Time',
            message: 'This quarter is a good time to review your portfolio allocations and rebalance if any asset has drifted more than 5% from target.',
            timestamp: now.toISOString(),
            read: false,
        });
    }

    // — Compounding milestone
    if (projectedValue > 0 && totalContributed > 0) {
        const gainRatio = (projectedValue - totalContributed) / totalContributed;
        if (gainRatio >= 1) {
            notifs.push({
                id: 'compound_power',
                type: 'success',
                icon: '📈',
                title: 'Compounding Milestone!',
                message: `Your returns (${cur} ${Math.round(projectedValue - totalContributed).toLocaleString()}) are projected to exceed your total contributions — the power of compounding is working!`,
                timestamp: now.toISOString(),
                read: false,
            });
        }
    }

    // Deduplicate by id, cap at 6
    const seen = new Set();
    return notifs.filter((n) => {
        if (seen.has(n.id)) return false;
        seen.add(n.id);
        return true;
    }).slice(0, 6);
}
