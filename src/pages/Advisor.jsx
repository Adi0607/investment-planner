import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useApp, VIEWS } from '@/context/AppContext';
import { chatWithAdvisor, getAIStatus } from '@/lib/aiService';
import { calculateFinancialHealthScore } from '@/lib/healthScore';
import { getDiversificationScore } from '@/lib/insightsEngine';
import {
    Send, Bot, User, Sparkles, RefreshCw, Trash2, Brain,
    PieChart, Target, BookOpen, BarChart3, RefreshCcw, ChevronRight,
    TrendingUp, Shield, Lightbulb, Copy, Check, AlertTriangle, ExternalLink,
} from 'lucide-react';
import { VoiceMicButton, TTSButton } from '@/components/VoiceControls';

// ─── Capability definitions ───────────────────────────────────────────────────

const CAPABILITIES = [
    {
        id: 'portfolio',
        icon: PieChart,
        label: 'Portfolio Analysis',
        description: 'Understand your asset allocations, diversification quality, and how each investment works together',
        color: '#6366f1',
        gradient: 'from-indigo-500/20 to-violet-500/10',
        border: 'border-indigo-500/25',
    },
    {
        id: 'goals',
        icon: Target,
        label: 'Goal Planning',
        description: 'Map your investment path toward financial targets — get specific steps to reach them faster',
        color: '#f59e0b',
        gradient: 'from-amber-500/20 to-orange-500/10',
        border: 'border-amber-500/25',
    },
    {
        id: 'education',
        icon: BookOpen,
        label: 'Financial Education',
        description: 'Clear explanations of ETFs, bonds, compound interest, diversification, and more',
        color: '#10b981',
        gradient: 'from-emerald-500/20 to-teal-500/10',
        border: 'border-emerald-500/25',
    },
    {
        id: 'scenarios',
        icon: BarChart3,
        label: 'Scenario Planning',
        description: 'Test "what if" decisions — more SIP, early retirement, market crashes, lump sum investments',
        color: '#8b5cf6',
        gradient: 'from-purple-500/20 to-pink-500/10',
        border: 'border-purple-500/25',
    },
    {
        id: 'rebalancing',
        icon: RefreshCcw,
        label: 'Portfolio Rebalancing',
        description: 'Get alerts when your allocations drift and receive precise rebalancing instructions',
        color: '#14b8a6',
        gradient: 'from-teal-500/20 to-cyan-500/10',
        border: 'border-teal-500/25',
    },
];

// ─── Question categories ──────────────────────────────────────────────────────

const QUESTION_CATEGORIES = [
    {
        id: 'portfolio',
        label: '📊 Portfolio',
        color: '#6366f1',
        questions: [
            'Give me a full analysis of my portfolio',
            'Is my diversification strategy optimal?',
            'Which asset class should I increase or reduce?',
            'Explain why each asset is in my portfolio',
            'When should I consider rebalancing?',
        ],
    },
    {
        id: 'goals',
        label: '🎯 Goals',
        color: '#f59e0b',
        questions: [
            'Am I on track to reach my financial goal?',
            'How can I reach my target amount faster?',
            'What SIP amount do I need to retire early?',
            'Show me a projection if I increase my SIP by 20%',
            'What will my portfolio be worth in 20 years?',
        ],
    },
    {
        id: 'education',
        label: '📚 Education',
        color: '#10b981',
        questions: [
            'Explain compound interest with an example',
            'What is the difference between ETFs and mutual funds?',
            'How does inflation erode my investment returns?',
            'Explain the 4% withdrawal rule for retirement',
            'What is dollar cost averaging and should I use it?',
        ],
    },
    {
        id: 'scenarios',
        label: '🔮 Scenarios',
        color: '#8b5cf6',
        questions: [
            'What if I invest double my current SIP amount?',
            'How would a 30% market crash affect my portfolio?',
            'What if I switch to an aggressive risk profile?',
            'Should I invest a lump sum or continue SIP?',
            'How does retiring 5 years early change my plan?',
        ],
    },
    {
        id: 'risk',
        label: '⚠️ Risk',
        color: '#ef4444',
        questions: [
            'Is my portfolio too risky for my age?',
            'How can I reduce my portfolio risk?',
            'What is sequence of returns risk in retirement?',
            'How much volatility should I expect annually?',
            'What is my maximum drawdown risk?',
        ],
    },
];

