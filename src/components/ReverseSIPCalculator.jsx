import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Calculator, TrendingUp, Target, Clock } from 'lucide-react';

/**
 * Reverse SIP Calculator
 * "How much monthly SIP do I need to reach my goal?"
 * Uses the future value of SIP formula, solved backward for PMT.
 *
 * FV = PMT × [(1 + r)^n - 1] / r
 * => PMT = FV × r / [(1 + r)^n - 1]
 */
function calculateRequiredSIP(targetAmount, annualReturnRate, years) {
    const r = annualReturnRate / 100 / 12;
    const n = years * 12;
    if (r === 0) return targetAmount / n;
    const fvFactor = (Math.pow(1 + r, n) - 1) / r;
    return targetAmount / fvFactor;
}

function formatCurrency(amount, currency) {
    try {
        return new Intl.NumberFormat(undefined, { style: 'currency', currency, maximumFractionDigits: 0 }).format(amount);
    } catch {
        return `${currency} ${Number(amount || 0).toLocaleString()}`;
    }
}

export default function ReverseSIPCalculator({ currency = 'INR', portfolio }) {
    const [target, setTarget] = useState('');
    const [years, setYears] = useState('10');
    const [rate, setRate] = useState(String(portfolio?.expectedReturn?.avg || 10));

    const targetNum = parseFloat(target) || 0;
    const yearsNum = parseInt(years) || 10;
    const rateNum = parseFloat(rate) || 8;

    const requiredSIP = targetNum > 0 ? calculateRequiredSIP(targetNum, rateNum, yearsNum) : 0;
    const totalContributed = requiredSIP * yearsNum * 12;
    const gains = targetNum - totalContributed;

    return (
        <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-5">
            <div className="flex items-center gap-2 mb-4">
                <div className="p-1.5 rounded-lg bg-teal-500/15">
                    <Calculator className="h-4 w-4 text-teal-400" />
                </div>
                <div>
                    <h3 className="font-semibold text-zinc-200">Reverse SIP Calculator</h3>
                    <p className="text-xs text-zinc-500">How much do I need to invest monthly?</p>
                </div>
            </div>

            <div className="space-y-3 mb-5">
                {/* Target Amount */}
                <div>
                    <label className="text-xs font-medium text-zinc-400 mb-1.5 block">
                        🎯 My Goal Amount ({currency})
                    </label>
                    <input
                        type="number"
                        value={target}
                        onChange={(e) => setTarget(e.target.value)}
                        placeholder="e.g. 5000000"
                        className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2.5 text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-teal-500/60 focus:ring-1 focus:ring-teal-500/15 transition-all"
                    />
                </div>

                {/* Years */}
                <div>
                    <label className="text-xs font-medium text-zinc-400 mb-1.5 block">
                        ⏱️ Investment Horizon: <span className="text-teal-400 font-bold">{yearsNum} years</span>
                    </label>
                    <input
                        type="range"
                        min="1"
                        max="40"
                        value={years}
                        onChange={(e) => setYears(e.target.value)}
                        className="w-full accent-teal-500 cursor-pointer"
                    />
                    <div className="flex justify-between text-xs text-zinc-600 mt-1">
                        <span>1 yr</span><span>20 yrs</span><span>40 yrs</span>
                    </div>
                </div>

                {/* Annual Return Rate */}
                <div>
                    <label className="text-xs font-medium text-zinc-400 mb-1.5 block">
                        📈 Expected Annual Return: <span className="text-teal-400 font-bold">{rateNum}%</span>
                    </label>
                    <input
                        type="range"
                        min="4"
                        max="20"
                        step="0.5"
                        value={rate}
                        onChange={(e) => setRate(e.target.value)}
                        className="w-full accent-teal-500 cursor-pointer"
                    />
                    <div className="flex justify-between text-xs text-zinc-600 mt-1">
                        <span>4%</span><span>12%</span><span>20%</span>
                    </div>
                </div>
            </div>

            {/* Result */}
            {requiredSIP > 0 && (
                <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-gradient-to-br from-teal-500/10 to-cyan-500/5 border border-teal-500/25 rounded-2xl p-4"
                >
                    <p className="text-xs text-teal-400 font-semibold uppercase tracking-wider mb-3">
                        Required Monthly SIP
                    </p>
                    <p className="text-3xl font-bold text-white mb-4">
                        {formatCurrency(requiredSIP, currency)}
                        <span className="text-sm font-normal text-zinc-500 ml-2">/month</span>
                    </p>
                    <div className="grid grid-cols-3 gap-2 text-center">
                        {[
                            { icon: Target, label: 'Goal', value: formatCurrency(targetNum, currency), color: '#14b8a6' },
                            { icon: Clock, label: 'Duration', value: `${yearsNum} years`, color: '#6366f1' },
                            { icon: TrendingUp, label: 'Est. Gains', value: gains > 0 ? formatCurrency(gains, currency) : '—', color: '#10b981' },
                        ].map(({ icon: Icon, label, value, color }) => (
                            <div key={label} className="bg-zinc-900 rounded-xl p-2.5">
                                <Icon className="h-3.5 w-3.5 mx-auto mb-1" style={{ color }} />
                                <p className="text-[10px] text-zinc-500 mb-0.5">{label}</p>
                                <p className="text-xs font-bold text-zinc-200">{value}</p>
                            </div>
                        ))}
                    </div>
                    <p className="text-xs text-zinc-600 mt-3 text-center">
                        At {rateNum}% annual return, investing {formatCurrency(requiredSIP, currency)}/month
                        for {yearsNum} years will grow to {formatCurrency(targetNum, currency)}.
                    </p>
                </motion.div>
            )}

            {!target && (
                <div className="text-center py-4 text-zinc-600 text-xs">
                    Enter a target amount above to calculate your required monthly SIP
                </div>
            )}
        </div>
    );
}
