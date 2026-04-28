/**
 * Achievement / Badge System
 * Evaluates user profile & portfolio against milestone conditions
 */

export const ACHIEVEMENTS = [
    {
        id: 'first_step',
        icon: '🚀',
        title: 'First Step',
        desc: 'Completed your financial profile',
        color: '#6366f1',
        check: (u) => !!u?.name && !!u?.monthlyInvestment,
    },
    {
        id: 'sip_warrior',
        icon: '⚔️',
        title: 'SIP Warrior',
        desc: 'Monthly SIP commitment above ₹5,000',
        color: '#f59e0b',
        check: (u) => parseFloat(u?.monthlyInvestment || 0) >= 5000,
    },
    {
        id: 'safety_net_pro',
        icon: '🛡️',
        title: 'Safety Net Pro',
        desc: 'Emergency fund covers 6+ months',
        color: '#10b981',
        check: (u) => {
            const months = parseFloat(u?.monthlyIncome || 0) > 0
                ? parseFloat(u?.currentSavings || 0) / parseFloat(u?.monthlyIncome || 1)
                : 0;
            return months >= 6;
        },
    },
    {
        id: 'compound_king',
        icon: '👑',
        title: 'Compound King',
        desc: 'Projected gains exceed total contributions',
        color: '#ec4899',
        check: (u, p) => {
            const last = p?.projection?.[p.projection.length - 1];
            return last && (last.portfolioValue - last.totalContributed) > last.totalContributed;
        },
    },
    {
        id: 'goal_crusher',
        icon: '🏆',
        title: 'Goal Crusher',
        desc: 'Portfolio projected to exceed your target',
        color: '#f59e0b',
        check: (u, p) => {
            const last = p?.projection?.[p.projection.length - 1];
            return last && u?.targetAmount > 0 && last.portfolioValue >= parseFloat(u.targetAmount);
        },
    },
    {
        id: 'diversifier',
        icon: '🌍',
        title: 'Master Diversifier',
        desc: 'Portfolio spans 4+ asset classes',
        color: '#14b8a6',
        check: (u, p) => (p?.allocations?.length || 0) >= 4,
    },
    {
        id: 'long_game',
        icon: '🕰️',
        title: 'Long Game Player',
        desc: 'Investment horizon of 15+ years',
        color: '#8b5cf6',
        check: (u) => parseInt(u?.timeHorizon || 0) >= 15,
    },
    {
        id: 'high_saver',
        icon: '💎',
        title: 'Elite Saver',
        desc: 'Saving 30%+ of monthly income',
        color: '#06b6d4',
        check: (u) => {
            const income = parseFloat(u?.monthlyIncome || 0);
            const sip = parseFloat(u?.monthlyInvestment || 0);
            return income > 0 && (sip / income) >= 0.30;
        },
    },
    {
        id: 'million_dollar',
        icon: '💰',
        title: 'Millionaire Mindset',
        desc: 'Projected portfolio value ≥ 10 Lakh / $1M',
        color: '#f59e0b',
        check: (u, p) => {
            const last = p?.projection?.[p.projection.length - 1];
            return last && last.portfolioValue >= 1000000;
        },
    },
    {
        id: 'risk_profile_set',
        icon: '🎯',
        title: 'Risk Profiled',
        desc: 'Completed the risk assessment',
        color: '#ef4444',
        check: (u, p, r) => !!r?.level,
    },
];

/**
 * Evaluate which achievements the user has unlocked
 */
export function evaluateAchievements(userProfile, portfolio, riskProfile) {
    if (!userProfile) return { unlocked: [], locked: ACHIEVEMENTS };

    const unlocked = [];
    const locked = [];

    ACHIEVEMENTS.forEach((ach) => {
        if (ach.check(userProfile, portfolio, riskProfile)) {
            unlocked.push(ach);
        } else {
            locked.push(ach);
        }
    });

    return { unlocked, locked };
}

/**
 * Get newly unlocked achievements by comparing to previously saved list
 */
export function getNewlyUnlocked(currentUnlocked, previousIds) {
    return currentUnlocked.filter((a) => !previousIds.includes(a.id));
}
