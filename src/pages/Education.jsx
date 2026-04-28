import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useApp } from '@/context/AppContext';
import { getEducationAnswer } from '@/lib/aiService';
import { BookOpen, ChevronRight, RefreshCw, Sparkles, Search } from 'lucide-react';

const TOPICS = [
    {
        category: 'Investing Basics',
        color: '#f59e0b',
        items: [
            { id: 'etf', label: 'What is an ETF?', emoji: '📊' },
            { id: 'mutual funds', label: 'Mutual Funds explained', emoji: '💼' },
            { id: 'index fund', label: 'Index Fund investing', emoji: '📈' },
            { id: 'SIP investing', label: 'SIP — Systematic Investment Plan', emoji: '🔄' },
            { id: 'stock market basics', label: 'Stock Market basics', emoji: '🏛️' },
        ],
    },
    {
        category: 'Core Concepts',
        color: '#6366f1',
        items: [
            { id: 'compound interest', label: 'The Power of Compounding', emoji: '⚡' },
            { id: 'diversification', label: 'Diversification strategy', emoji: '🌐' },
            { id: 'risk vs return', label: 'Risk vs Return tradeoff', emoji: '⚖️' },
            { id: 'dollar cost averaging', label: 'Dollar Cost Averaging (DCA)', emoji: '💵' },
            { id: 'inflation impact', label: 'Inflation and your investments', emoji: '🌡️' },
        ],
    },
    {
        category: 'Advanced Topics',
        color: '#10b981',
        items: [
            { id: 'asset allocation', label: 'Asset Allocation strategy', emoji: '🗂️' },
            { id: 'portfolio rebalancing', label: 'Portfolio Rebalancing', emoji: '🔁' },
            { id: 'retirement planning', label: 'Retirement Planning 101', emoji: '🏖️' },
            { id: 'tax loss harvesting', label: 'Tax Loss Harvesting', emoji: '💰' },
            { id: 'bonds investing', label: 'How bonds work', emoji: '📋' },
        ],
    },
    {
        category: 'Cryptocurrencies',
        color: '#8b5cf6',
        items: [
            { id: 'bitcoin investment', label: 'Bitcoin as investment', emoji: '₿' },
            { id: 'crypto risk', label: 'Crypto investment risks', emoji: '⚠️' },
            { id: 'blockchain technology', label: 'Blockchain basics', emoji: '🔗' },
        ],
    },
];

