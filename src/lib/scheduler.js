/**
 * Generate monthly SIP schedule for an investment horizon
 */
export function generateSchedule(monthlyCapacity, allocations, years, annualGrowthRate = 5) {
    const months = Math.min(years * 12, 36); // show first 3 years max for display
    const schedule = [];
    let currentMonthly = monthlyCapacity;

    for (let month = 1; month <= months; month++) {
        if (month > 1 && (month - 1) % 12 === 0) {
            currentMonthly *= (1 + annualGrowthRate / 100);
        }

        const breakdown = allocations
            .filter((a) => a.percentage > 0)
            .map((a) => ({
                assetId: a.id,
                name: a.name,
                icon: a.icon,
                percentage: a.percentage,
                amount: Math.round((currentMonthly * a.percentage) / 100),
            }));

        schedule.push({
            month,
            year: Math.ceil(month / 12),
            totalAmount: Math.round(currentMonthly),
            breakdown,
        });
    }

    return schedule;
}

/**
 * Calculate yearly totals from schedule
 */
export function getYearlyTotals(schedule) {
    const yearly = {};
    schedule.forEach((s) => {
        if (!yearly[s.year]) yearly[s.year] = 0;
        yearly[s.year] += s.totalAmount;
    });
    return Object.entries(yearly).map(([year, total]) => ({ year: parseInt(year), total }));
}