// ─── Context stat chips ───────────────────────────────────────────────────────

function getContextChips(userProfile, riskProfile, portfolio, healthScore, divScore) {
    const cur = userProfile?.currency || 'USD';
    const monthly = (userProfile?.monthlyInvestment || 0).toLocaleString();
    return [
        { label: `${riskProfile?.label || 'Moderate'} Investor`, color: riskProfile?.color || '#6366f1', icon: Shield },
        { label: `${cur} ${monthly}/mo`, color: '#f59e0b', icon: TrendingUp },
        { label: `${userProfile?.timeHorizon || 10}yr horizon`, color: '#10b981', icon: Target },
        { label: `Health ${healthScore?.score || 0}/100`, color: healthScore?.grade?.color || '#6366f1', icon: Sparkles },
        { label: `Diversification ${divScore}/100`, color: '#8b5cf6', icon: PieChart },
    ];
}

// ─── Markdown renderer ────────────────────────────────────────────────────────

function MarkdownMessage({ text }) {
    const lines = text.split('\n');
    return (
        <div className="space-y-1 text-sm leading-relaxed">
            {lines.map((line, i) => {
                // Bold headers (lines that are entirely **text**)
                const fullBold = line.match(/^\*\*(.+)\*\*$/);
                if (fullBold) {
                    return (
                        <p key={i} className="font-bold text-zinc-100 mt-3 first:mt-0 text-[13px] uppercase tracking-wide border-b border-zinc-800 pb-1">
                            {fullBold[1]}
                        </p>
                    );
                }
                // Bullet points
                if (line.startsWith('• ') || line.startsWith('- ') || line.startsWith('* ')) {
                    const content = line.slice(2);
                    return (
                        <div key={i} className="flex gap-2 items-start">
                            <span className="text-indigo-400 mt-0.5 flex-shrink-0">•</span>
                            <span className="text-zinc-300">{renderInlineBold(content)}</span>
                        </div>
                    );
                }
                // Numbered list
                const numbered = line.match(/^(\d+)\.\s(.+)/);
                if (numbered) {
                    return (
                        <div key={i} className="flex gap-2 items-start">
                            <span className="text-indigo-400 font-semibold flex-shrink-0 text-xs mt-0.5">{numbered[1]}.</span>
                            <span className="text-zinc-300">{renderInlineBold(numbered[2])}</span>
                        </div>
                    );
                }
                // Empty line
                if (!line.trim()) return <div key={i} className="h-1" />;
                // Normal line with inline bold
                return <p key={i} className="text-zinc-300">{renderInlineBold(line)}</p>;
            })}
        </div>
    );
}

function renderInlineBold(text) {
    const parts = text.split(/(\*\*[^*]+\*\*)/g);
    return parts.map((part, j) =>
        part.startsWith('**') && part.endsWith('**')
            ? <strong key={j} className="font-semibold text-zinc-100">{part.slice(2, -2)}</strong>
            : <span key={j}>{part}</span>
    );
}

// ─── Chat bubble ──────────────────────────────────────────────────────────────

