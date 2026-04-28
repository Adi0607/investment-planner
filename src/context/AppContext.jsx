import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

// Register PWA service worker
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js').catch(() => { });
    });
}
import { saveData, loadData } from '@/lib/storage';
import { calculateRiskScore } from '@/lib/riskEngine';
import { generatePortfolio, calculateMonthlyAllocations, projectPortfolioGrowth } from '@/lib/portfolioEngine';

const AppContext = createContext(null);

export const VIEWS = {
    LANDING: 'landing',
    ONBOARDING: 'onboarding',
    RISK_ASSESSMENT: 'risk_assessment',
    DASHBOARD: 'dashboard',
    PORTFOLIO: 'portfolio',
    SCHEDULE: 'schedule',
    COMPARISON: 'comparison',
    ADVISOR: 'advisor',
    CALENDAR: 'calendar',
    GOALS: 'goals',
    INSIGHTS: 'insights',
    EDUCATION: 'education',
    ACHIEVEMENTS: 'achievements',
};

const defaultState = {
    currentView: VIEWS.LANDING,
    userProfile: null,
    riskAnswers: {},
    riskProfile: null,
    portfolio: null,
    chatHistory: [],
    customEvents: [],
    onboardingStep: 0,
};

export function AppProvider({ children }) {
    const [state, setState] = useState(() => {
        const saved = loadData();
        if (saved && saved.userProfile) {
            return { ...defaultState, ...saved };
        }
        return defaultState;
    });

    // Persist to storage whenever state changes (except currentView)
    useEffect(() => {
        const { currentView, ...persistable } = state;
        saveData(persistable);
    }, [state]);

    const setView = useCallback((view) => {
        setState((prev) => ({ ...prev, currentView: view }));
    }, []);

    const updateUserProfile = useCallback((profile) => {
        setState((prev) => ({ ...prev, userProfile: { ...prev.userProfile, ...profile } }));
    }, []);

    const submitRiskAnswers = useCallback((answers) => {
        const riskProfile = calculateRiskScore(answers);
        const portfolio = generatePortfolio(riskProfile.level);

        const monthlyCapacity = state.userProfile?.monthlyInvestment || 0;
        if (portfolio && monthlyCapacity > 0) {
            portfolio.allocations = calculateMonthlyAllocations(monthlyCapacity, portfolio.allocations);
        }

        let projection = [];
        if (monthlyCapacity > 0 && state.userProfile?.timeHorizon) {
            projection = projectPortfolioGrowth(
                monthlyCapacity,
                portfolio.expectedReturn.avg,
                parseInt(state.userProfile.timeHorizon)
            );
        }

        setState((prev) => ({
            ...prev,
            riskAnswers: answers,
            riskProfile,
            portfolio: { ...portfolio, projection },
            currentView: VIEWS.DASHBOARD,
        }));
    }, [state.userProfile]);

    const addChatMessage = useCallback((message) => {
        setState((prev) => ({
            ...prev,
            chatHistory: [...prev.chatHistory.slice(-50), message],
        }));
    }, []);

    const clearChatHistory = useCallback(() => {
        setState((prev) => ({ ...prev, chatHistory: [] }));
    }, []);

    const addCustomEvent = useCallback((event) => {
        const newEvent = { ...event, id: `custom_${Date.now()}_${Math.random().toString(36).slice(2)}` };
        setState((prev) => ({ ...prev, customEvents: [...(prev.customEvents || []), newEvent] }));
    }, []);

    const updateCustomEvent = useCallback((id, updates) => {
        setState((prev) => ({
            ...prev,
            customEvents: (prev.customEvents || []).map((e) => e.id === id ? { ...e, ...updates } : e),
        }));
    }, []);

    const deleteCustomEvent = useCallback((id) => {
        setState((prev) => ({ ...prev, customEvents: (prev.customEvents || []).filter((e) => e.id !== id) }));
    }, []);

    const resetApp = useCallback(() => {
        setState(defaultState);
    }, []);

    return (
        <AppContext.Provider
            value={{
                ...state,
                setView,
                updateUserProfile,
                submitRiskAnswers,
                addChatMessage,
                clearChatHistory,
                addCustomEvent,
                updateCustomEvent,
                deleteCustomEvent,
                resetApp,
            }}
        >
            {children}
        </AppContext.Provider>
    );
}

export function useApp() {
    const ctx = useContext(AppContext);
    if (!ctx) throw new Error('useApp must be used within AppProvider');
    return ctx;
}
