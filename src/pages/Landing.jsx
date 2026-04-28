import React from 'react';
import { motion } from 'framer-motion';
import { useApp, VIEWS } from '@/context/AppContext';
import { Gem, Brain, BarChart3, MessageCircle, Calendar, Shield, ArrowRight, Sparkles } from 'lucide-react';

const features = [
    { icon: Brain, title: 'AI Risk Profiling', desc: 'Smart questionnaire classifies your risk tolerance', color: '#6366f1' },
    { icon: BarChart3, title: 'Portfolio Engine', desc: 'Data-driven allocation across diverse asset classes', color: '#f59e0b' },
    { icon: Calendar, title: 'SIP Scheduler', desc: 'Automated monthly investment plans with step-up', color: '#10b981' },
    { icon: MessageCircle, title: 'AI Advisor Chat', desc: 'Ask questions, get personalized financial guidance', color: '#ec4899' },
    { icon: Sparkles, title: 'Growth Projections', desc: 'Visual charts showing your path to financial goals', color: '#8b5cf6' },
    { icon: Shield, title: 'Plan Comparison', desc: 'Compare Conservative, Moderate & Aggressive strategies', color: '#14b8a6' },
];

export default function Landing() {
    const { setView } = useApp();

    return (
        <div className="min-h-screen bg-[#0a0a0a] overflow-x-hidden">
            {/* Grid background */}
            <div className="fixed inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:50px_50px] pointer-events-none" />

            {/* Glow orbs */}
            <div className="fixed top-1/4 left-1/4 w-96 h-96 rounded-full bg-amber-500/5 blur-3xl pointer-events-none" />
            <div className="fixed bottom-1/4 right-1/4 w-96 h-96 rounded-full bg-indigo-500/5 blur-3xl pointer-events-none" />

            <div className="relative z-10 max-w-5xl mx-auto px-6 py-20">
                {/* Hero */}
                <div className="text-center mb-20">
                    <motion.div
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ duration: 0.6, ease: 'backOut' }}
                        className="inline-flex p-4 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 mb-6 shadow-2xl shadow-amber-500/25"
                    >
                        <Gem className="h-10 w-10 text-white" />
                    </motion.div>

                    <motion.h1
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2, duration: 0.7 }}
                        className="text-5xl md:text-7xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-gray-200 via-white to-gray-300 mb-6 leading-tight"
                    >
                        AI Investment<br />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-orange-500">Planner Pro</span>
                    </motion.h1>

                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.4, duration: 0.6 }}
                        className="text-xl text-zinc-400 max-w-2xl mx-auto mb-10 leading-relaxed"
                    >
                        Your personal AI financial advisor. Get a customized investment plan, risk-tailored portfolio allocation, and intelligent guidance — all in minutes.
                    </motion.p>

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.6, duration: 0.5 }}
                        className="flex flex-col sm:flex-row gap-4 justify-center"
                    >
                        <motion.button
                            whileHover={{ scale: 1.03, y: -2 }}
                            whileTap={{ scale: 0.97 }}
                            onClick={() => setView(VIEWS.ONBOARDING)}
                            className="flex items-center justify-center gap-2 px-8 py-4 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-600 text-white font-bold text-lg shadow-2xl shadow-amber-500/30 hover:shadow-amber-500/50 transition-all"
                        >
                            Start Your Plan
                            <ArrowRight className="h-5 w-5" />
                        </motion.button>
                    </motion.div>
                </div>

                {/* Feature Grid */}
                <motion.div
                    initial={{ opacity: 0, y: 40 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.8, duration: 0.6 }}
                    className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-20"
                >
                    {features.map(({ icon: Icon, title, desc, color }, i) => (
                        <motion.div
                            key={title}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.9 + i * 0.08 }}
                            whileHover={{ y: -4, transition: { duration: 0.2 } }}
                            className="bg-zinc-950/80 border border-zinc-800 rounded-2xl p-5 backdrop-blur-sm hover:border-zinc-700 transition-colors"
                        >
                            <div className="p-2.5 rounded-xl inline-flex mb-3" style={{ background: `${color}15`, border: `1px solid ${color}30` }}>
                                <Icon className="h-5 w-5" style={{ color }} />
                            </div>
                            <h3 className="font-semibold text-zinc-200 mb-1">{title}</h3>
                            <p className="text-xs text-zinc-500 leading-relaxed">{desc}</p>
                        </motion.div>
                    ))}
                </motion.div>

                {/* How it works */}
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 1.4, duration: 0.6 }}
                    className="text-center"
                >
                    <h2 className="text-2xl font-bold text-zinc-200 mb-8">How it works</h2>
                    <div className="relative flex flex-col sm:flex-row gap-6 justify-between">
                        {[
                            { step: '01', label: 'Enter your financial profile', desc: 'Income, savings, goals' },
                            { step: '02', label: 'Complete risk assessment', desc: '7 smart questions' },
                            { step: '03', label: 'Receive your plan', desc: 'Portfolio + projections' },
                            { step: '04', label: 'Chat with AI advisor', desc: 'Ongoing guidance' },
                        ].map(({ step, label, desc }, i) => (
                            <div key={step} className="flex-1 relative">
                                {i < 3 && <div className="hidden sm:block absolute top-6 left-full w-full h-px bg-gradient-to-r from-zinc-700 to-transparent z-0" />}
                                <div className="relative z-10 flex flex-col items-center">
                                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-500/20 to-orange-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 font-bold text-sm mb-3">
                                        {step}
                                    </div>
                                    <p className="text-sm font-semibold text-zinc-300 mb-1">{label}</p>
                                    <p className="text-xs text-zinc-600">{desc}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                    <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.97 }}
                        onClick={() => setView(VIEWS.ONBOARDING)}
                        className="mt-12 flex items-center gap-2 px-8 py-3.5 rounded-xl bg-zinc-900 border border-zinc-700 text-zinc-200 font-semibold hover:border-amber-500/50 hover:text-amber-300 transition-all mx-auto"
                    >
                        Get Started — It's Free
                        <ArrowRight className="h-4 w-4" />
                    </motion.button>
                </motion.div>
            </div>
        </div>
    );
}