function ChatBubble({ message, onCopy }) {
    const isUser = message.role === 'user';
    const [copied, setCopied] = useState(false);

    const handleCopy = () => {
        navigator.clipboard.writeText(message.content);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className={`flex gap-3 group ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
        >
            {/* Avatar */}
            <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center shadow-md ${isUser
                ? 'bg-gradient-to-br from-amber-500/30 to-orange-500/20 border border-amber-500/40'
                : 'bg-gradient-to-br from-indigo-600/40 to-purple-600/30 border border-indigo-400/30'
                }`}>
                {isUser
                    ? <User className="h-3.5 w-3.5 text-amber-400" />
                    : <Bot className="h-3.5 w-3.5 text-indigo-300" />
                }
            </div>

            {/* Bubble */}
            <div className={`relative max-w-[82%] ${isUser ? 'items-end' : 'items-start'} flex flex-col`}>
                {!isUser && (
                    <span className="text-[10px] text-indigo-400 font-semibold mb-1 ml-1 tracking-wide">ARIA</span>
                )}
                <div className={`rounded-2xl px-4 py-3 ${isUser
                    ? 'bg-gradient-to-br from-amber-500/15 to-orange-500/10 border border-amber-500/25 rounded-tr-sm text-zinc-200'
                    : 'bg-zinc-900/90 border border-zinc-700/60 rounded-tl-sm'
                    }`}>
                    {isUser
                        ? <p className="text-sm leading-relaxed">{message.content}</p>
                        : <MarkdownMessage text={message.content} />
                    }
                </div>
                {/* Copy + TTS buttons for AI messages */}
                {!isUser && (
                    <div className="mt-1 ml-1 flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-all">
                        <button
                            onClick={handleCopy}
                            className="flex items-center gap-1 text-[10px] text-zinc-600 hover:text-zinc-400 transition-all"
                        >
                            {copied ? <Check className="h-2.5 w-2.5" /> : <Copy className="h-2.5 w-2.5" />}
                            {copied ? 'Copied' : 'Copy'}
                        </button>
                        <TTSButton text={message.content} />
                    </div>
                )}
            </div>
        </motion.div>
    );
}

// ─── Welcome screen ───────────────────────────────────────────────────────────

