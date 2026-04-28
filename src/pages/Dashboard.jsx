import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useApp, VIEWS } from '@/context/AppContext';
import {
    PieChart, Pie, Cell, Tooltip, ResponsiveContainer,
    AreaChart, Area, XAxis, YAxis, CartesianGrid,
} from 'recharts';
import { TrendingUp, Target, Calendar, MessageCircle, ArrowRight, Sparkles, Heart, Lightbulb, BookOpen, TrendingDown } from 'lucide-react';
import { allCurrencies, financialGoals } from '@/data/investmentData';
import { getPortfolioExplanation } from '@/lib/aiService';
import { calculateFinancialHealthScore } from '@/lib/healthScore';
import { generateLocalInsights, getDiversificationScore } from '@/lib/insightsEngine';

function formatCurrency(amount, currency) {
    try {
        return new Intl.NumberFormat(undefined, { style: 'currency', currency, maximumFractionDigits: 0 }).format(amount);
    } catch {
        const sym = allCurrencies.find(c => c.code === currency)?.symbol || '$';
        return `${sym}${amount.toLocaleString()}`;
    }
}

function StatCard({ label, value, sub, color, icon: Icon }) {
    return (
        <motion.div
            whileHover={{ y: -3, transition: { duration: 0.2 } }}
            className="bg-zinc-950 border border-zinc-800 rounded-2xl p-5 hover:border-zinc-700 transition-all"
        >
            <div className="flex items-start justify-between mb-3">
                <div className={`p-2 rounded-xl bg-opacity-20`} style={{ background: `${color}20` }}>
                    <Icon className="h-5 w-5" style={{ color }} />
                </div>
                <span className="text-xs text-zinc-600 font-medium">{sub}</span>
            </div>
            <p className="text-2xl font-bold text-white mb-1">{value}</p>
            <p className="text-xs text-zinc-500">{label}</p>
        </motion.div>
    );
}

const RADIAN = Math.PI / 180;
const renderCustomLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent, name }) => {
    if (percent < 0.08) return null;
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);
    return (
        <text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central" fontSize={11} fontWeight="600">
            {`${(percent * 100).toFixed(0)}%`}
        </text>
    );
};

