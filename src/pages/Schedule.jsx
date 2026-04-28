import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useApp } from '@/context/AppContext';
import { generateSchedule } from '@/lib/scheduler';
import { allCurrencies } from '@/data/investmentData';
import { Calendar, ChevronDown, ChevronUp } from 'lucide-react';

function formatCurrency(amount, currency) {
    try {
        return new Intl.NumberFormat(undefined, { style: 'currency', currency, maximumFractionDigits: 0 }).format(amount);
    } catch {
        const sym = allCurrencies.find(c => c.code === currency)?.symbol || '$';
        return `${sym}${amount.toLocaleString()}`;
    }
}

export default function Schedule() {
    const { userProfile, portfolio } = useApp();
    const currency = userProfile?.currency || 'USD';
    const [expandedMonth, setExpandedMonth] = useState(1);
    const [showAll, setShowAll] = useState(false);

    const schedule = generateSchedule(
        parseFloat(userProfile?.monthlyInvestment || 0),
        portfolio?.allocations || [],
        parseInt(userProfile?.timeHorizon || 10)
    );

    const displayedSchedule = showAll ? schedule : schedule.slice(0, 12);

    const yearlyGroups = {};
    schedule.forEach(s => {
        if (!yearlyGroups[s.year]) yearlyGroups[s.year] = [];
        yearlyGroups[s.year].push(s);
    });

    const yearlyTotals = Object.entries(yearlyGroups).map(([year, months]) => ({
        year: parseInt(year),
        total: months.reduce((sum, m) => sum + m.totalAmount, 0),
        months: months.length,
    }));

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-white">Investment Schedule</h1>
                <p className="text-zinc-400 text-sm mt-1">Your month-by-month SIP plan with yearly step-up contributions</p>
            </div>

            {/* Yearly Summary */}
            <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-5">
                <h3 className="font-semibold text-zinc-200 mb-4 flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-amber-400" />
                    Yearly Investment Summary
                </h3>
                <div className="overflow-x-auto">
                    <div className="flex gap-3 pb-2 min-w-max">
                        {yearlyTotals.slice(0, 10).map(({ year, total }) => (
                            <div key={year} className="flex-shrink-0 w-28 bg-zinc-900 border border-zinc-800 rounded-xl p-3 text-center">
                                <p className="text-xs text-zinc-500 mb-1">Year {year}</p>
                                <p className="text-sm font-bold text-amber-400">{formatCurrency(total, currency)}</p>
                                <p className="text-xs text-zinc-600 mt-1">total</p>
                            </div>
                        ))}
                    </div>
                </div>
                <p className="text-xs text-zinc-600 mt-3">💡 Contributions increase by 5% each year (step-up SIP)</p>
            </div>

            {/* Monthly Schedule */}
            <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-5">
                <h3 className="font-semibold text-zinc-200 mb-4">Monthly Investment Plan</h3>
                <div className="space-y-2">
                    {displayedSchedule.map((month) => (
                        <div key={month.month} className="border border-zinc-800 rounded-xl overflow-hidden">
                            <button
                                className="w-full flex items-center justify-between p-4 hover:bg-zinc-900/50 transition-colors text-left"
                                onClick={() => setExpandedMonth(expandedMonth === month.month ? null : month.month)}
                            >
                                <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-lg bg-zinc-800 flex items-center justify-center text-xs font-bold text-zinc-400">
                                        M{month.month}
                                    </div>
                                    <div>
                                        <span className="text-sm font-medium text-zinc-200">Month {month.month}</span>
                                        <span className="text-xs text-zinc-500 ml-2">Year {month.year}</span>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <span className="font-bold text-amber-400">{formatCurrency(month.totalAmount, currency)}</span>
                                    {expandedMonth === month.month
                                        ? <ChevronUp className="h-4 w-4 text-zinc-500" />
                                        : <ChevronDown className="h-4 w-4 text-zinc-500" />}
                                </div>
                            </button>

                            {expandedMonth === month.month && (
                                <motion.div
                                    initial={{ height: 0, opacity: 0 }}
                                    animate={{ height: 'auto', opacity: 1 }}
                                    exit={{ height: 0, opacity: 0 }}
                                    transition={{ duration: 0.2 }}
                                    className="border-t border-zinc-800 bg-zinc-900/30"
                                >
                                    <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-2">
                                        {month.breakdown.map((item) => (
                                            <div key={item.assetId} className="flex items-center justify-between p-3 rounded-lg bg-zinc-900 border border-zinc-800">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-lg">{item.icon}</span>
                                                    <div>
                                                        <p className="text-xs font-medium text-zinc-300">{item.name}</p>
                                                        <p className="text-xs text-zinc-600">{item.percentage}%</p>
                                                    </div>
                                                </div>
                                                <span className="text-sm font-bold text-emerald-400">{formatCurrency(item.amount, currency)}</span>
                                            </div>
                                        ))}
                                    </div>
                                </motion.div>
                            )}
                        </div>
                    ))}
                </div>

                {schedule.length > 12 && (
                    <button
                        onClick={() => setShowAll(!showAll)}
                        className="w-full mt-4 py-2.5 rounded-xl border border-zinc-700 text-sm text-zinc-400 hover:text-zinc-200 hover:border-zinc-600 transition-all"
                    >
                        {showAll ? 'Show less' : `Show all ${schedule.length} months`}
                    </button>
                )}
            </div>
        </div>
    );
}
