import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useApp } from '@/context/AppContext';
import { generateLocalInsights, getDiversificationScore, getRebalancingSuggestions } from '@/lib/insightsEngine';
import { generateSmartInsights, simulateScenario } from '@/lib/aiService';
import { calculateFinancialHealthScore } from '@/lib/healthScore';
import { Sparkles, TrendingUp, AlertTriangle, Lightbulb, BarChart3, RefreshCw, Play, ChevronDown, ChevronUp } from 'lucide-react';

function formatCurrency(amount, currency) {
    try { return new Intl.NumberFormat(undefined, { style: 'currency', currency, maximumFractionDigits: 0 }).format(amount); }
    catch { return `${currency} ${Number(amount || 0).toLocaleString()}`; }
}

const INSIGHT_STYLES = {
    warning: { icon: AlertTriangle, color: '#ef4444', bg: 'bg-red-500/10', border: 'border-red-500/30' },
    opportunity: { icon: TrendingUp, color: '#10b981', bg: 'bg-emerald-500/10', border: 'border-emerald-500/30' },
    tip: { icon: Lightbulb, color: '#f59e0b', bg: 'bg-amber-500/10', border: 'border-amber-500/30' },
    success: { icon: Sparkles, color: '#6366f1', bg: 'bg-indigo-500/10', border: 'border-indigo-500/30' },
    projection: { icon: BarChart3, color: '#8b5cf6', bg: 'bg-purple-500/10', border: 'border-purple-500/30' },
};

const SCENARIOS = [
    { id: 'increase_sip', label: 'Increase Monthly SIP', icon: '📈', desc: 'What if you invested more each month?', paramLabel: 'New Monthly Amount', paramKey: 'newAmount', paramType: 'currency' },
    { id: 'market_crash', label: 'Market Crash Scenario', icon: '📉', desc: 'How would a 35% crash affect your portfolio?', paramLabel: null },
    { id: 'early_retirement', label: 'Early Retirement', icon: '🏖️', desc: 'What if you retire earlier than planned?', paramLabel: 'Years Earlier', paramKey: 'years', paramType: 'number' },
    { id: 'lump_sum', label: 'Lump Sum Investment', icon: '💰', desc: 'Impact of investing a large amount today', paramLabel: 'Lump Sum Amount', paramKey: 'amount', paramType: 'currency' },
    { id: 'change_risk', label: 'Switch Risk Profile', icon: '⚖️', desc: 'What if you changed your risk tolerance?', paramLabel: 'New Profile', paramKey: 'newProfile', paramType: 'select', options: ['conservative', 'moderate', 'aggressive'] },
];

function InsightCard({ insight, currency }) {
    const style = INSIGHT_STYLES[insight.type] || INSIGHT_STYLES.tip;
    const Icon = style.icon;
    return (
        <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className={`p-4 rounded-2xl border ${style.bg} ${style.border} flex gap-3`}
        >
            <div className="p-1.5 rounded-lg flex-shrink-0" style={{ background: `${style.color}20` }}>
                <Icon className="h-3.5 w-3.5" style={{ color: style.color }} />
            </div>
            <div>
                {insight.title && <p className="text-xs font-semibold text-zinc-300 mb-0.5">{insight.title}</p>}
                <p className="text-xs text-zinc-400 leading-relaxed">{insight.text}</p>
            </div>
        </motion.div>
    );
}

function MarkdownText({ text }) {
    if (!text) return null;
    return (
        <div className="text-sm text-zinc-300 leading-relaxed whitespace-pre-wrap">
            {text.split('\n').map((line, i) => {
                const boldLine = line.split(/(\*\*[^*]+\*\*)/g).map((part, j) =>
                    part.startsWith('**') && part.endsWith('**')
                        ? <strong key={j} className="font-semibold text-zinc-100">{part.slice(2, -2)}</strong>
                        : <span key={j}>{part}</span>
                );
                return <span key={i}>{boldLine}{i < text.split('\n').length - 1 && <br />}</span>;
            })}
        </div>
    );
}

