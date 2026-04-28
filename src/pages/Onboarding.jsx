import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useApp, VIEWS } from '@/context/AppContext';
import { currencies, financialGoals, employmentStatuses, allCurrencies } from '@/data/investmentData';
import { Gem, ArrowRight, ArrowLeft, User, Target, DollarSign, ChevronDown } from 'lucide-react';

const STEPS = [
    { id: 0, title: 'Personal Info', icon: User, description: 'Tell us about yourself' },
    { id: 1, title: 'Financial Goals', icon: Target, description: 'What are you investing for?' },
    { id: 2, title: 'Monthly Budget', icon: DollarSign, description: 'How much can you invest?' },
];

export default function Onboarding() {
    const { updateUserProfile, setView, userProfile } = useApp();
    const [step, setStep] = useState(0);
    const [form, setForm] = useState({
        name: userProfile?.name || '',
        age: userProfile?.age || '',
        employmentStatus: userProfile?.employmentStatus || '',
        currency: userProfile?.currency || 'USD',
        annualIncome: userProfile?.annualIncome || '',
        monthlyIncome: userProfile?.monthlyIncome || '',
        currentSavings: userProfile?.currentSavings || '',
        existingInvestments: userProfile?.existingInvestments || '',
        financialGoal: userProfile?.financialGoal || '',
        targetAmount: userProfile?.targetAmount || '',
        timeHorizon: userProfile?.timeHorizon || '',
        monthlyInvestment: userProfile?.monthlyInvestment || '',
    });

    const update = (field, value) => setForm((prev) => ({ ...prev, [field]: value }));

    const selectedCurrency = allCurrencies.find(c => c.code === form.currency) || { symbol: '$' };

    const canProceedStep0 = form.name && form.age && form.employmentStatus && form.currency;
    const canProceedStep1 = form.financialGoal && form.targetAmount && form.timeHorizon;
    const canProceedStep2 = form.monthlyInvestment;

    const handleNext = () => {
        if (step < 2) setStep(step + 1);
        else {
            updateUserProfile(form);
            setView(VIEWS.RISK_ASSESSMENT);
        }
    };

    const canProceed = [canProceedStep0, canProceedStep1, canProceedStep2][step];

    const inputClass = "w-full bg-zinc-900 border border-zinc-700 rounded-xl px-4 py-3 text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-amber-500/70 focus:ring-1 focus:ring-amber-500/30 transition-all text-sm";
    const labelClass = "block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2";

    return (
        <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center p-4">
            <div className="w-full max-w-xl">
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-center mb-8"
                >
                    <div className="inline-flex p-3 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 mb-4 shadow-lg shadow-amber-500/20">
                        <Gem className="h-8 w-8 text-white" />
                    </div>
                    <h1 className="text-3xl font-bold text-white mb-2">AI Investment Planner</h1>
                    <p className="text-zinc-400 text-sm">Your personalized financial advisor</p>
                </motion.div>

                {/* Step Progress */}
                <div className="flex items-center justify-center gap-2 mb-8">
                    {STEPS.map((s, i) => (
                        <React.Fragment key={s.id}>
                            <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium transition-all ${i === step ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
                                : i < step ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                                    : 'bg-zinc-800/50 text-zinc-600 border border-zinc-700'
                                }`}>
                                <s.icon className="h-3 w-3" />
                                {s.title}
                            </div>
                            {i < STEPS.length - 1 && <div className={`h-px w-4 ${i < step ? 'bg-emerald-500/50' : 'bg-zinc-700'}`} />}
                        </React.Fragment>
                    ))}
                </div>

                {/* Form Card */}
                <AnimatePresence mode="wait">
                    <motion.div
                        key={step}
                        initial={{ opacity: 0, x: 30 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -30 }}
                        transition={{ duration: 0.25 }}
                        className="bg-zinc-950 border border-zinc-800 rounded-2xl p-6 shadow-2xl"
                    >
                        <div className="mb-6">
                            <h2 className="text-xl font-bold text-white mb-1">{STEPS[step].title}</h2>
                            <p className="text-zinc-500 text-sm">{STEPS[step].description}</p>
                        </div>

                        {step === 0 && (
                            <div className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className={labelClass}>Your Name</label>
                                        <input className={inputClass} placeholder="John Doe" value={form.name} onChange={e => update('name', e.target.value)} />
                                    </div>
                                    <div>
                                        <label className={labelClass}>Age</label>
                                        <input className={inputClass} type="number" placeholder="28" min="18" max="80" value={form.age} onChange={e => update('age', e.target.value)} />
                                    </div>
                                </div>
                                <div>
                                    <label className={labelClass}>Employment Status</label>
                                    <div className="relative">
                                        <select className={inputClass + " appearance-none pr-10"} value={form.employmentStatus} onChange={e => update('employmentStatus', e.target.value)}>
                                            <option value="">Select status</option>
                                            {employmentStatuses.map(s => <option key={s} value={s}>{s}</option>)}
                                        </select>
                                        <ChevronDown className="absolute right-3 top-3.5 h-4 w-4 text-zinc-500 pointer-events-none" />
                                    </div>
                                </div>
                                <div>
                                    <label className={labelClass}>Currency</label>
                                    <div className="relative">
                                        <select className={inputClass + " appearance-none pr-10"} value={form.currency} onChange={e => update('currency', e.target.value)}>
                                            {Object.entries(currencies).map(([continent, opts]) => (
                                                <optgroup key={continent} label={continent}>
                                                    {opts.map(c => <option key={c.code} value={c.code}>{c.code} — {c.name}</option>)}
                                                </optgroup>
                                            ))}
                                        </select>
                                        <ChevronDown className="absolute right-3 top-3.5 h-4 w-4 text-zinc-500 pointer-events-none" />
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className={labelClass}>Annual Income ({selectedCurrency.symbol})</label>
                                        <input className={inputClass} type="number" placeholder="60000" value={form.annualIncome} onChange={e => update('annualIncome', e.target.value)} />
                                    </div>
                                    <div>
                                        <label className={labelClass}>Monthly Income ({selectedCurrency.symbol})</label>
                                        <input className={inputClass} type="number" placeholder="5000" value={form.monthlyIncome} onChange={e => update('monthlyIncome', e.target.value)} />
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className={labelClass}>Current Savings ({selectedCurrency.symbol})</label>
                                        <input className={inputClass} type="number" placeholder="10000" value={form.currentSavings} onChange={e => update('currentSavings', e.target.value)} />
                                    </div>
                                    <div>
                                        <label className={labelClass}>Existing Investments ({selectedCurrency.symbol})</label>
                                        <input className={inputClass} type="number" placeholder="5000" value={form.existingInvestments} onChange={e => update('existingInvestments', e.target.value)} />
                                    </div>
                                </div>
                            </div>
                        )}

                        {step === 1 && (
                            <div className="space-y-4">
                                <div>
                                    <label className={labelClass}>Primary Financial Goal</label>
                                    <div className="grid grid-cols-2 gap-2">
                                        {financialGoals.map(goal => (
                                            <button
                                                key={goal.id}
                                                onClick={() => update('financialGoal', goal.id)}
                                                className={`flex items-center gap-2 p-3 rounded-xl border text-sm font-medium transition-all ${form.financialGoal === goal.id
                                                    ? 'bg-amber-500/15 border-amber-500/60 text-amber-300'
                                                    : 'bg-zinc-900 border-zinc-700 text-zinc-400 hover:border-zinc-600 hover:text-zinc-300'
                                                    }`}
                                            >
                                                <span className="text-lg">{goal.icon}</span>
                                                <span className="text-left leading-tight">{goal.label}</span>
                                            </button>
                                        ))}
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className={labelClass}>Target Amount ({selectedCurrency.symbol})</label>
                                        <input className={inputClass} type="number" placeholder="500000" value={form.targetAmount} onChange={e => update('targetAmount', e.target.value)} />
                                    </div>
                                    <div>
                                        <label className={labelClass}>Time Horizon (years)</label>
                                        <input className={inputClass} type="number" placeholder="10" min="1" max="50" value={form.timeHorizon} onChange={e => update('timeHorizon', Math.min(50, Math.max(1, parseInt(e.target.value) || '')))} />
                                    </div>
                                </div>
                            </div>
                        )}

                        {step === 2 && (
                            <div className="space-y-5">
                                <div>
                                    <label className={labelClass}>Monthly Investment Capacity ({selectedCurrency.symbol})</label>
                                    <input
                                        className={inputClass + " text-lg"}
                                        type="number"
                                        placeholder="1000"
                                        value={form.monthlyInvestment}
                                        onChange={e => update('monthlyInvestment', e.target.value)}
                                    />
                                    <p className="text-xs text-zinc-600 mt-2">The amount you can consistently invest every month</p>
                                </div>

                                {form.monthlyIncome && form.monthlyInvestment && (
                                    <div className="p-4 rounded-xl bg-zinc-900 border border-zinc-800">
                                        <div className="flex justify-between text-sm">
                                            <span className="text-zinc-400">Investment Ratio</span>
                                            <span className="font-semibold text-amber-400">
                                                {Math.round((parseFloat(form.monthlyInvestment || 0) / parseFloat(form.monthlyIncome || 1)) * 100)}% of income
                                            </span>
                                        </div>
                                        <div className="mt-2 h-2 bg-zinc-800 rounded-full overflow-hidden">
                                            <div
                                                className="h-full bg-gradient-to-r from-amber-500 to-orange-500 rounded-full transition-all"
                                                style={{ width: `${Math.min(100, Math.round((parseFloat(form.monthlyInvestment || 0) / parseFloat(form.monthlyIncome || 1)) * 100))}%` }}
                                            />
                                        </div>
                                        <p className="text-xs text-zinc-600 mt-2">Recommended: invest 20–30% of monthly income</p>
                                    </div>
                                )}

                                <div className="p-4 rounded-xl bg-gradient-to-br from-indigo-900/20 to-purple-900/20 border border-indigo-700/30">
                                    <p className="text-xs text-zinc-400 leading-relaxed">
                                        💡 <strong className="text-zinc-300">Next Step:</strong> After submitting, we'll assess your risk tolerance through a short questionnaire to create your personalized investment plan.
                                    </p>
                                </div>
                            </div>
                        )}

                        {/* Navigation */}
                        <div className="flex gap-3 mt-6 pt-6 border-t border-zinc-800">
                            {step > 0 && (
                                <button
                                    onClick={() => setStep(step - 1)}
                                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-zinc-700 text-zinc-400 hover:text-zinc-200 hover:border-zinc-600 transition-all text-sm"
                                >
                                    <ArrowLeft className="h-4 w-4" /> Back
                                </button>
                            )}
                            <motion.button
                                whileTap={{ scale: 0.97 }}
                                onClick={handleNext}
                                disabled={!canProceed}
                                className={`flex-1 flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl font-semibold text-sm transition-all ${canProceed
                                    ? 'bg-gradient-to-r from-amber-500 to-orange-600 text-white hover:shadow-lg hover:shadow-amber-500/20'
                                    : 'bg-zinc-800 text-zinc-600 cursor-not-allowed'
                                    }`}
                            >
                                {step < 2 ? 'Continue' : 'Start Risk Assessment'}
                                <ArrowRight className="h-4 w-4" />
                            </motion.button>
                        </div>
                    </motion.div>
                </AnimatePresence>
            </div>
        </div>
    );
}
