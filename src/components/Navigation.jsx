import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useApp, VIEWS } from '@/context/AppContext';
import {
    LayoutDashboard, PieChart, Calendar, BarChart3, MessageCircle,
    LogOut, Gem, Target, Lightbulb, BookOpen, TrendingUp, Trophy,
} from 'lucide-react';
import NotificationBell from '@/components/NotificationBell';

const navGroups = [
    {
        label: 'Overview',
        items: [
            { view: VIEWS.DASHBOARD, label: 'Dashboard', icon: LayoutDashboard },
            { view: VIEWS.PORTFOLIO, label: 'Portfolio', icon: PieChart },
        ],
    },
    {
        label: 'Planning',
        items: [
            { view: VIEWS.GOALS, label: 'Financial Goals', icon: Target },
            { view: VIEWS.SCHEDULE, label: 'SIP Schedule', icon: TrendingUp },
            { view: VIEWS.CALENDAR, label: 'Calendar', icon: Calendar },
        ],
    },
    {
        label: 'AI Tools',
        items: [
            { view: VIEWS.INSIGHTS, label: 'AI Insights', icon: Lightbulb },
            { view: VIEWS.COMPARISON, label: 'Compare Plans', icon: BarChart3 },
            { view: VIEWS.ADVISOR, label: 'AI Advisor', icon: MessageCircle },
            { view: VIEWS.EDUCATION, label: 'Education Hub', icon: BookOpen },
        ],
    },
    {
        label: 'Rewards',
        items: [
            { view: VIEWS.ACHIEVEMENTS, label: 'Achievements', icon: Trophy },
        ],
    },
];

export default function Navigation() {
    const { currentView, setView, userProfile, riskProfile, resetApp } = useApp();

    return (
        <div className="fixed left-0 top-0 h-full w-60 bg-zinc-950/95 backdrop-blur-md border-r border-zinc-800 z-40 flex flex-col shadow-2xl">
            {/* Logo */}
            <div className="p-5 border-b border-zinc-800">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="p-1.5 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600">
                            <Gem className="h-4 w-4 text-white" />
                        </div>
                        <div>
                            <h1 className="font-bold text-white text-sm leading-tight">AI Investment</h1>
                            <p className="text-xs text-zinc-500">Planner Pro</p>
                        </div>
                    </div>
                    {/* Notification Bell */}
                    <NotificationBell />
                </div>
            </div>

            {/* User info */}
            {userProfile && (
                <div className="px-4 py-3 border-b border-zinc-800">
                    <div className="flex items-center gap-2.5 p-2.5 rounded-xl bg-zinc-900">
                        <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white ${riskProfile?.level === 'conservative' ? 'bg-emerald-600'
                            : riskProfile?.level === 'aggressive' ? 'bg-amber-600'
                                : 'bg-indigo-600'
                            }`}>
                            {userProfile.name?.[0]?.toUpperCase() || 'U'}
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-xs font-medium text-zinc-200 truncate">{userProfile.name || 'Investor'}</p>
                            {riskProfile && (
                                <div className="flex items-center gap-1 mt-0.5">
                                    <div className="w-1.5 h-1.5 rounded-full" style={{ background: riskProfile.color }} />
                                    <p className="text-xs text-zinc-500">{riskProfile.label}</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Nav groups */}
            <nav className="flex-1 p-3 space-y-4 overflow-y-auto">
                {navGroups.map(({ label, items }) => (
                    <div key={label}>
                        <p className="text-xs font-semibold text-zinc-600 uppercase tracking-wider px-2 mb-1.5">{label}</p>
                        <div className="space-y-0.5">
                            {items.map(({ view, label: itemLabel, icon: Icon }) => {
                                const isActive = currentView === view;
                                return (
                                    <motion.button
                                        key={view}
                                        whileHover={{ x: 3 }}
                                        whileTap={{ scale: 0.98 }}
                                        onClick={() => setView(view)}
                                        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 group ${isActive
                                            ? 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
                                            : 'text-zinc-400 hover:bg-zinc-800/80 hover:text-zinc-200 border border-transparent'
                                            }`}
                                    >
                                        <Icon className={`h-4 w-4 flex-shrink-0 ${isActive ? 'text-amber-400' : 'text-zinc-500 group-hover:text-zinc-300'}`} />
                                        <span className="flex-1 text-left text-xs">{itemLabel}</span>
                                        {isActive && <div className="w-1 h-1 rounded-full bg-amber-400" />}
                                    </motion.button>
                                );
                            })}
                        </div>
                    </div>
                ))}
            </nav>

            {/* Bottom actions */}
            <div className="p-3 border-t border-zinc-800">
                <button
                    onClick={resetApp}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium text-zinc-500 hover:bg-red-900/20 hover:text-red-400 transition-all duration-200"
                >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>Reset & Start Over</span>
                </button>
            </div>
        </div>
    );
}