function WelcomeScreen({ userProfile, riskProfile, onSend, activeCategory, setActiveCategory }) {
    const userName = userProfile?.name?.split(' ')[0] || 'there';

    return (
        <div className="flex-1 overflow-y-auto">
            <div className="p-6 max-w-2xl mx-auto">
                {/* Aria identity */}
                <motion.div
                    initial={{ opacity: 0, y: -16 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-center mb-6"
                >
                    <div className="relative inline-block mb-4">
                        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 via-purple-500 to-violet-600 flex items-center justify-center shadow-xl shadow-indigo-500/25">
                            <Brain className="h-8 w-8 text-white" />
                        </div>
                        <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-emerald-500 border-2 border-zinc-950 flex items-center justify-center">
                            <span className="text-[7px] font-bold text-white">AI</span>
                        </div>
                    </div>
                    <h2 className="text-xl font-bold text-white mb-1">
                        Hello, {userName}! I'm <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">Aria</span>
                    </h2>
                    <p className="text-zinc-400 text-sm max-w-md mx-auto leading-relaxed">
                        Your AI financial advisor — I've fully analyzed your{' '}
                        <span className="text-indigo-300 font-medium">{riskProfile?.label?.toLowerCase() || 'moderate'} investor</span>{' '}
                        profile and am ready to give you expert, personalized financial guidance.
                    </p>
                </motion.div>

                {/* Capability cards — 2×3 grid */}
                <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mb-6"
                >
                    {CAPABILITIES.map((cap, i) => {
                        const Icon = cap.icon;
                        return (
                            <motion.button
                                key={cap.id}
                                initial={{ opacity: 0, y: 12 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.1 + i * 0.06 }}
                                whileHover={{ y: -3, transition: { duration: 0.18 } }}
                                onClick={() => {
                                    const cat = QUESTION_CATEGORIES.find(c => c.id === cap.id) || QUESTION_CATEGORIES[0];
                                    const idx = QUESTION_CATEGORIES.indexOf(cat);
                                    setActiveCategory(idx >= 0 ? idx : 0);
                                }}
                                className={`text-left p-4 rounded-2xl border bg-gradient-to-br ${cap.gradient} ${cap.border} hover:border-opacity-60 transition-all group`}
                            >
                                <div className="p-1.5 rounded-lg inline-flex mb-2.5" style={{ background: `${cap.color}20` }}>
                                    <Icon className="h-4 w-4" style={{ color: cap.color }} />
                                </div>
                                <p className="text-sm font-semibold text-zinc-200 mb-1">{cap.label}</p>
                                <p className="text-xs text-zinc-500 leading-relaxed">{cap.description}</p>
                            </motion.button>
                        );
                    })}
                </motion.div>

                {/* Question categories */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.4 }}
                >
                    <p className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-3">Start with a suggested question</p>

                    {/* Category tabs */}
                    <div className="flex gap-1.5 mb-3 overflow-x-auto pb-1 no-scrollbar">
                        {QUESTION_CATEGORIES.map((cat, i) => (
                            <button
                                key={cat.id}
                                onClick={() => setActiveCategory(i)}
                                className={`flex-shrink-0 text-xs px-3 py-1.5 rounded-lg font-medium transition-all ${activeCategory === i
                                    ? 'text-white shadow-sm'
                                    : 'text-zinc-500 hover:text-zinc-300 bg-zinc-900/50'
                                    }`}
                                style={activeCategory === i ? { background: `${cat.color}25`, border: `1px solid ${cat.color}40`, color: cat.color } : {}}
                            >
                                {cat.label}
                            </button>
                        ))}
                    </div>

                    {/* Questions list */}
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={activeCategory}
                            initial={{ opacity: 0, x: 8 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -8 }}
                            transition={{ duration: 0.2 }}
                            className="space-y-2"
                        >
                            {QUESTION_CATEGORIES[activeCategory].questions.map((q) => (
                                <motion.button
                                    key={q}
                                    whileHover={{ x: 4 }}
                                    onClick={() => onSend(q)}
                                    className="w-full text-left flex items-center gap-3 p-3.5 rounded-xl border border-zinc-800 hover:border-zinc-600 bg-zinc-900/30 hover:bg-zinc-900/60 text-zinc-400 hover:text-zinc-200 transition-all group"
                                >
                                    <ChevronRight className="h-3.5 w-3.5 text-zinc-700 group-hover:text-zinc-400 flex-shrink-0 transition-all" />
                                    <span className="text-sm">{q}</span>
                                </motion.button>
                            ))}
                        </motion.div>
                    </AnimatePresence>
                </motion.div>
            </div>
        </div>
    );
}

// ─── Typing indicator ─────────────────────────────────────────────────────────

function TypingIndicator() {
    return (
        <div className="flex gap-3">
            <div className="w-8 h-8 rounded-full flex items-center justify-center bg-gradient-to-br from-indigo-600/40 to-purple-600/30 border border-indigo-400/30 flex-shrink-0">
                <Bot className="h-3.5 w-3.5 text-indigo-300" />
            </div>
            <div className="bg-zinc-900/90 border border-zinc-700/60 rounded-2xl rounded-tl-sm px-5 py-3.5">
                <div className="flex gap-1.5 items-center">
                    {[0, 1, 2].map(i => (
                        <motion.div
                            key={i}
                            className="w-2 h-2 rounded-full bg-indigo-400"
                            animate={{ scale: [1, 1.4, 1], opacity: [0.5, 1, 0.5] }}
                            transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.22 }}
                        />
                    ))}
                    <span className="text-xs text-zinc-600 ml-1">Aria is thinking…</span>
                </div>
            </div>
        </div>
    );
}

// ─── Main Advisor component ───────────────────────────────────────────────────

