import React from 'react';
import { motion } from 'framer-motion';
import { useApp } from '@/context/AppContext';
import {
    PieChart, Pie, Cell, Tooltip, ResponsiveContainer,
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend,
} from 'recharts';
import { allCurrencies } from '@/data/investmentData';
import PortfolioHeatMap from '@/components/PortfolioHeatMap';
import PDFExportButton from '@/components/PDFExportButton';
import { calculateFinancialHealthScore } from '@/lib/healthScore';

function formatCurrency(amount, currency) {
    try {
        return new Intl.NumberFormat(undefined, { style: 'currency', currency, maximumFractionDigits: 0 }).format(amount);
    } catch {
        const sym = allCurrencies.find(c => c.code === currency)?.symbol || '$';
        return `${sym}${amount.toLocaleString()}`;
    }
}

export default function Portfolio() {
    const { userProfile, riskProfile, portfolio } = useApp();
    const currency = userProfile?.currency || 'USD';
    const healthScore = calculateFinancialHealthScore(userProfile, riskProfile, portfolio);

    const pieData = portfolio?.allocations?.map(a => ({ name: a.name, value: a.percentage, color: a.color })) || [];
    const barData = portfolio?.projection?.filter((_, i) => i % Math.max(1, Math.floor(portfolio.projection.length / 10)) === 0)
        .map(p => ({
            year: `Y${p.year}`,
            Invested: p.totalContributed,
            Returns: p.gains,
        })) || [];

    const RADIAN = Math.PI / 180;
    const renderLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
        if (percent < 0.08) return null;
        const r = innerRadius + (outerRadius - innerRadius) * 0.5;
        const x = cx + r * Math.cos(-midAngle * RADIAN);
        const y = cy + r * Math.sin(-midAngle * RADIAN);
        return <text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central" fontSize={11} fontWeight="600">{`${(percent * 100).toFixed(0)}%`}</text>;
    };

    return (
        <div className="space-y-6">
            <div className="flex items-start justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-white">Portfolio Allocation</h1>
                    <p className="text-zinc-400 text-sm mt-1">Your <span style={{ color: riskProfile?.color }} className="font-semibold">{riskProfile?.label}</span> portfolio breakdown</p>
                </div>
                <PDFExportButton userProfile={userProfile} riskProfile={riskProfile} portfolio={portfolio} healthScore={healthScore} />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Pie Chart */}
                <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-5">
                    <h3 className="font-semibold text-zinc-200 mb-4">Asset Allocation</h3>
                    <ResponsiveContainer width="100%" height={260}>
                        <PieChart>
                            <Pie data={pieData} cx="50%" cy="50%" outerRadius={110} innerRadius={50} dataKey="value" labelLine={false} label={renderLabel}>
                                {pieData.map((e, i) => <Cell key={i} fill={e.color} />)}
                            </Pie>
                            <Tooltip formatter={v => `${v}%`} contentStyle={{ background: '#18181b', border: '1px solid #3f3f46', borderRadius: '12px', fontSize: '12px' }} />
                        </PieChart>
                    </ResponsiveContainer>
                </div>

                {/* Allocation List */}
                <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-5 space-y-3">
                    <h3 className="font-semibold text-zinc-200 mb-4">Monthly Breakdown</h3>
                    {portfolio?.allocations?.map((asset, i) => (
                        <motion.div
                            key={asset.id}
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: i * 0.07 }}
                            className="flex items-center gap-3 p-3 rounded-xl bg-zinc-900 border border-zinc-800"
                        >
                            <div className="text-xl w-8 text-center">{asset.icon}</div>
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between mb-1">
                                    <span className="text-sm font-medium text-zinc-200">{asset.name}</span>
                                    <span className="text-sm font-bold" style={{ color: asset.color }}>{asset.percentage}%</span>
                                </div>
                                <div className="h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                                    <motion.div
                                        initial={{ width: 0 }}
                                        animate={{ width: `${asset.percentage}%` }}
                                        transition={{ duration: 0.8, delay: i * 0.07, ease: 'easeOut' }}
                                        className="h-full rounded-full"
                                        style={{ background: asset.color }}
                                    />
                                </div>
                            </div>
                            <div className="text-right flex-shrink-0">
                                <p className="text-sm font-semibold text-zinc-100">{formatCurrency(asset.monthlyAmount || 0, currency)}</p>
                                <p className="text-xs text-zinc-500">/month</p>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>

            {/* Return Range */}
            <div className="grid grid-cols-3 gap-4">
                {[
                    { label: 'Conservative Return', value: `${portfolio?.expectedReturn?.min || 0}%`, color: '#10b981' },
                    { label: 'Expected Return', value: `${portfolio?.expectedReturn?.avg || 0}%`, color: riskProfile?.color },
                    { label: 'Optimistic Return', value: `${portfolio?.expectedReturn?.max || 0}%`, color: '#f59e0b' },
                ].map((item) => (
                    <div key={item.label} className="bg-zinc-950 border border-zinc-800 rounded-2xl p-4 text-center">
                        <p className="text-2xl font-bold mb-1" style={{ color: item.color }}>{item.value}</p>
                        <p className="text-xs text-zinc-500">{item.label}</p>
                    </div>
                ))}
            </div>

            {/* Stacked Bar Chart */}
            <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-5">
                <h3 className="font-semibold text-zinc-200 mb-4">Invested Capital vs Returns Over Time</h3>
                <ResponsiveContainer width="100%" height={240}>
                    <BarChart data={barData} margin={{ top: 5, right: 10, left: 5, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                        <XAxis dataKey="year" tick={{ fill: '#71717a', fontSize: 10 }} />
                        <YAxis tick={{ fill: '#71717a', fontSize: 10 }} tickFormatter={v => v >= 1000000 ? `${(v / 1000000).toFixed(1)}M` : v >= 1000 ? `${(v / 1000).toFixed(0)}K` : v} />
                        <Tooltip contentStyle={{ background: '#18181b', border: '1px solid #3f3f46', borderRadius: '12px', fontSize: '12px' }} formatter={(v, name) => [formatCurrency(v, currency), name]} />
                        <Legend wrapperStyle={{ fontSize: '12px', color: '#a1a1aa' }} />
                        <Bar dataKey="Invested" stackId="a" fill="#10b981" radius={[0, 0, 4, 4]} />
                        <Bar dataKey="Returns" stackId="a" fill="#6366f1" radius={[4, 4, 0, 0]} />
                    </BarChart>
                </ResponsiveContainer>
            </div>

            {/* Asset details */}
            <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-5">
                <h3 className="font-semibold text-zinc-200 mb-4">Asset Class Details</h3>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="border-b border-zinc-800">
                                {['Asset', 'Allocation', 'Monthly', 'Expected Return', 'Risk Level'].map(h => (
                                    <th key={h} className="text-left py-2 px-3 text-xs font-semibold text-zinc-500 uppercase tracking-wider">{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {portfolio?.allocations?.map((asset, i) => (
                                <tr key={asset.id} className="border-b border-zinc-900 hover:bg-zinc-900/50 transition-colors">
                                    <td className="py-3 px-3">
                                        <div className="flex items-center gap-2">
                                            <span>{asset.icon}</span>
                                            <span className="text-zinc-200 font-medium">{asset.name}</span>
                                        </div>
                                    </td>
                                    <td className="py-3 px-3">
                                        <span className="font-semibold" style={{ color: asset.color }}>{asset.percentage}%</span>
                                    </td>
                                    <td className="py-3 px-3 text-zinc-300">{formatCurrency(asset.monthlyAmount || 0, currency)}</td>
                                    <td className="py-3 px-3">
                                        <span className="text-emerald-400 font-medium">{asset.minReturn}–{asset.maxReturn}%</span>
                                    </td>
                                    <td className="py-3 px-3">
                                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${asset.riskLevel === 'Low' ? 'bg-emerald-500/15 text-emerald-400'
                                            : asset.riskLevel === 'Moderate' || asset.riskLevel === 'Low-Moderate' ? 'bg-indigo-500/15 text-indigo-400'
                                                : asset.riskLevel === 'High' ? 'bg-amber-500/15 text-amber-400'
                                                    : 'bg-red-500/15 text-red-400'
                                            }`}>{asset.riskLevel}</span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
            {/* Portfolio Heat Map */}
            <PortfolioHeatMap portfolio={portfolio} />
        </div>
    );
}
