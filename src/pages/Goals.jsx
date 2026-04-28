import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useApp, VIEWS } from '@/context/AppContext';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Target, TrendingUp, Clock, Plus, Edit2, CheckCircle2, Circle } from 'lucide-react';
import { allCurrencies, financialGoals } from '@/data/investmentData';
import { projectPortfolioGrowth } from '@/lib/portfolioEngine';
import ReverseSIPCalculator from '@/components/ReverseSIPCalculator';

function formatCurrency(amount, currency) {
    try {
        return new Intl.NumberFormat(undefined, { style: 'currency', currency, maximumFractionDigits: 0 }).format(amount);
    } catch {
        return `${currency} ${Number(amount || 0).toLocaleString()}`;
    }
}

const GOAL_COLORS = {
    retirement: '#6366f1',
    house: '#f59e0b',
    education: '#10b981',
    wealth: '#ec4899',
    passive_income: '#14b8a6',
    emergency_fund: '#8b5cf6',
    other: '#64748b',
};

const GOAL_ICONS = {
    retirement: '🏖️',
    house: '🏠',
    education: '🎓',
    wealth: '💎',
    passive_income: '💰',
    emergency_fund: '🛡️',
    other: '⭐',
};

function GoalCard({ goal, currency, portfolio, isActive }) {
    const color = GOAL_COLORS[goal.id] || '#6366f1';
    const icon = GOAL_ICONS[goal.id] || '⭐';

    // Generate a mini projection for this goal
    const projection = portfolio
        ? projectPortfolioGrowth(
            parseFloat(goal.monthlyAmount || 0),
            portfolio.expectedReturn?.avg || 8,
            parseInt(goal.horizon || 10)
        )
        : [];

    const projected = projection[projection.length - 1]?.portfolioValue || 0;
    const target = parseFloat(goal.targetAmount || 0);
    const progress = target > 0 ? Math.min(100, (projected / target) * 100) : 0;
    const chartData = projection.map(p => ({ year: `Y${p.year}`, value: p.portfolioValue }));

    const yearsToGoal = projection.findIndex(p => p.portfolioValue >= target);
    const completionYear = yearsToGoal >= 0 ? yearsToGoal + 1 : null;

    return (
        <motion.div
            whileHover={{ y: -3 }}
            className={`bg-zinc-950 border rounded-2xl p-5 transition-all ${isActive ? 'border-amber-500/40' : 'border-zinc-800 hover:border-zinc-700'}`}
        >
            <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                    <span className="text-2xl">{icon}</span>
                    <div>
                        <h3 className="font-semibold text-zinc-200 text-sm">{goal.label}</h3>
                        <p className="text-xs text-zinc-500">{goal.horizon || 10} year horizon</p>
                    </div>
                </div>
                {isActive && (
                    <span className="text-xs px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-400 font-medium">Active</span>
                )}
            </div>

            {/* Progress bar */}
            <div className="mb-3">
                <div className="flex justify-between text-xs mb-1.5">
                    <span className="text-zinc-500">Projected: {formatCurrency(projected, currency)}</span>
                    <span className="font-semibold" style={{ color }}>{progress.toFixed(0)}%</span>
                </div>
                <div className="h-2 bg-zinc-800 rounded-full overflow-hidden">
                    <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${progress}%` }}
                        transition={{ duration: 1, ease: 'easeOut', delay: 0.2 }}
                        className="h-full rounded-full"
                        style={{ background: `linear-gradient(90deg, ${color}80, ${color})` }}
                    />
                </div>
                <div className="flex justify-between text-xs mt-1 text-zinc-600">
                    <span>Start: {formatCurrency(0, currency)}</span>
                    <span>Target: {formatCurrency(target, currency)}</span>
                </div>
            </div>

            {/* Mini chart */}
            {chartData.length > 0 && (
                <div className="h-20 -mx-2 mb-3">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={chartData} margin={{ top: 2, right: 2, left: 2, bottom: 2 }}>
                            <defs>
                                <linearGradient id={`grad-${goal.id}`} x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor={color} stopOpacity={0.3} />
                                    <stop offset="95%" stopColor={color} stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <Area type="monotone" dataKey="value" stroke={color} fill={`url(#grad-${goal.id})`} strokeWidth={1.5} dot={false} />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            )}

            {/* Stats */}
            <div className="grid grid-cols-2 gap-3">
                <div className="bg-zinc-900 rounded-xl p-2.5">
                    <p className="text-xs text-zinc-500 mb-0.5">Monthly SIP</p>
                    <p className="text-sm font-bold text-zinc-200">{formatCurrency(goal.monthlyAmount || 0, currency)}</p>
                </div>
                <div className="bg-zinc-900 rounded-xl p-2.5">
                    <p className="text-xs text-zinc-500 mb-0.5">Goal Completion</p>
                    <p className="text-sm font-bold" style={{ color }}>
                        {progress >= 100 ? '✅ On Track' : completionYear ? `~${completionYear} yrs` : '> horizon'}
                    </p>
                </div>
            </div>
        </motion.div>
    );
}

export default function Goals() {
    const { userProfile, portfolio, setView } = useApp();
    const currency = userProfile?.currency || 'USD';

    if (!userProfile || !portfolio) {
        return (
            <div className="flex flex-col items-center justify-center h-64 text-center">
                <Target className="h-12 w-12 text-zinc-700 mb-4" />
                <h2 className="text-xl font-semibold text-zinc-400 mb-2">Complete Your Profile First</h2>
                <p className="text-zinc-600 text-sm mb-4">Set up your financial profile to track your goals</p>
                <button onClick={() => setView(VIEWS.ONBOARDING)} className="px-6 py-3 bg-amber-500 text-black font-semibold rounded-xl hover:bg-amber-400 transition-all">
                    Set Up Profile
                </button>
            </div>
        );
    }

    // Primary goal
    const primaryGoalData = financialGoals.find(g => g.id === userProfile?.financialGoal);
    const primaryGoal = primaryGoalData ? {
        ...primaryGoalData,
        targetAmount: userProfile.targetAmount,
        horizon: userProfile.timeHorizon,
        monthlyAmount: userProfile.monthlyInvestment,
    } : null;

    // Common supplementary goals to display alongside
    const supplementaryGoals = financialGoals
        .filter(g => g.id !== userProfile?.financialGoal)
        .slice(0, 3)
        .map(g => ({
            ...g,
            targetAmount: g.id === 'emergency_fund' ? (userProfile.monthlyIncome || 0) * 6 : Math.round((userProfile.targetAmount || 1000000) * 0.3),
            horizon: Math.min((userProfile.timeHorizon || 10), g.id === 'emergency_fund' ? 1 : 5),
            monthlyAmount: Math.round((userProfile.monthlyInvestment || 5000) * 0.2),
        }));

    // Overall projection for primary goal
    const projection = projectPortfolioGrowth(
        parseFloat(userProfile.monthlyInvestment || 0),
        portfolio.expectedReturn?.avg || 8,
        parseInt(userProfile.timeHorizon || 10)
    );
    const finalValue = projection[projection.length - 1]?.portfolioValue || 0;
    const totalContributed = projection[projection.length - 1]?.totalContributed || 0;
    const goalProgress = userProfile.targetAmount > 0 ? Math.min(100, (finalValue / userProfile.targetAmount) * 100) : 0;

    const chartData = projection.map(p => ({
        year: `Y${p.year}`,
        value: p.portfolioValue,
        invested: p.totalContributed,
        target: userProfile.targetAmount,
    }));

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold text-white">Financial Goals</h1>
                <p className="text-zinc-400 text-sm mt-1">Track your progress toward every financial milestone</p>
            </div>

            {/* Primary Goal Banner */}
            {primaryGoal && (
                <div className="bg-gradient-to-r from-amber-500/10 to-orange-500/5 border border-amber-500/30 rounded-2xl p-5">
                    <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-3">
                            <span className="text-3xl">{GOAL_ICONS[primaryGoal.id] || '⭐'}</span>
                            <div>
                                <p className="text-xs text-amber-400 font-semibold uppercase tracking-wider">Primary Goal</p>
                                <h2 className="text-lg font-bold text-white">{primaryGoal.label}</h2>
                            </div>
                        </div>
                        <div className="text-right">
                            <p className="text-2xl font-bold text-amber-400">{goalProgress.toFixed(0)}%</p>
                            <p className="text-xs text-zinc-500">of target</p>
                        </div>
                    </div>

                    {/* Progress */}
                    <div className="h-3 bg-zinc-800 rounded-full overflow-hidden mb-2">
                        <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${goalProgress}%` }}
                            transition={{ duration: 1.5, ease: 'easeOut' }}
                            className="h-full rounded-full bg-gradient-to-r from-amber-500 to-orange-400"
                        />
                    </div>
                    <div className="flex justify-between text-xs text-zinc-500">
                        <span>Projected: {formatCurrency(finalValue, currency)}</span>
                        <span>Target: {formatCurrency(userProfile.targetAmount, currency)}</span>
                    </div>

                    {/* Stats row */}
                    <div className="grid grid-cols-3 gap-3 mt-4">
                        {[
                            { label: 'Time Horizon', value: `${userProfile.timeHorizon} years`, icon: Clock },
                            { label: 'Monthly SIP', value: formatCurrency(userProfile.monthlyInvestment, currency), icon: TrendingUp },
                            { label: 'Est. Returns', value: `+${portfolio.expectedReturn?.avg || 8}% p.a.`, icon: CheckCircle2 },
                        ].map(({ label, value, icon: Icon }) => (
                            <div key={label} className="bg-zinc-900/50 rounded-xl p-3 text-center">
                                <p className="text-xs text-zinc-500 mb-1">{label}</p>
                                <p className="text-sm font-bold text-zinc-200">{value}</p>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Growth chart */}
            <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-5">
                <h3 className="font-semibold text-zinc-200 mb-4">Goal Progress Projection</h3>
                <ResponsiveContainer width="100%" height={200}>
                    <AreaChart data={chartData} margin={{ top: 5, right: 5, left: 5, bottom: 5 }}>
                        <defs>
                            <linearGradient id="goalValueGrad" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3} />
                                <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                        <XAxis dataKey="year" tick={{ fill: '#71717a', fontSize: 10 }} />
                        <YAxis tick={{ fill: '#71717a', fontSize: 10 }} tickFormatter={v => v >= 1000000 ? `${(v / 1000000).toFixed(1)}M` : v >= 1000 ? `${(v / 1000).toFixed(0)}K` : v} />
                        <Tooltip
                            contentStyle={{ background: '#18181b', border: '1px solid #3f3f46', borderRadius: '12px', fontSize: '12px' }}
                            formatter={(val, name) => [formatCurrency(val, currency), name === 'value' ? 'Portfolio' : name === 'invested' ? 'Invested' : 'Target']}
                        />
                        <Area type="monotone" dataKey="invested" stroke="#10b981" fill="none" strokeWidth={1.5} strokeDasharray="4 2" />
                        <Area type="monotone" dataKey="value" stroke="#f59e0b" fill="url(#goalValueGrad)" strokeWidth={2} />
                    </AreaChart>
                </ResponsiveContainer>
                <div className="flex gap-4 mt-2">
                    <div className="flex items-center gap-1.5"><div className="w-3 h-0.5 bg-amber-500" /><span className="text-xs text-zinc-500">Portfolio Value</span></div>
                    <div className="flex items-center gap-1.5"><div className="w-3 h-0.5 bg-emerald-500" style={{ borderTop: '2px dashed #10b981' }} /><span className="text-xs text-zinc-500">Total Invested</span></div>
                </div>
            </div>

            {/* All Goals Grid */}
            <div>
                <h3 className="font-semibold text-zinc-200 mb-3">All Financial Goals</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                    {primaryGoal && (
                        <GoalCard
                            goal={primaryGoal}
                            currency={currency}
                            portfolio={portfolio}
                            isActive={true}
                        />
                    )}
                    {supplementaryGoals.map(g => (
                        <GoalCard key={g.id} goal={g} currency={currency} portfolio={portfolio} isActive={false} />
                    ))}
                </div>
            </div>

            {/* Reverse SIP Calculator */}
            <ReverseSIPCalculator currency={currency} portfolio={portfolio} />
        </div>
    );
}