export default function Advisor() {
    const { userProfile, riskProfile, portfolio, chatHistory, addChatMessage, clearChatHistory } = useApp();
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const [activeCategory, setActiveCategory] = useState(0);
    const bottomRef = useRef(null);
    const inputRef = useRef(null);

    const healthScore = calculateFinancialHealthScore(userProfile, riskProfile, portfolio);
    const divScore = getDiversificationScore(portfolio);
    const contextChips = getContextChips(userProfile, riskProfile, portfolio, healthScore, divScore);
    const aiStatus = getAIStatus();

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [chatHistory, loading]);

    const sendMessage = useCallback(async (text) => {
        if (!text?.trim() || loading) return;
        const userMsg = { role: 'user', content: text };
        addChatMessage(userMsg);
        setInput('');
        setLoading(true);
        setTimeout(() => inputRef.current?.focus(), 100);

        try {
            const response = await chatWithAdvisor(
                text,
                [...chatHistory, userMsg],
                userProfile,
                riskProfile,
                portfolio,
                healthScore
            );
            addChatMessage({ role: 'model', content: response });
        } catch {
            addChatMessage({
                role: 'model',
                content: "I'm having trouble connecting to Gemini right now. Please check your API key and try again.\n\n**Quick tip:** Make sure your VITE_GEMINI_API_KEY is set in your .env file.",
            });
        } finally {
            setLoading(false);
        }
    }, [loading, chatHistory, userProfile, riskProfile, portfolio, healthScore, addChatMessage]);

    const hasMessages = chatHistory.length > 0;

    const quickSuggestions = [
        'Analyze my portfolio',
        'How to reach my goal faster?',
        'Explain compound interest',
        'What if I double my SIP?',
        'Is my portfolio too risky?',
    ];

    return (
        <div className="flex flex-col h-[calc(100vh-4.5rem)] max-w-4xl mx-auto">

            {/* ── Header ─────────────────────────────────────────────────────── */}
            <div className="flex items-center justify-between mb-3 flex-shrink-0">
                <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
                        <Brain className="h-4.5 w-4.5 text-white h-[18px] w-[18px]" />
                    </div>
                    <div>
                        <div className="flex items-center gap-2">
                            <h1 className="text-lg font-bold text-white">Aria</h1>
                            <span className="text-xs text-zinc-500 font-medium">AI Financial Advisor</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                            <div className={`w-1.5 h-1.5 rounded-full animate-pulse ${aiStatus.geminiConfigured ? 'bg-emerald-400' : 'bg-amber-400'}`} />
                            <span className="text-[11px] text-zinc-500">
                                {aiStatus.geminiConfigured ? 'Powered by Gemini · Full profile loaded' : 'Offline — API key not configured'}
                            </span>
                        </div>
                    </div>
                </div>
                {hasMessages && (
                    <button
                        onClick={clearChatHistory}
                        title="Clear conversation"
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-500 hover:text-red-400 hover:border-red-500/30 hover:bg-red-500/5 transition-all text-xs"
                    >
                        <Trash2 className="h-3 w-3" />
                        Clear chat
                    </button>
                )}
            </div>

            {/* API Key Warning Banner */}
            {!aiStatus.geminiConfigured && (
                <motion.div
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-3 flex-shrink-0 flex items-start gap-3 p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30"
                >
                    <AlertTriangle className="h-4 w-4 text-amber-400 mt-0.5 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-amber-300 mb-0.5">Gemini API key not configured</p>
                        <p className="text-xs text-zinc-400">
                            Create a <code className="text-zinc-200 bg-zinc-800 px-1 rounded">.env</code> file with{' '}
                            <code className="text-zinc-200 bg-zinc-800 px-1 rounded">VITE_GEMINI_API_KEY=your_key</code>,
                            then restart the dev server. Get a free key at{' '}
                            <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener noreferrer" className="text-amber-400 hover:underline inline-flex items-center gap-0.5">
                                aistudio.google.com <ExternalLink className="h-2.5 w-2.5" />
                            </a>
                        </p>
                    </div>
                </motion.div>
            )}

            {/* ── Context chips ───────────────────────────────────────────────── */}
            <div className="flex gap-2 mb-3 overflow-x-auto pb-0.5 flex-shrink-0 no-scrollbar">
                {contextChips.map(chip => {
                    const Icon = chip.icon;
                    return (
                        <div
                            key={chip.label}
                            className="flex-shrink-0 flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border"
                            style={{ borderColor: `${chip.color}30`, background: `${chip.color}10`, color: chip.color }}
                        >
                            <Icon className="h-2.5 w-2.5" />
                            {chip.label}
                        </div>
                    );
                })}
            </div>

            {/* ── Main chat panel ─────────────────────────────────────────────── */}
            <div className="flex-1 bg-zinc-950 border border-zinc-800 rounded-2xl flex flex-col overflow-hidden shadow-xl">

                {/* Welcome screen (no messages yet) */}
                {!hasMessages && (
                    <WelcomeScreen
                        userProfile={userProfile}
                        riskProfile={riskProfile}
                        onSend={sendMessage}
                        activeCategory={activeCategory}
                        setActiveCategory={setActiveCategory}
                    />
                )}

                {/* Message thread */}
                {hasMessages && (
                    <div className="flex-1 p-5 space-y-5 overflow-y-auto">
                        {chatHistory.map((msg, i) => (
                            <ChatBubble key={i} message={msg} />
                        ))}
                        {loading && <TypingIndicator />}
                        <div ref={bottomRef} />
                    </div>
                )}

                {/* Quick follow-up chips (when chat is active) */}
                {hasMessages && !loading && (
                    <div className="px-4 py-2 border-t border-zinc-800/60 flex gap-2 overflow-x-auto no-scrollbar flex-shrink-0">
                        {quickSuggestions.map(q => (
                            <button
                                key={q}
                                onClick={() => sendMessage(q)}
                                className="flex-shrink-0 text-[11px] px-3 py-1.5 rounded-full border border-zinc-800 text-zinc-500 hover:text-indigo-300 hover:border-indigo-500/40 hover:bg-indigo-500/5 transition-all whitespace-nowrap"
                            >
                                {q}
                            </button>
                        ))}
                    </div>
                )}

                {/* Input area */}
                <div className="p-4 flex-shrink-0 border-t border-zinc-800">
                    <div className="flex gap-3 items-end">
                        <div className="flex-1 relative">
                            <textarea
                                ref={inputRef}
                                rows={1}
                                value={input}
                                onChange={e => {
                                    setInput(e.target.value);
                                    e.target.style.height = 'auto';
                                    e.target.style.height = Math.min(e.target.scrollHeight, 120) + 'px';
                                }}
                                onKeyDown={e => {
                                    if (e.key === 'Enter' && !e.shiftKey) {
                                        e.preventDefault();
                                        sendMessage(input);
                                    }
                                }}
                                placeholder="Ask Aria anything about finance, your portfolio, or goals… (Enter to send)"
                                className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-4 py-3 text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-indigo-500/60 focus:ring-1 focus:ring-indigo-500/15 transition-all resize-none leading-snug"
                                disabled={loading}
                                style={{ minHeight: '44px' }}
                            />
                        </div>
                        {/* Voice mic button */}
                        <VoiceMicButton
                            onTranscript={(t) => { setInput((prev) => prev ? prev + ' ' + t : t); }}
                            disabled={loading}
                        />
                        <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.92 }}
                            onClick={() => sendMessage(input)}
                            disabled={!input.trim() || loading}
                            className={`flex-shrink-0 w-11 h-11 rounded-xl transition-all flex items-center justify-center shadow-md ${input.trim() && !loading
                                ? 'bg-gradient-to-br from-indigo-500 to-purple-600 text-white hover:shadow-indigo-500/30 hover:shadow-lg'
                                : 'bg-zinc-800 text-zinc-600 cursor-not-allowed'
                                }`}
                        >
                            {loading
                                ? <RefreshCw className="h-4 w-4 animate-spin" />
                                : <Send className="h-4 w-4" />
                            }
                        </motion.button>
                    </div>
                    <p className="text-[10px] text-zinc-700 mt-2 text-center">
                        Aria provides educational insights only · Always consult a licensed financial advisor for major decisions · Shift+Enter for new line
                    </p>
                </div>
            </div>
        </div>
    );
}