export default function Dashboard() {
    const { userProfile, riskProfile, portfolio, setView } = useApp();
    const [aiExplanation, setAiExplanation] = useState('');
    const [aiLoading, setAiLoading] = useState(false);
    const [inflationAdjusted, setInflationAdjusted] = useState(false);
    const INFLATION_RATE = 0.06; // 6% annual
    const currency = userProfile?.currency || 'USD';
    const goalLabel = financialGoals.find(g => g.id === userProfile?.financialGoal)?.label || 'Wealth Creation';

    const finalProjection = portfolio?.projection?.[portfolio?.projection?.length - 1];
    const healthScore = calculateFinancialHealthScore(userProfile, riskProfile, portfolio);
    const localInsights = generateLocalInsights(userProfile, riskProfile, portfolio, healthScore);
    const diversificationScore = getDiversificationScore(portfolio);

    useEffect(() => {
        if (portfolio && riskProfile && !aiExplanation) {
            setAiLoading(true);
            getPortfolioExplanation(userProfile, riskProfile, portfolio, healthScore)
                .then(text => setAiExplanation(text))
                .finally(() => setAiLoading(false));
        }
    }, []);

    const pieData = portfolio?.allocations?.map(a => ({
        name: a.name,
        value: a.percentage,
        color: a.color,
    })) || [];

    const chartData = portfolio?.projection?.map(p => ({
        year: `Y${p.year}`,
        value: p.portfolioValue,
        invested: p.totalContributed,
        // Inflation-adjusted real value: FV / (1 + inflation)^years
        realValue: p.portfolioValue / Math.pow(1 + INFLATION_RATE, p.year),
    })) || [];

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-start justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-white">
                        Welcome back, {userProfile?.name || 'Investor'} 👋
                    </h1>
                    <p className="text-zinc-400 text-sm mt-1">
                        Your <span style={{ color: riskProfile?.color }} className="font-semibold">{riskProfile?.label}</span> investment dashboard
                    </p>
                </div>
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl border" style={{ borderColor: `${riskProfile?.color}40`, background: `${riskProfile?.color}10` }}>
                    <div className="w-2 h-2 rounded-full" style={{ background: riskProfile?.color }} />
                    <span className="text-xs font-semibold" style={{ color: riskProfile?.color }}>{riskProfile?.label}</span>
                </div>
            </div>

            {/* Stats Row */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard
                    label="Monthly Investment"
                    value={formatCurrency(userProfile?.monthlyInvestment || 0, currency)}
                    sub="SIP Amount"
                    color="#f59e0b"
                    icon={Calendar}
                />
                <StatCard
                    label={`${userProfile?.timeHorizon || 0}-Year Projection`}
                    value={formatCurrency(finalProjection?.portfolioValue || 0, currency)}
                    sub="Est. Portfolio Value"
                    color="#6366f1"
                    icon={TrendingUp}
                />
                <StatCard
                    label="Total Contributions"
                    value={formatCurrency(finalProjection?.totalContributed || 0, currency)}
                    sub="Over Horizon"
                    color="#10b981"
                    icon={Target}
                />
                <StatCard
                    label="Estimated Gains"
                    value={formatCurrency((finalProjection?.portfolioValue || 0) - (finalProjection?.totalContributed || 0), currency)}
                    sub="Investment Returns"
                    color="#ec4899"
                    icon={Sparkles}
                />
            </div>

            {/* Smart Insights Bar */}
            {localInsights.length > 0 && (
                <div className="flex gap-3 overflow-x-auto pb-1">
                    {localInsights.slice(0, 4).map((ins, i) => {
                        const colorMap = { warning: '#ef4444', opportunity: '#10b981', tip: '#f59e0b', success: '#6366f1', projection: '#8b5cf6' };
                        const color = colorMap[ins.type] || '#f59e0b';
                        return (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: i * 0.1 }}
                                className="flex-shrink-0 flex items-start gap-2.5 p-3.5 rounded-2xl border min-w-[260px] max-w-[300px] cursor-default"
                                style={{ borderColor: `${color}25`, background: `${color}08` }}
                            >
                                <span className="text-base">{ins.icon}</span>
                                <div>
                                    <p className="text-xs font-semibold mb-0.5" style={{ color }}>{ins.title}</p>
                                    <p className="text-xs text-zinc-500 leading-relaxed line-clamp-2">{ins.text}</p>
                                </div>
                            </motion.div>
                        );
                    })}
                    <motion.button
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.4 }}
                        onClick={() => setView(VIEWS.INSIGHTS)}
                        className="flex-shrink-0 flex items-center gap-2 px-4 py-3.5 rounded-2xl border border-indigo-500/30 bg-indigo-500/5 text-indigo-400 hover:bg-indigo-500/10 transition-all min-w-[140px] self-stretch justify-center"
                    >
                        <Sparkles className="h-3.5 w-3.5" />
                        <span className="text-xs font-semibold whitespace-nowrap">All Insights</span>
                        <ArrowRight className="h-3 w-3" />
                    </motion.button>
                </div>
            )}

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Pie Chart */}
                <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-5">
                    <h3 className="font-semibold text-zinc-200 mb-4 flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-amber-500" />
                        Portfolio Allocation
                    </h3>
                    <ResponsiveContainer width="100%" height={220}>
                        <PieChart>
                            <Pie data={pieData} cx="50%" cy="50%" outerRadius={90} innerRadius={40} dataKey="value" labelLine={false} label={renderCustomLabel}>
                                {pieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                            </Pie>
                            <Tooltip formatter={(val) => `${val}%`} contentStyle={{ background: '#18181b', border: '1px solid #3f3f46', borderRadius: '12px', fontSize: '12px' }} />
                        </PieChart>
                    </ResponsiveContainer>
                    <div className="grid grid-cols-2 gap-1.5 mt-2">
                        {pieData.map((e, i) => (
                            <div key={i} className="flex items-center gap-2 text-xs text-zinc-400">
                                <div className="w-2.5 h-2.5 rounded-sm flex-shrink-0" style={{ background: e.color }} />
                                <span>{e.name} ({e.value}%)</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Growth Chart */}
                <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-5">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="font-semibold text-zinc-200 flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-indigo-500" />
                            Portfolio Growth Projection
                        </h3>
                        <motion.button
                            whileHover={{ scale: 1.04 }}
                            whileTap={{ scale: 0.96 }}
                            onClick={() => setInflationAdjusted(v => !v)}
                            className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-xl border font-medium transition-all ${inflationAdjusted
                                    ? 'border-rose-500/40 bg-rose-500/15 text-rose-300'
                                    : 'border-zinc-700 bg-zinc-900 text-zinc-500 hover:text-zinc-300'
                                }`}
                        >
                            <TrendingDown className="h-3 w-3" />
                            {inflationAdjusted ? 'Real Value (6% inflation)' : 'Show Real Value'}
                        </motion.button>
                    </div>
                    <ResponsiveContainer width="100%" height={220}>
                        <AreaChart data={chartData} margin={{ top: 5, right: 5, left: 5, bottom: 5 }}>
                            <defs>
                                <linearGradient id="valueGrad" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                                </linearGradient>
                                <linearGradient id="investedGrad" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.2} />
                                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                                </linearGradient>
                                <linearGradient id="realGrad" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.25} />
                                    <stop offset="95%" stopColor="#f43f5e" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                            <XAxis dataKey="year" tick={{ fill: '#71717a', fontSize: 10 }} />
                            <YAxis tick={{ fill: '#71717a', fontSize: 10 }} tickFormatter={v => v >= 1000000 ? `${(v / 1000000).toFixed(1)}M` : v >= 1000 ? `${(v / 1000).toFixed(0)}K` : v} />
                            <Tooltip
                                contentStyle={{ background: '#18181b', border: '1px solid #3f3f46', borderRadius: '12px', fontSize: '12px' }}
                                formatter={(val, name) => [
                                    formatCurrency(val, currency),
                                    name === 'value' ? 'Nominal Value' : name === 'realValue' ? 'Real Value (adj.)' : 'Invested'
                                ]}
                            />
                            <Area type="monotone" dataKey="invested" stroke="#10b981" fill="url(#investedGrad)" strokeWidth={1.5} />
                            <Area type="monotone" dataKey="value" stroke="#6366f1" fill="url(#valueGrad)" strokeWidth={2} />
                            {inflationAdjusted && (
                                <Area type="monotone" dataKey="realValue" stroke="#f43f5e" fill="url(#realGrad)" strokeWidth={1.5} strokeDasharray="5 3" />
                            )}
                        </AreaChart>
                    </ResponsiveContainer>
                    {inflationAdjusted && (
                        <p className="text-[10px] text-rose-400/70 mt-2 text-center">
                            🔴 Dashed line = real purchasing power after 6% annual inflation. Your money's actual value shrinks — start early!
                        </p>
                    )}
                </div>
            </div>

            {/* Goal Progress */}
            <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-5">
                <h3 className="font-semibold text-zinc-200 mb-4">Goal: {goalLabel}</h3>
                <div className="flex items-center justify-between text-sm mb-2">
                    <span className="text-zinc-400">Projected ({userProfile?.timeHorizon}yr)</span>
                    <span className="font-semibold text-indigo-400">{formatCurrency(finalProjection?.portfolioValue || 0, currency)}</span>
                </div>
                <div className="h-3 bg-zinc-800 rounded-full overflow-hidden mb-2">
                    <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${Math.min(100, Math.round(((finalProjection?.portfolioValue || 0) / (userProfile?.targetAmount || 1)) * 100))}%` }}
                        transition={{ duration: 1.2, ease: 'easeOut', delay: 0.3 }}
                        className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full"
                    />
                </div>
                <div className="flex justify-between text-xs text-zinc-500">
                    <span>0</span>
                    <span className="text-indigo-400 font-medium">
                        {Math.min(100, Math.round(((finalProjection?.portfolioValue || 0) / (userProfile?.targetAmount || 1)) * 100))}% of target
                    </span>
                    <span>Target: {formatCurrency(userProfile?.targetAmount || 0, currency)}</span>
                </div>
            </div>

            {/* Financial Health Score */}
            {healthScore && (
                <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-5">
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-2">
                            <div className="p-1.5 rounded-lg bg-rose-500/15">
                                <Heart className="h-4 w-4 text-rose-400" />
                            </div>
                            <h3 className="font-semibold text-zinc-200">Financial Health Score</h3>
                        </div>
                        <div className="text-right">
                            <span className="text-3xl font-bold" style={{ color: healthScore.grade.color }}>{healthScore.score}</span>
                            <span className="text-zinc-500 text-sm">/100</span>
                            <p className="text-xs font-semibold mt-0.5" style={{ color: healthScore.grade.color }}>{healthScore.grade.label}</p>
                        </div>
                    </div>
                    <div className="h-2 bg-zinc-800 rounded-full overflow-hidden mb-5">
                        <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${healthScore.score}%` }}
                            transition={{ duration: 1.2, ease: 'easeOut', delay: 0.2 }}
                            className="h-full rounded-full bg-gradient-to-r"
                            style={{ background: `linear-gradient(90deg, ${healthScore.grade.color}aa, ${healthScore.grade.color})` }}
                        />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                        {healthScore.details.map((d) => (
                            <div key={d.label} className="p-3 rounded-xl bg-zinc-900 border border-zinc-800">
                                <div className="flex items-center justify-between mb-1">
                                    <span className="text-xs font-semibold text-zinc-400">{d.label}</span>
                                    <span className={`text-xs px-1.5 py-0.5 rounded-full font-medium ${d.status === 'Excellent' || d.status === 'On Track' || d.status === 'Long-term' ? 'bg-emerald-500/15 text-emerald-400'
                                        : d.status === 'Good' || d.status === 'Medium-term' ? 'bg-indigo-500/15 text-indigo-400'
                                            : d.status === 'Fair' || d.status === 'Partial' ? 'bg-amber-500/15 text-amber-400'
                                                : 'bg-red-500/15 text-red-400'
                                        }`}>{d.status}</span>
                                </div>
                                <p className="text-xs text-zinc-600 leading-snug">{d.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* AI Explanation */}
            <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-5">
                <div className="flex items-center gap-2 mb-4">
                    <div className="p-1.5 rounded-lg bg-amber-500/15">
                        <Sparkles className="h-4 w-4 text-amber-400" />
                    </div>
                    <h3 className="font-semibold text-zinc-200">AI Portfolio Analysis</h3>
                </div>
                {aiLoading ? (
                    <div className="space-y-3">
                        {[...Array(4)].map((_, i) => (
                            <div key={i} className="h-4 bg-zinc-800 rounded animate-pulse" style={{ width: `${85 - i * 10}%` }} />
                        ))}
                    </div>
                ) : (
                    <div className="prose-dark text-sm text-zinc-300 leading-relaxed whitespace-pre-wrap ai-content">
                        {aiExplanation}
                    </div>
                )}
                <button
                    onClick={() => setView(VIEWS.ADVISOR)}
                    className="mt-4 flex items-center gap-2 text-amber-400 text-sm font-medium hover:text-amber-300 transition-colors"
                >
                    <MessageCircle className="h-4 w-4" />
                    Ask AI Advisor a question
                    <ArrowRight className="h-3 w-3" />
                </button>
            </div>

            {/* Quick Navigation */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {[
                    { view: VIEWS.GOALS, label: 'Financial Goals', desc: 'Track your targets', icon: Target, color: '#f59e0b' },
                    { view: VIEWS.CALENDAR, label: 'Calendar', desc: 'SIP dates & events', icon: Calendar, color: '#10b981' },
                    { view: VIEWS.INSIGHTS, label: 'AI Insights', desc: `Diversification: ${diversificationScore}/100`, icon: Lightbulb, color: '#6366f1' },
                    { view: VIEWS.EDUCATION, label: 'Education', desc: 'Learn financial concepts', icon: BookOpen, color: '#8b5cf6' },
                ].map(({ view, label, desc, icon: Icon, color }) => (
                    <motion.button
                        key={view}
                        whileHover={{ y: -2 }}
                        whileTap={{ scale: 0.97 }}
                        onClick={() => setView(view)}
                        className="p-4 rounded-2xl border border-zinc-800 hover:border-zinc-700 text-left transition-all bg-zinc-950"
                    >
                        <div className="p-1.5 rounded-lg inline-flex mb-2" style={{ background: `${color}15` }}>
                            <Icon className="h-4 w-4" style={{ color }} />
                        </div>
                        <p className="text-sm font-semibold text-zinc-200">{label}</p>
                        <p className="text-xs text-zinc-600 mt-0.5">{desc}</p>
                    </motion.button>
                ))}
            </div>
        </div>
    );
}
