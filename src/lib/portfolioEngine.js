import { assetClasses, portfolioProfiles } from '@/data/investmentData';

/**
 * Generate portfolio allocation details from risk level
 */
export function generatePortfolio(riskLevel) {
    const profile = portfolioProfiles[riskLevel];
    if (!profile) return null;

    const allocations = profile.allocations.map((alloc) => {
        const asset = assetClasses.find((a) => a.id === alloc.assetId);
        return {
            ...asset,
            percentage: alloc.percentage,
            monthlyAmount: 0, // calculated per user's capacity
        };
    });

    return {
        riskLevel,
        profile,
        allocations,
        expectedReturn: profile.expectedReturn,
    };
}

/**
 * Generate monthly investment breakdown for each asset
 * @param {number} monthlyCapacity - total amount to invest monthly
 * @param {Array} allocations - portfolio allocations with percentage
 * @returns {Array} allocations with monthlyAmount
 */
export function calculateMonthlyAllocations(monthlyCapacity, allocations) {
    return allocations.map((alloc) => ({
        ...alloc,
        monthlyAmount: (monthlyCapacity * alloc.percentage) / 100,
    }));
}

/**
 * Project portfolio growth over years using compound interest formula
 * @param {number} monthlyInvestment
 * @param {number} annualReturnRate - e.g. 8.5 for 8.5%
 * @param {number} years
 * @param {number} annualGrowthRate - yearly increase in SIP % (default 5%)
 * @returns {Array} yearly projections
 */
export function projectPortfolioGrowth(monthlyInvestment, annualReturnRate, years, annualGrowthRate = 0) {
    // Safety caps to prevent overflow
    const safeYears = Math.min(Math.max(1, Math.round(Number(years) || 10)), 50);
    const safeMonthly = Math.max(0, Number(monthlyInvestment) || 0);
    const safeRate = Math.min(30, Math.max(0, Number(annualReturnRate) || 8));
    const safeGrowth = Math.min(10, Math.max(0, Number(annualGrowthRate) || 0));

    const monthlyRate = safeRate / 100 / 12;
    let totalContributed = 0;
    let portfolioValue = 0;
    let currentMonthly = safeMonthly;
    const projections = [];

    for (let year = 1; year <= safeYears; year++) {
        for (let month = 0; month < 12; month++) {
            portfolioValue = (portfolioValue + currentMonthly) * (1 + monthlyRate);
            totalContributed += currentMonthly;
        }

        // Safety: stop if value becomes non-finite
        if (!Number.isFinite(portfolioValue) || portfolioValue > 1e15) {
            portfolioValue = 1e15;
        }

        projections.push({
            year,
            portfolioValue: Math.round(portfolioValue),
            totalContributed: Math.round(totalContributed),
            gains: Math.round(portfolioValue - totalContributed),
        });

        // Optional SIP step-up (only if explicitly requested)
        if (safeGrowth > 0) {
            currentMonthly *= (1 + safeGrowth / 100);
        }
    }

    return projections;
}

/**
 * Calculate goal achievement probability
 */
export function calculateGoalProbability(projectedValue, targetAmount) {
    if (!targetAmount || targetAmount <= 0) return null;
    const ratio = projectedValue / targetAmount;
    if (ratio >= 1.2) return { probability: 95, status: 'excellent' };
    if (ratio >= 1.0) return { probability: 80, status: 'good' };
    if (ratio >= 0.8) return { probability: 60, status: 'moderate' };
    if (ratio >= 0.5) return { probability: 35, status: 'low' };
    return { probability: 15, status: 'poor' };
}

/**
 * Generate all three risk profiles for comparison
 */
export function generateAllProfiles(monthlyInvestment, years) {
    const levels = ['conservative', 'moderate', 'aggressive'];
    return levels.map((level) => {
        const portfolio = generatePortfolio(level);
        const projection = projectPortfolioGrowth(monthlyInvestment, portfolio.expectedReturn.avg, years);
        const finalValue = projection[projection.length - 1]?.portfolioValue || 0;
        const totalContributed = projection[projection.length - 1]?.totalContributed || 0;

        return {
            level,
            label: portfolio.profile.label,
            color: portfolio.profile.color,
            gradient: portfolio.profile.gradient,
            description: portfolio.profile.description,
            expectedReturn: portfolio.expectedReturn,
            finalProjectedValue: finalValue,
            totalContributed,
            totalGains: finalValue - totalContributed,
            projection,
            allocations: portfolio.allocations,
        };
    });
}
