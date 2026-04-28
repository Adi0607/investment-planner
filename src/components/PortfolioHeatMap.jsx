import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { LayoutGrid, Info } from 'lucide-react';

const HEAT_META = {
    stocks: { risk: 85, return: 90, label: 'High Growth • High Risk', category: 'Equity' },
    etf: { risk: 55, return: 70, label: 'Moderate Growth • Medium Risk', category: 'Equity' },
    bonds: { risk: 15, return: 25, label: 'Stable Income • Low Risk', category: 'Fixed Income' },
    gold: { risk: 35, return: 40, label: 'Inflation Hedge • Low-Med Risk', category: 'Commodity' },
    crypto: { risk: 98, return: 95, label: 'Speculative • Very High Risk', category: 'Alternative' },
    reits: { risk: 45, return: 55, label: 'Passive Income • Medium Risk', category: 'Real Estate' },
    emerging: { risk: 75, return: 80, label: 'High Growth • High Risk', category: 'Int\'l Equity' },
};

function getHeatColor(riskScore) {
    if (riskScore >= 80) return { bg: 'bg-red-500/20', border: 'border-red-500/40', dot: '#ef4444', label: 'Very High' };
    if (riskScore >= 60) return { bg: 'bg-amber-500/20', border: 'border-amber-500/40', dot: '#f59e0b', label: 'High' };
    if (riskScore >= 40) return { bg: 'bg-yellow-500/15', border: 'border-yellow-500/40', dot: '#eab308', label: 'Moderate' };
    if (riskScore >= 20) return { bg: 'bg-emerald-500/15', border: 'border-emerald-500/40', dot: '#10b981', label: 'Low-Mod' };
    return { bg: 'bg-teal-500/15', border: 'border-teal-500/40', dot: '#14b8a6', label: 'Low' };
}

export default function PortfolioHeatMap({ portfolio }) {
    const [tooltip, setTooltip] = useState(null);

    if (!portfolio?.allocations?.length) return null;

    const assets = portfolio.allocations.map((a) => ({
        ...a,
        ...(HEAT_META[a.id] || { risk: 50, return: 50, label: 'Mixed', category: 'Other' }),
    }));

    return (
        <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-5">
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                    <div className="p-1.5 rounded-lg bg-rose-500/15">
                        <LayoutGrid className="h-4 w-4 text-rose-400" />
                    </div>
                    <div>
                        <h3 className="font-semibold text-zinc-200">Risk–Return Heat Map</h3>
                        <p className="text-xs text-zinc-500">Visualize risk vs growth potential per asset</p>
                    </div>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-zinc-600">
                    <Info className="h-3 w-3" />
                    Hover to explore
                </div>
            </div>

            {/* Legend */}
            <div className="flex flex-wrap gap-2 mb-4">
                {[
                    { label: 'Low Risk', color: '#14b8a6' },
                    { label: 'Low-Mod', color: '#10b981' },
                    { label: 'Moderate', color: '#eab308' },
                    { label: 'High', color: '#f59e0b' },
                    { label: 'Very High', color: '#ef4444' },
                ].map(({ label, color }) => (
                    <div key={label} className="flex items-center gap-1.5">
                        <div className="w-2.5 h-2.5 rounded-full" style={{ background: color }} />
                        <span className="text-[10px] text-zinc-500">{label}</span>
                    </div>
                ))}
            </div>

            {/* Heat Map Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3 mb-4">
                {assets.map((asset, i) => {
                    const heat = getHeatColor(asset.risk);
                    const size = Math.max(0.7, asset.percentage / 40); // visual weight
                    return (
                        <motion.div
                            key={asset.id}
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: i * 0.07 }}
                            whileHover={{ scale: 1.04, transition: { duration: 0.15 } }}
                            onHoverStart={() => setTooltip(asset.id)}
                            onHoverEnd={() => setTooltip(null)}
                            className={`relative rounded-2xl p-4 border ${heat.bg} ${heat.border} cursor-default transition-all`}
                        >
                            {/* Size indicator (allocation %) */}
                            <div
                                className="absolute inset-0 rounded-2xl opacity-20"
                                style={{ background: `radial-gradient(circle at center, ${heat.dot}, transparent ${50 + asset.percentage}%)` }}
                            />
                            <div className="relative">
                                <div className="flex items-start justify-between mb-2">
                                    <span className="text-xl">{asset.icon}</span>
                                    <div className="flex flex-col items-end gap-1">
                                        <span className="text-[10px] px-1.5 py-0.5 rounded-full font-semibold"
                                            style={{ background: `${heat.dot}20`, color: heat.dot }}>
                                            {heat.label}
                                        </span>
                                        <span className="text-xs font-bold" style={{ color: asset.color }}>{asset.percentage}%</span>
                                    </div>
                                </div>
                                <p className="text-xs font-semibold text-zinc-200 mb-1">{asset.name}</p>
                                <p className="text-[10px] text-zinc-500">{asset.category}</p>

                                {/* Risk bar */}
                                <div className="mt-2.5 space-y-1.5">
                                    <div>
                                        <div className="flex justify-between text-[9px] text-zinc-600 mb-0.5">
                                            <span>Risk</span><span>{asset.risk}/100</span>
                                        </div>
                                        <div className="h-1 bg-zinc-800 rounded-full overflow-hidden">
                                            <motion.div
                                                initial={{ width: 0 }}
                                                animate={{ width: `${asset.risk}%` }}
                                                transition={{ duration: 0.8, delay: i * 0.07 }}
                                                className="h-full rounded-full"
                                                style={{ background: heat.dot }}
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <div className="flex justify-between text-[9px] text-zinc-600 mb-0.5">
                                            <span>Return Potential</span><span>{asset.return}/100</span>
                                        </div>
                                        <div className="h-1 bg-zinc-800 rounded-full overflow-hidden">
                                            <motion.div
                                                initial={{ width: 0 }}
                                                animate={{ width: `${asset.return}%` }}
                                                transition={{ duration: 0.8, delay: i * 0.07 + 0.1 }}
                                                className="h-full rounded-full bg-indigo-400"
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* Tooltip label */}
                                {tooltip === asset.id && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 4 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        className="absolute -top-12 left-0 right-0 bg-zinc-900 border border-zinc-700 rounded-xl px-2.5 py-1.5 text-[10px] text-zinc-300 text-center z-10 shadow-xl"
                                    >
                                        {asset.label}
                                    </motion.div>
                                )}
                            </div>
                        </motion.div>
                    );
                })}
            </div>

            <p className="text-[10px] text-zinc-700 text-center">
                Tile size = allocation percentage · Color = risk intensity · Bar = risk & return potential
            </p>
        </div>
    );
}
