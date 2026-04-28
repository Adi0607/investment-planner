import React from 'react';
import { motion } from 'framer-motion';
import { useApp } from '@/context/AppContext';
import { generateAllProfiles } from '@/lib/portfolioEngine';
import {
    AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import { allCurrencies } from '@/data/investmentData';
import { TrendingUp, Shield, Zap } from 'lucide-react';

function formatCurrency(amount, currency) {
    try {
        return new Intl.NumberFormat(undefined, { style: 'currency', currency, maximumFractionDigits: 0 }).format(amount);
    } catch {
        const sym = allCurrencies.find(c => c.code === currency)?.symbol || '$';
        return `${sym}${amount.toLocaleString()}`;
    }
}

const profileIcons = { conservative: Shield, moderate: TrendingUp, aggressive: Zap };

export default function Comparison() {
    const { userProfile, riskProfile } = useApp();
    const currency = userProfile?.currency || 'USD';
    const monthly = parseFloat(userProfile?.monthlyInvestment || 1000);
    const years = parseInt(userProfile?.timeHorizon || 10);

    const profiles = generateAllProfiles(monthly, years);

    // Build chart data combining all 3 profiles
    const chartData = profiles[0].projection.map((p, i) => ({
        year: `Y${p.year}`,
        Conservative: profiles[0].projection[i]?.portfolioValue || 0,
        Moderate: profiles[1].projection[i]?.portfolioValue || 0,
        Aggressive: profiles[2].projection[i]?.portfolioValue || 0,
    }));

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-white">Plan Comparison</h1>
                <p className="text-zinc-400 text-sm mt-1">Compare Conservative, Moderate, and Aggressive strategies side by side</p>
            </div>

            {/* Profile Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {profiles.map(({ level, label, color, gradient, description, expectedReturn, finalProjectedValue, totalContributed, totalGains, allocations }) => {
                    const Icon = profileIcons[level];
                    const isCurrentProfile = riskProfile?.level === level;
                    return (
                        <motion.div
                            key={level}
                            whileHover={{ y: -4, transition: { duration: 0.2 } }}
                            className={`bg-zinc-950 border rounded-2xl p-5 relative overflow-hidden ${isCurrentProfile ? '' : 'border-zinc-800'}`}
                            style={isCurrentProfile ? { borderColor: `${color}60`, boxShadow: `0 0 24px ${color}15` } : {}}
                        >
                            {isCurrentProfile && (
                                <div className="absolute top-3 right-3 px-2 py-0.5 rounded-full text-xs font-bold" style={{ background: `${color}20`, color }}>
                                    Your Plan
                                </div>
                            )}

                            <div className={`inline-flex p-2.5 rounded-xl mb-3 bg-gradient-to-br ${gradient}`}>
                                <Icon className="h-5 w-5 text-white" />
                            </div>

                            <h3 className="text-lg font-bold text-white mb-1">{label}</h3>
                            <p className="text-xs text-zinc-500 mb-4 leading-relaxed">{description}</p>

                            <div className="space-y-2 mb-4">
                                <div className="flex justify-between text-xs">
                                    <span className="text-zinc-500">Expected Return</span>
                                    <span className="font-semibold" style={{ color }}>{expectedReturn.min}–{expectedReturn.max}% p.a.</span>
                                </div>
                                <div className="flex justify-between text-xs">
                                    <span className="text-zinc-500">Projected ({years}yr)</span>
                                    <span className="font-semibold text-zinc-200">{formatCurrency(finalProjectedValue, currency)}</span>
                                </div>
                                <div className="flex justify-between text-xs">
                                    <span className="text-zinc-500">Total Invested</span>
                                    <span className="text-zinc-400">{formatCurrency(totalContributed, currency)}</span>
                                </div>
                                <div className="flex justify-between text-xs">
                                    <span className="text-zinc-500">Total Gains</span>
                                    <span className="text-emerald-400 font-semibold">+{formatCurrency(totalGains, currency)}</span>
                                </div>
                            </div>

                            <div className="space-y-1.5">
                                <p className="text-xs text-zinc-600 font-medium uppercase tracking-wider">Allocation</p>
                                {allocations.slice(0, 4).map((a) => (
                                    <div key={a.id} className="flex items-center gap-2 text-xs">
                                        <div className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: a.color }} />
                                        <span className="text-zinc-400 flex-1">{a.name}</span>
                                        <span className="font-medium text-zinc-300">{a.percentage}%</span>
                                    </div>
                                ))}
                            </div>
                        </motion.div>
                    );
                })}
            </div>

            {/* Comparison Chart */}
            <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-5">
                <h3 className="font-semibold text-zinc-200 mb-4">Portfolio Growth Comparison</h3>
                <ResponsiveContainer width="100%" height={300}>
                    <AreaChart data={chartData} margin={{ top: 5, right: 10, left: 5, bottom: 5 }}>
                        <defs>
                            {[
                                { key: 'Conservative', color: '#10b981' },
                                { key: 'Moderate', color: '#6366f1' },
                                { key: 'Aggressive', color: '#f59e0b' },
                            ].map(({ key, color }) => (
                                <linearGradient key={key} id={`grad${key}`} x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor={color} stopOpacity={0.2} />
                                    <stop offset="95%" stopColor={color} stopOpacity={0} />
                                </linearGradient>
                            ))}
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                        <XAxis dataKey="year" tick={{ fill: '#71717a', fontSize: 10 }} />
                        <YAxis tick={{ fill: '#71717a', fontSize: 10 }} tickFormatter={v => v >= 1000000 ? `${(v / 1000000).toFixed(1)}M` : v >= 1000 ? `${(v / 1000).toFixed(0)}K` : v} />
                        <Tooltip contentStyle={{ background: '#18181b', border: '1px solid #3f3f46', borderRadius: '12px', fontSize: '12px' }} formatter={(v) => formatCurrency(v, currency)} />
                        <Legend wrapperStyle={{ fontSize: '12px', color: '#a1a1aa' }} />
                        <Area type="monotone" dataKey="Conservative" stroke="#10b981" fill="url(#gradConservative)" strokeWidth={2} />
                        <Area type="monotone" dataKey="Moderate" stroke="#6366f1" fill="url(#gradModerate)" strokeWidth={2} />
                        <Area type="monotone" dataKey="Aggressive" stroke="#f59e0b" fill="url(#gradAggressive)" strokeWidth={2} />
                    </AreaChart>
                </ResponsiveContainer>
            </div>

            {/* Risk Table */}
            <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-5">
                <h3 className="font-semibold text-zinc-200 mb-4">Risk vs Reward Summary</h3>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="border-b border-zinc-800">
                                {['Strategy', 'Risk Level', 'Avg Return', `${years}yr Projection`, 'Multiplier'].map(h => (
                                    <th key={h} className="text-left py-2 px-3 text-xs font-semibold text-zinc-500 uppercase tracking-wider">{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {profiles.map(({ level, label, color, expectedReturn, finalProjectedValue, totalContributed }) => {
                                const multiplier = (finalProjectedValue / totalContributed).toFixed(1);
                                const isCurrentProfile = riskProfile?.level === level;
                                return (
                                    <tr key={level} className={`border-b border-zinc-900 ${isCurrentProfile ? 'bg-zinc-900/30' : 'hover:bg-zinc-900/20'} transition-colors`}>
                                        <td className="py-3 px-3">
                                            <div className="flex items-center gap-2">
                                                <div className="w-2 h-2 rounded-full" style={{ background: color }} />
                                                <span className="font-medium text-zinc-200">{label}</span>
                                                {isCurrentProfile && <span className="text-xs px-1.5 py-0.5 rounded" style={{ background: `${color}20`, color }}>Yours</span>}
                                            </div>
                                        </td>
                                        <td className="py-3 px-3">
                                            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${level === 'conservative' ? 'bg-emerald-500/15 text-emerald-400'
                                                    : level === 'moderate' ? 'bg-indigo-500/15 text-indigo-400'
                                                        : 'bg-amber-500/15 text-amber-400'
                                                }`}>
                                                {level === 'conservative' ? 'Low' : level === 'moderate' ? 'Medium' : 'High'}
                                            </span>
                                        </td>
                                        <td className="py-3 px-3" style={{ color }}>{expectedReturn.avg}%</td>
                                        <td className="py-3 px-3 font-semibold text-zinc-200">{formatCurrency(finalProjectedValue, currency)}</td>
                                        <td className="py-3 px-3 text-emerald-400 font-semibold">{multiplier}x</td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
