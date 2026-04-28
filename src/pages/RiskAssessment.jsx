import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useApp } from '@/context/AppContext';
import { riskQuestions } from '@/data/investmentData';
import { Shield, ChevronRight, Brain } from 'lucide-react';

export default function RiskAssessment() {
    const { submitRiskAnswers } = useApp();
    const [answers, setAnswers] = useState({});
    const [currentQ, setCurrentQ] = useState(0);
    const [submitting, setSubmitting] = useState(false);

    const question = riskQuestions[currentQ];
    const totalQuestions = riskQuestions.length;
    const progress = ((currentQ) / totalQuestions) * 100;
    const answered = answers[question.id] !== undefined;

    const selectOption = (qId, index) => {
        setAnswers((prev) => ({ ...prev, [qId]: index }));
    };

    const handleNext = () => {
        if (currentQ < totalQuestions - 1) {
            setCurrentQ(currentQ + 1);
        } else {
            handleSubmit();
        }
    };

    const handleSubmit = async () => {
        setSubmitting(true);
        await new Promise(r => setTimeout(r, 1200));
        submitRiskAnswers(answers);
    };

    if (submitting) {
        return (
            <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
                <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="text-center space-y-6"
                >
                    <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
                        className="w-16 h-16 rounded-full border-4 border-amber-500/20 border-t-amber-500 mx-auto"
                    />
                    <div>
                        <h2 className="text-2xl font-bold text-white mb-2">Analyzing Your Profile...</h2>
                        <p className="text-zinc-400 text-sm">Building your personalized investment plan</p>
                    </div>
                </motion.div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center p-4">
            <div className="w-full max-w-xl">
                {/* Header */}
                <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-8">
                    <div className="inline-flex p-3 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 mb-4 shadow-lg shadow-indigo-500/20">
                        <Brain className="h-7 w-7 text-white" />
                    </div>
                    <h1 className="text-2xl font-bold text-white mb-1">Risk Assessment</h1>
                    <p className="text-zinc-400 text-sm">Answer {totalQuestions} questions to determine your risk profile</p>
                </motion.div>

                {/* Progress */}
                <div className="mb-6">
                    <div className="flex justify-between text-xs text-zinc-500 mb-2">
                        <span>Question {currentQ + 1} of {totalQuestions}</span>
                        <span>{Math.round(progress)}% complete</span>
                    </div>
                    <div className="h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                        <motion.div
                            className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full"
                            animate={{ width: `${progress}%` }}
                            transition={{ duration: 0.4, ease: 'easeOut' }}
                        />
                    </div>
                </div>

                {/* Question Card */}
                <AnimatePresence mode="wait">
                    <motion.div
                        key={currentQ}
                        initial={{ opacity: 0, y: 20, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -20, scale: 0.98 }}
                        transition={{ duration: 0.3 }}
                        className="bg-zinc-950 border border-zinc-800 rounded-2xl p-6 shadow-2xl"
                    >
                        <div className="flex items-start gap-3 mb-6">
                            <div className="flex-shrink-0 w-8 h-8 rounded-xl bg-indigo-500/20 border border-indigo-500/40 flex items-center justify-center text-sm font-bold text-indigo-400">
                                {currentQ + 1}
                            </div>
                            <h2 className="text-lg font-semibold text-zinc-100 leading-snug pt-0.5">{question.question}</h2>
                        </div>

                        <div className="space-y-3">
                            {question.options.map((option, idx) => {
                                const isSelected = answers[question.id] === idx;
                                return (
                                    <motion.button
                                        key={idx}
                                        whileHover={{ scale: 1.01, x: 3 }}
                                        whileTap={{ scale: 0.99 }}
                                        onClick={() => selectOption(question.id, idx)}
                                        className={`w-full text-left p-4 rounded-xl border text-sm font-medium transition-all duration-200 ${isSelected
                                                ? 'bg-indigo-500/15 border-indigo-500/60 text-indigo-200 shadow-md shadow-indigo-500/10'
                                                : 'bg-zinc-900 border-zinc-700 text-zinc-400 hover:border-zinc-600 hover:text-zinc-300 hover:bg-zinc-800/80'
                                            }`}
                                    >
                                        <div className="flex items-center gap-3">
                                            <div className={`w-5 h-5 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-all ${isSelected ? 'border-indigo-500 bg-indigo-500' : 'border-zinc-600'
                                                }`}>
                                                {isSelected && <div className="w-2 h-2 rounded-full bg-white" />}
                                            </div>
                                            {option.label}
                                        </div>
                                    </motion.button>
                                );
                            })}
                        </div>

                        <div className="flex gap-3 mt-6 pt-6 border-t border-zinc-800">
                            {currentQ > 0 && (
                                <button
                                    onClick={() => setCurrentQ(currentQ - 1)}
                                    className="px-4 py-2.5 rounded-xl border border-zinc-700 text-zinc-400 hover:text-zinc-200 hover:border-zinc-600 transition-all text-sm"
                                >
                                    Back
                                </button>
                            )}
                            <motion.button
                                whileTap={{ scale: 0.97 }}
                                onClick={handleNext}
                                disabled={!answered}
                                className={`flex-1 flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl font-semibold text-sm transition-all ${answered
                                        ? 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white hover:shadow-lg hover:shadow-indigo-500/25'
                                        : 'bg-zinc-800 text-zinc-600 cursor-not-allowed'
                                    }`}
                            >
                                {currentQ < totalQuestions - 1 ? 'Next Question' : 'Analyze My Profile'}
                                <ChevronRight className="h-4 w-4" />
                            </motion.button>
                        </div>

                        {/* Risk indicator */}
                        <div className="mt-4 flex items-center gap-2">
                            <Shield className="h-3 w-3 text-zinc-600" />
                            <p className="text-xs text-zinc-600">Your answers are private and used only to personalize your plan</p>
                        </div>
                    </motion.div>
                </AnimatePresence>

                {/* Question dots */}
                <div className="flex justify-center gap-1.5 mt-5">
                    {riskQuestions.map((_, i) => (
                        <button
                            key={i}
                            onClick={() => { if (i <= currentQ || answers[riskQuestions[i].id] !== undefined) setCurrentQ(i); }}
                            className={`h-1.5 rounded-full transition-all duration-300 ${i === currentQ ? 'w-5 bg-indigo-500'
                                    : answers[riskQuestions[i].id] !== undefined ? 'w-2.5 bg-indigo-700'
                                        : 'w-1.5 bg-zinc-700'
                                }`}
                        />
                    ))}
                </div>
            </div>
        </div>
    );
}
