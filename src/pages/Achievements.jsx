import React, { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, Lock } from 'lucide-react';
import { evaluateAchievements } from '@/lib/achievements';
import { useApp } from '@/context/AppContext';
import ReactCanvasConfetti from 'react-canvas-confetti';

function AchievementCard({ ach, unlocked, index }) {
    return (
        <motion.div
            key={ach.id}
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.05 }}
            whileHover={unlocked ? { y: -4, transition: { duration: 0.18 } } : {}}
            className={`relative rounded-2xl p-4 border transition-all ${unlocked
                    ? 'border-zinc-700 bg-zinc-900/80 hover:border-zinc-600'
                    : 'border-zinc-800/50 bg-zinc-950/40 opacity-50'
                }`}
        >
            {unlocked && (
                <div
                    className="absolute inset-0 rounded-2xl opacity-10"
                    style={{ background: `radial-gradient(circle at top left, ${ach.color}, transparent 70%)` }}
                />
            )}
            <div className="flex items-start gap-3">
                <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl flex-shrink-0 relative"
                    style={{ background: unlocked ? `${ach.color}20` : '#27272a' }}
                >
                    {unlocked ? ach.icon : <Lock className="h-5 w-5 text-zinc-700" />}
                    {unlocked && (
                        <div
                            className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full flex items-center justify-center border border-zinc-900"
                            style={{ background: ach.color }}
                        >
                            <span className="text-[8px] text-white font-bold">✓</span>
                        </div>
                    )}
                </div>
                <div className="flex-1 min-w-0">
                    <p className={`text-sm font-semibold mb-0.5 ${unlocked ? 'text-zinc-200' : 'text-zinc-600'}`}>
                        {ach.title}
                    </p>
                    <p className="text-xs text-zinc-500 leading-relaxed">{ach.desc}</p>
                    {unlocked && (
                        <span
                            className="inline-block mt-1.5 text-[10px] font-semibold px-2 py-0.5 rounded-full"
                            style={{ background: `${ach.color}20`, color: ach.color }}
                        >
                            Unlocked ✨
                        </span>
                    )}
                </div>
            </div>
        </motion.div>
    );
}

export default function Achievements() {
    const { userProfile, portfolio, riskProfile } = useApp();
    const { unlocked, locked } = evaluateAchievements(userProfile, portfolio, riskProfile);
    const confettiRef = useRef(null);

    // Fire confetti if any achievements are unlocked
    useEffect(() => {
        if (unlocked.length > 0 && confettiRef.current) {
            setTimeout(() => {
                confettiRef.current?.({
                    particleCount: 80,
                    spread: 80,
                    origin: { y: 0.3 },
                    colors: ['#6366f1', '#f59e0b', '#10b981', '#ec4899', '#8b5cf6'],
                });
            }, 600);
        }
    }, [unlocked.length]);

    const progressPct = Math.round((unlocked.length / (unlocked.length + locked.length)) * 100);

    return (
        <div className="space-y-6">
            {/* Canvas confetti */}
            <ReactCanvasConfetti
                onInit={({ confetti }) => { confettiRef.current = confetti; }}
                style={{ position: 'fixed', pointerEvents: 'none', width: '100%', height: '100%', top: 0, left: 0, zIndex: 999 }}
            />

            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold text-white flex items-center gap-2">
                    <Trophy className="h-6 w-6 text-amber-400" />
                    Achievements
                </h1>
                <p className="text-zinc-400 text-sm mt-1">Milestones you've unlocked on your financial journey</p>
            </div>

            {/* Progress summary */}
            <div className="bg-gradient-to-r from-amber-500/10 to-orange-500/5 border border-amber-500/30 rounded-2xl p-5">
                <div className="flex items-center justify-between mb-3">
                    <div>
                        <p className="text-xs text-amber-400 font-semibold uppercase tracking-wider">Your Progress</p>
                        <p className="text-2xl font-bold text-white mt-0.5">
                            {unlocked.length} <span className="text-zinc-500 text-base font-normal">/ {unlocked.length + locked.length} badges</span>
                        </p>
                    </div>
                    <div className="text-right">
                        <p className="text-3xl font-bold text-amber-400">{progressPct}%</p>
                        <p className="text-xs text-zinc-500">complete</p>
                    </div>
                </div>
                <div className="h-2.5 bg-zinc-800 rounded-full overflow-hidden">
                    <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${progressPct}%` }}
                        transition={{ duration: 1.2, ease: 'easeOut', delay: 0.3 }}
                        className="h-full rounded-full bg-gradient-to-r from-amber-500 to-orange-400"
                    />
                </div>
                <p className="text-xs text-zinc-600 mt-2">
                    {locked.length > 0
                        ? `${locked.length} more to unlock — keep investing consistently!`
                        : '🎉 All achievements unlocked! You\'re a financial champion!'}
                </p>
            </div>

            {/* Unlocked Badges */}
            {unlocked.length > 0 && (
                <div>
                    <h3 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-amber-400" />
                        Unlocked ({unlocked.length})
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
                        {unlocked.map((ach, i) => (
                            <AchievementCard key={ach.id} ach={ach} unlocked={true} index={i} />
                        ))}
                    </div>
                </div>
            )}

            {/* Locked Badges */}
            {locked.length > 0 && (
                <div>
                    <h3 className="text-sm font-semibold text-zinc-600 uppercase tracking-wider mb-3 flex items-center gap-2">
                        <Lock className="h-3.5 w-3.5" />
                        Still Locked ({locked.length})
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
                        {locked.map((ach, i) => (
                            <AchievementCard key={ach.id} ach={ach} unlocked={false} index={i} />
                        ))}
                    </div>
                </div>
            )}

            {!userProfile && (
                <div className="text-center py-16 text-zinc-600">
                    <Trophy className="h-12 w-12 mx-auto mb-3 opacity-20" />
                    <p className="text-sm">Complete your profile to start unlocking achievements!</p>
                </div>
            )}
        </div>
    );
}