function TopicCard({ topic, onSelect, isActive }) {
    return (
        <motion.button
            whileHover={{ x: 3 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onSelect(topic)}
            className={`w-full flex items-center gap-3 p-3 rounded-xl text-left border transition-all ${isActive ? 'border-amber-500/40 bg-amber-500/10' : 'border-zinc-800 hover:border-zinc-700 hover:bg-zinc-900/50'
                }`}
        >
            <span className="text-xl">{topic.emoji}</span>
            <span className={`text-sm flex-1 ${isActive ? 'text-amber-200 font-medium' : 'text-zinc-300'}`}>{topic.label}</span>
            <ChevronRight className={`h-3.5 w-3.5 flex-shrink-0 ${isActive ? 'text-amber-400' : 'text-zinc-600'}`} />
        </motion.button>
    );
}

function MarkdownText({ text }) {
    if (!text) return null;
    return (
        <div className="text-sm text-zinc-300 leading-relaxed whitespace-pre-wrap">
            {text.split('\n').map((line, i) => {
                const parts = line.split(/(\*\*[^*]+\*\*)/g).map((part, j) =>
                    part.startsWith('**') && part.endsWith('**')
                        ? <strong key={j} className="font-semibold text-zinc-100">{part.slice(2, -2)}</strong>
                        : <span key={j}>{part}</span>
                );
                return <div key={i} className={line.startsWith('**') ? 'mt-3 mb-1' : ''}>{parts}</div>;
            })}
        </div>
    );
}

export default function Education() {
    const { userProfile } = useApp();
    const [selectedTopic, setSelectedTopic] = useState(null);
    const [answer, setAnswer] = useState('');
    const [loading, setLoading] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [customQuestion, setCustomQuestion] = useState('');

    const handleTopicSelect = async (topic) => {
        if (selectedTopic?.id === topic.id && answer) return;
        setSelectedTopic(topic);
        setAnswer('');
        setLoading(true);
        try {
            const result = await getEducationAnswer(topic.label, userProfile);
            setAnswer(result);
        } catch {
            setAnswer('Unable to load explanation. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleCustomQuestion = async () => {
        if (!customQuestion.trim()) return;
        const fakeTopicObj = { id: 'custom', label: customQuestion, emoji: '❓' };
        setSelectedTopic(fakeTopicObj);
        setAnswer('');
        setLoading(true);
        try {
            const result = await getEducationAnswer(customQuestion, userProfile);
            setAnswer(result);
        } catch {
            setAnswer('Unable to load explanation. Please try again.');
        } finally {
            setLoading(false);
        }
        setCustomQuestion('');
    };

    const filteredTopics = TOPICS.map(cat => ({
        ...cat,
        items: cat.items.filter(t => !searchQuery || t.label.toLowerCase().includes(searchQuery.toLowerCase())),
    })).filter(cat => cat.items.length > 0);

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold text-white">Financial Education</h1>
                <p className="text-zinc-400 text-sm mt-1">Learn financial concepts with AI-powered explanations</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                {/* Topic List */}
                <div className="lg:col-span-2 space-y-4">
                    {/* Search */}
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={e => setSearchQuery(e.target.value)}
                            placeholder="Search topics..."
                            className="w-full bg-zinc-950 border border-zinc-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-amber-500/60"
                        />
                    </div>

                    {/* Custom question */}
                    <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-4">
                        <p className="text-xs font-semibold text-zinc-400 mb-2">Ask anything</p>
                        <div className="flex gap-2">
                            <input
                                type="text"
                                value={customQuestion}
                                onChange={e => setCustomQuestion(e.target.value)}
                                onKeyDown={e => e.key === 'Enter' && handleCustomQuestion()}
                                placeholder="E.g. What is a P/E ratio?"
                                className="flex-1 bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2 text-xs text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-amber-500/60"
                            />
                            <button
                                onClick={handleCustomQuestion}
                                disabled={!customQuestion.trim()}
                                className="p-2 rounded-xl bg-amber-500/20 border border-amber-500/30 text-amber-400 hover:bg-amber-500/30 transition-all disabled:opacity-40"
                            >
                                <ChevronRight className="h-4 w-4" />
                            </button>
                        </div>
                    </div>

                    {/* Topic categories */}
                    <div className="space-y-4 max-h-[calc(100vh-20rem)] overflow-y-auto pr-1">
                        {filteredTopics.map(cat => (
                            <div key={cat.category}>
                                <p className="text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: cat.color }}>{cat.category}</p>
                                <div className="space-y-1">
                                    {cat.items.map(topic => (
                                        <TopicCard
                                            key={topic.id}
                                            topic={topic}
                                            onSelect={handleTopicSelect}
                                            isActive={selectedTopic?.id === topic.id}
                                        />
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Content Area */}
                <div className="lg:col-span-3">
                    {!selectedTopic ? (
                        <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-8 flex flex-col items-center justify-center text-center h-full min-h-[400px]">
                            <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 mb-4">
                                <BookOpen className="h-8 w-8 text-amber-400" />
                            </div>
                            <h3 className="text-lg font-semibold text-zinc-200 mb-2">Choose a Topic</h3>
                            <p className="text-sm text-zinc-500 max-w-xs">Select any financial concept from the left to get a personalized AI-powered explanation.</p>
                        </div>
                    ) : (
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={selectedTopic.id}
                                initial={{ opacity: 0, y: 12 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -12 }}
                                className="bg-zinc-950 border border-zinc-800 rounded-2xl p-6"
                            >
                                <div className="flex items-start justify-between mb-5">
                                    <div className="flex items-center gap-3">
                                        <span className="text-3xl">{selectedTopic.emoji}</span>
                                        <div>
                                            <div className="flex items-center gap-2 mb-0.5">
                                                <Sparkles className="h-3.5 w-3.5 text-amber-400" />
                                                <span className="text-xs font-semibold text-amber-400 uppercase tracking-wider">AI Explanation</span>
                                            </div>
                                            <h2 className="text-lg font-bold text-zinc-100">{selectedTopic.label}</h2>
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => handleTopicSelect(selectedTopic)}
                                        className="p-1.5 rounded-lg hover:bg-zinc-800 text-zinc-500 hover:text-zinc-300 transition-all"
                                    >
                                        <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
                                    </button>
                                </div>

                                {loading ? (
                                    <div className="space-y-3">
                                        {[...Array(5)].map((_, i) => (
                                            <div key={i} className="h-4 bg-zinc-800 rounded animate-pulse" style={{ width: `${90 - i * 8}%` }} />
                                        ))}
                                    </div>
                                ) : (
                                    <div className="prose-dark">
                                        <MarkdownText text={answer} />
                                    </div>
                                )}

                                {!loading && answer && (
                                    <div className="mt-5 pt-4 border-t border-zinc-800">
                                        <p className="text-xs text-zinc-600">📚 Educational content only — not financial advice. Always consult a licensed advisor for major decisions.</p>
                                    </div>
                                )}
                            </motion.div>
                        </AnimatePresence>
                    )}
                </div>
            </div>
        </div>
    );
}
