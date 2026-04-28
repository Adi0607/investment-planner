import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { AppProvider, useApp, VIEWS } from '@/context/AppContext';
import Navigation from '@/components/Navigation';
import Landing from '@/pages/Landing';
import Onboarding from '@/pages/Onboarding';
import RiskAssessment from '@/pages/RiskAssessment';
import Dashboard from '@/pages/Dashboard';
import Portfolio from '@/pages/Portfolio';
import Schedule from '@/pages/Schedule';
import Comparison from '@/pages/Comparison';
import Advisor from '@/pages/Advisor';
import CalendarPage from '@/pages/CalendarPage';
import Goals from '@/pages/Goals';
import Insights from '@/pages/Insights';
import Education from '@/pages/Education';
import Achievements from '@/pages/Achievements';
import InteractiveBackground from '@/components/InteractiveBackground';
import Preloader from '@/components/Preloader';
import CursorGlow from '@/components/CursorGlow';

const FULL_SCREEN_VIEWS = [VIEWS.LANDING, VIEWS.ONBOARDING, VIEWS.RISK_ASSESSMENT];

function AppContent() {
  const { currentView } = useApp();
  const isFullScreen = FULL_SCREEN_VIEWS.includes(currentView);

  const renderPage = () => {
    switch (currentView) {
      case VIEWS.LANDING: return <Landing />;
      case VIEWS.ONBOARDING: return <Onboarding />;
      case VIEWS.RISK_ASSESSMENT: return <RiskAssessment />;
      case VIEWS.DASHBOARD: return <Dashboard />;
      case VIEWS.PORTFOLIO: return <Portfolio />;
      case VIEWS.SCHEDULE: return <Schedule />;
      case VIEWS.COMPARISON: return <Comparison />;
      case VIEWS.ADVISOR: return <Advisor />;
      case VIEWS.CALENDAR: return <CalendarPage />;
      case VIEWS.GOALS: return <Goals />;
      case VIEWS.INSIGHTS: return <Insights />;
      case VIEWS.EDUCATION: return <Education />;
      case VIEWS.ACHIEVEMENTS: return <Achievements />;
      default: return <Landing />;
    }
  };

  if (isFullScreen) {
    return (
      <div className="relative">
        <InteractiveBackground />
        <CursorGlow />
        {renderPage()}
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[#0a0a0a]">
      <Navigation />
      <main className="flex-1 ml-60 p-6 overflow-y-auto min-h-screen">
        <div className="max-w-5xl mx-auto py-2">
          {renderPage()}
        </div>
      </main>
    </div>
  );
}

function App() {
  const [loading, setLoading] = useState(true);

  if (loading) {
    return <Preloader onComplete={() => setLoading(false)} />;
  }

  return (
    <>
      <Helmet>
        <title>AI Investment Planner Pro — Your Personal Financial Advisor</title>
        <meta name="description" content="AI-powered investment planning platform. Get personalized portfolio allocation, risk profiling, growth projections, and intelligent financial guidance." />
      </Helmet>
      <AppProvider>
        <AppContent />
      </AppProvider>
    </>
  );
}

export default App;