export default function Insights() {
    const { userProfile, riskProfile, portfolio } = useApp();
    const currency = userProfile?.currency || 'USD';

    const healthScore = calculateFinancialHealthScore(userProfile, riskProfile, portfolio);
    const localInsights = generateLocalInsights(userProfile, riskProfile, portfolio, healthScore);
    const diversificationScore = getDiversificationScore(portfolio);
    const rebalancingTips = getRebalancingSuggestions(portfolio, riskProfile);

    const [aiInsights, setAiInsights] = useState([]);
    const [aiLoading, setAiLoading] = useState(false);
    const [selectedScenario, setSelectedScenario] = useState(null);
    const [scenarioParam, setScenarioParam] = useState('');
    const [scenarioResult, setScenarioResult] = useState('');
    const [scenarioLoading, setScenarioLoading] = useState(false);

    useEffect(() => {
        if (userProfile && portfolio && aiInsights.length === 0) {
            setAiLoading(true);
            generateSmartInsights(userProfile, riskProfile, portfolio, healthScore)
                .then(setAiInsights)
                .finally(() => setAiLoading(false));
        }
    }, []);

    const runScenario = async () => {
        if (!selectedScenario) return;
        setScenarioLoading(true);
        setScenarioResult('');
        const params = selectedScenario.paramKey ? { [selectedScenario.paramKey]: scenarioParam } : {};
        try {
            const result = await simulateScenario(selectedScenario.id, params, userProfile, riskProfile, portfolio);
            setScenarioResult(result);
        } catch {
            setScenarioResult('Unable to run simulation. Please try again.');
        } finally {
            setScenarioLoading(false);
        }
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold text-white">AI Financial Insights</h1>
                <p className="text-zinc-400 text-sm mt-1">Smart analysis & scenario simulation powered by AI</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Local Insights */}
                <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-5">
                    <h3 className="font-semibold text-zinc-200 mb-4 flex items-center gap-2">
                        <Lightbulb className="h-4 w-4 text-amber-400" />
                        Smart Financial Insights
                    </h3>
                    <div className="space-y-3">
                        {localInsights.length > 0 ? localInsights.map((ins, i) => (
                            <InsightCard key={i} insight={ins} currency={currency} />
                        )) : (
                            <p className="text-zinc-600 text-sm">Complete your profile to get personalized insights</p>
                        )}
                    </div>
                </div>

                {/* AI Insights */}
                <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-5">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="font-semibold text-zinc-200 flex items-center gap-2">
                            <Sparkles className="h-4 w-4 text-indigo-400" />
                            Gemini AI Analysis
                        </h3>
                        <button
                            onClick={() => { setAiInsights([]); setAiLoading(true); generateSmartInsights(userProfile, riskProfile, portfolio, healthScore).then(setAiInsights).finally(() => setAiLoading(false)); }}
                            className="p-1.5 rounded-lg hover:bg-zinc-800 text-zinc-500 hover:text-zinc-300 transition-all"
                        >
                            <RefreshCw className={`h-3.5 w-3.5 ${aiLoading ? 'animate-spin' : ''}`} />
                        </button>
                    </div>
                    {aiLoading ? (
                        <div className="space-y-3">
                            {[...Array(4)].map((_, i) => (
                                <div key={i} className="h-16 bg-zinc-800 rounded-xl animate-pulse" />
                            ))}
                        </div>
                    ) : aiInsights.length > 0 ? (
                        <div className="space-y-3">
                            {aiInsights.map((ins, i) => (
                                <InsightCard key={i} insight={{ ...ins, title: ins.type }} currency={currency} />
                            ))}
                        </div>
                    ) : (
                        <p className="text-zinc-600 text-sm">AI insights require your profile and API key to be configured.</p>
                    )}
                </div>

                {/* Diversification Score */}
                <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-5">
                    <h3 className="font-semibold text-zinc-200 mb-4 flex items-center gap-2">
                        <BarChart3 className="h-4 w-4 text-emerald-400" />
                        Portfolio Scores
                    </h3>
                    <div className="space-y-4">
                        {/* Diversification score */}
                        <div>
                            <div className="flex justify-between text-sm mb-2">
                                <span className="text-zinc-400">Diversification Score</span>
                                <span className="font-bold" style={{ color: diversificationScore >= 70 ? '#10b981' : diversificationScore >= 40 ? '#f59e0b' : '#ef4444' }}>
                                    {diversificationScore}/100
                                </span>
                            </div>
                            <div className="h-2.5 bg-zinc-800 rounded-full overflow-hidden">
                                <motion.div
                                    initial={{ width: 0 }} animate={{ width: `${diversificationScore}%` }}
                                    transition={{ duration: 1, ease: 'easeOut' }}
                                    className="h-full rounded-full"
                                    style={{ background: diversificationScore >= 70 ? '#10b981' : diversificationScore >= 40 ? '#f59e0b' : '#ef4444' }}
                                />
                            </div>
                            <p className="text-xs text-zinc-600 mt-1">
                                {diversificationScore >= 70 ? 'Excellent diversification across multiple asset classes' :
                                    diversificationScore >= 40 ? 'Good spread — consider adding 1 more asset class' :
                                        'Limited diversification — portfolio could be concentrated'}
                            </p>
                        </div>

                        {/* Health score */}
                        {healthScore && (
                            <div>
                                <div className="flex justify-between text-sm mb-2">
                                    <span className="text-zinc-400">Financial Health Score</span>
                                    <span className="font-bold" style={{ color: healthScore.grade.color }}>{healthScore.score}/100</span>
                                </div>
                                <div className="h-2.5 bg-zinc-800 rounded-full overflow-hidden">
                                    <motion.div
                                        initial={{ width: 0 }} animate={{ width: `${healthScore.score}%` }}
                                        transition={{ duration: 1, ease: 'easeOut', delay: 0.2 }}
                                        className="h-full rounded-full"
                                        style={{ background: healthScore.grade.color }}
                                    />
                                </div>
                            </div>
                        )}

                        {/* Rebalancing */}
                        <div className="pt-3 border-t border-zinc-800">
                            <p className="text-xs font-semibold text-zinc-400 mb-2">Rebalancing Status</p>
                            {rebalancingTips.map((tip, i) => (
                                <div key={i} className={`flex gap-2 p-2.5 rounded-xl text-xs ${tip.type === 'balanced' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-400'}`}>
                                    <span>{tip.type === 'balanced' ? '✅' : '⚠️'}</span>
                                    <span>{tip.message}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Scenario Simulator */}
                <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-5">
                    <h3 className="font-semibold text-zinc-200 mb-4 flex items-center gap-2">
                        <Play className="h-4 w-4 text-purple-400" />
                        Scenario Simulator
                    </h3>
                    <div className="grid grid-cols-1 gap-2 mb-4">
                        {SCENARIOS.map(s => (
                            <button
                                key={s.id}
                                onClick={() => { setSelectedScenario(selectedScenario?.id === s.id ? null : s); setScenarioParam(''); setScenarioResult(''); }}
                                className={`flex items-center gap-3 p-3 rounded-xl text-left border transition-all ${selectedScenario?.id === s.id ? 'border-purple-500/40 bg-purple-500/10' : 'border-zinc-800 hover:border-zinc-700'}`}
                            >
                                <span className="text-xl">{s.icon}</span>
                                <div className="flex-1">
                                    <p className="text-sm font-medium text-zinc-200">{s.label}</p>
                                    <p className="text-xs text-zinc-500">{s.desc}</p>
                                </div>
                                {selectedScenario?.id === s.id ? <ChevronUp className="h-3.5 w-3.5 text-zinc-500" /> : <ChevronDown className="h-3.5 w-3.5 text-zinc-500" />}
                            </button>
                        ))}
                    </div>

                    <AnimatePresence>
                        {selectedScenario && (
                            <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                                className="overflow-hidden"
                            >
                                {selectedScenario.paramLabel && (
                                    <div className="mb-3">
                                        <label className="text-xs font-medium text-zinc-400 mb-1.5 block">{selectedScenario.paramLabel}</label>
                                        {selectedScenario.paramType === 'select' ? (
                                            <select
                                                value={scenarioParam}
                                                onChange={e => setScenarioParam(e.target.value)}
                                                className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2 text-sm text-zinc-100 focus:outline-none focus:border-purple-500/60"
                                            >
                                                <option value="">Select...</option>
                                                {selectedScenario.options?.map(o => <option key={o} value={o}>{o.charAt(0).toUpperCase() + o.slice(1)}</option>)}
                                            </select>
                                        ) : (
                                            <input
                                                type="number"
                                                value={scenarioParam}
                                                onChange={e => setScenarioParam(e.target.value)}
                                                placeholder={selectedScenario.paramType === 'currency' ? `Enter amount in ${currency}` : 'Enter number'}
                                                className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2 text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-purple-500/60"
                                            />
                                        )}
                                    </div>
                                )}
                                <button
                                    onClick={runScenario}
                                    disabled={scenarioLoading || (selectedScenario.paramLabel && !scenarioParam)}
                                    className={`w-full py-2.5 rounded-xl text-sm font-semibold transition-all flex items-center justify-center gap-2 ${scenarioLoading || (selectedScenario.paramLabel && !scenarioParam)
                                            ? 'bg-zinc-800 text-zinc-600 cursor-not-allowed'
                                            : 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white hover:shadow-md hover:shadow-purple-500/20'
                                        }`}
                                >
                                    {scenarioLoading ? <><RefreshCw className="h-3.5 w-3.5 animate-spin" /> Simulating...</> : <><Play className="h-3.5 w-3.5" /> Run Simulation</>}
                                </button>

                                {scenarioResult && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 8 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        className="mt-4 p-4 bg-zinc-900 border border-zinc-800 rounded-xl"
                                    >
                                        <p className="text-xs font-semibold text-purple-400 mb-2">Simulation Result</p>
                                        <MarkdownText text={scenarioResult} />
                                    </motion.div>
                                )}
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </div>
    );
}
