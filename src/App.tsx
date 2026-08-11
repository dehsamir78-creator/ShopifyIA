import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { HowItWorks } from './components/HowItWorks';
import { Features } from './components/Features';
import { ExampleStores } from './components/ExampleStores';
import { Pricing } from './components/Pricing';
import { FAQ } from './components/FAQ';
import { Footer } from './components/Footer';
import { OnboardingModal } from './components/OnboardingModal';
import { GenerationProgress } from './components/GenerationProgress';
import { StoreEditor } from './components/editor/StoreEditor';
import { BillingPage } from './pages/BillingPage';
import { BillingSuccess } from './pages/BillingSuccess';
import { BillingCancel } from './pages/BillingCancel';

import { sampleStores } from './data/sampleStores';
import { ChatMessage, OnboardingData, StoreConfig } from './types';

type AppMode = 'landing' | 'generating' | 'editor' | 'billing' | 'billing_success' | 'billing_cancel';

export default function App() {
  const [mode, setMode] = useState<AppMode>('landing');
  const [isOnboardingOpen, setIsOnboardingOpen] = useState(false);
  const [userEmail, setUserEmail] = useState<string>('demo@storeai.io');
  const [userPlan, setUserPlan] = useState<string>('free');

  const [generationError, setGenerationError] = useState<string | null>(null);
  const [lastUserPrompt, setLastUserPrompt] = useState<string>('');

  // Active Store Config
  const [storeConfig, setStoreConfig] = useState<StoreConfig>(sampleStores.luxury);

  // History for Undo / Redo
  const [history, setHistory] = useState<StoreConfig[]>([sampleStores.luxury]);
  const [historyIndex, setHistoryIndex] = useState<number>(0);

  // Check URL pathname for direct billing routes
  useEffect(() => {
    const checkRoute = () => {
      const path = window.location.pathname;
      if (path.startsWith('/settings/billing') || path.startsWith('/billing')) {
        if (path.includes('success')) {
          setMode('billing_success');
        } else if (path.includes('cancel')) {
          setMode('billing_cancel');
        } else {
          setMode('billing');
        }
      }
    };

    checkRoute();
    window.addEventListener('popstate', checkRoute);
    return () => window.removeEventListener('popstate', checkRoute);
  }, []);

  // Fetch current user details & subscription status
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await fetch('/api/auth/me');
        const data = await res.json();
        if (data.success && data.user) {
          setUserEmail(data.user.email);
          setUserPlan(data.user.plan);
        }
      } catch (err) {
        console.warn('Could not fetch authenticated user details:', err);
      }
    };

    fetchUser();
  }, [mode]);

  // Load saved store from localStorage on mount if present
  React.useEffect(() => {
    try {
      const saved = localStorage.getItem('storeai_saved_store');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.store && parsed.brand) {
          setStoreConfig(parsed);
          setHistory([parsed]);
          setHistoryIndex(0);
        }
      }
    } catch (e) {
      console.warn('Could not restore saved store from localStorage:', e);
    }
  }, []);

  // AI Chat Assistant Messages
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: 'init-1',
      sender: 'ai',
      text: "Your store is ready. Tell me what you'd like to change.",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);
  const [isAIGenerating, setIsAIGenerating] = useState(false);

  // Update store config helper with history push
  const updateStoreConfig = (newConfig: StoreConfig) => {
    setStoreConfig(newConfig);
    const newHistory = [...history.slice(0, historyIndex + 1), newConfig];
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
  };

  const handleUndo = () => {
    if (historyIndex > 0) {
      const prev = history[historyIndex - 1];
      setHistoryIndex(historyIndex - 1);
      setStoreConfig(prev);
    }
  };

  const handleRedo = () => {
    if (historyIndex < history.length - 1) {
      const next = history[historyIndex + 1];
      setHistoryIndex(historyIndex + 1);
      setStoreConfig(next);
    }
  };

  // Select Sample Preset (e.g. Luxury, Streetwear)
  const handleSelectSample = (sampleKey: string) => {
    const selected = sampleStores[sampleKey] || sampleStores.luxury;
    setStoreConfig(selected);
    setHistory([selected]);
    setHistoryIndex(0);
    setChatMessages([
      {
        id: `msg-${Date.now()}`,
        sender: 'ai',
        text: "Your store is ready. Tell me what you'd like to change.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ]);
    setMode('editor');
  };

  // Navigation smoothly scrolls to section on landing page
  const handleNavigateSection = (sectionId: string) => {
    if (mode !== 'landing') setMode('landing');
    setTimeout(() => {
      const el = document.getElementById(sectionId);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  // Submit Onboarding Wizard -> Calls real Gemini AI Generation API
  const handleSubmitOnboarding = async (formData: OnboardingData) => {
    setGenerationError(null);
    setIsOnboardingOpen(false);
    setMode('generating');

    try {
      const res = await fetch('/api/generate-store', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (data.success && data.storeConfig) {
        setStoreConfig(data.storeConfig);
        setHistory([data.storeConfig]);
        setHistoryIndex(0);
        setChatMessages([
          {
            id: `msg-${Date.now()}`,
            sender: 'ai',
            text: "Your store is ready. Tell me what you'd like to change.",
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          },
        ]);
        setMode('editor');
      } else {
        throw new Error(data.error || 'Failed to generate store configuration.');
      }
    } catch (err: any) {
      console.error('Error during AI store generation:', err);
      setGenerationError(err.message || 'Store generation failed. Please try again.');
      setMode('landing');
      setIsOnboardingOpen(true);
    }
  };

  // User sends message in AI Chat Assistant
  const handleSendMessageToAI = async (userPrompt: string) => {
    setLastUserPrompt(userPrompt);

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: userPrompt,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setChatMessages((prev) => [...prev, userMsg]);
    setIsAIGenerating(true);

    try {
      const res = await fetch('/api/modify-store', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentStoreConfig: storeConfig,
          userMessage: userPrompt,
        }),
      });

      const data = await res.json();

      if (data.success && data.updatedStoreConfig) {
        updateStoreConfig(data.updatedStoreConfig);

        const aiMsg: ChatMessage = {
          id: `ai-${Date.now()}`,
          sender: 'ai',
          text: data.explanation || 'Applied requested changes to your store configuration.',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };
        setChatMessages((prev) => [...prev, aiMsg]);
      } else {
        throw new Error(data.error || 'Failed to process store modification.');
      }
    } catch (err: any) {
      console.error('Error during AI chat modification:', err);
      const errorMsg: ChatMessage = {
        id: `err-${Date.now()}`,
        sender: 'ai',
        text: `⚠️ Something went wrong. Your current store has not been changed.`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setChatMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsAIGenerating(false);
    }
  };

  const handleRetryLastMessage = () => {
    if (lastUserPrompt && !isAIGenerating) {
      handleSendMessageToAI(lastUserPrompt);
    }
  };

  // RENDER APP BASED ON MODE
  if (mode === 'billing') {
    return <BillingPage onBackToEditor={() => setMode('editor')} userEmail={userEmail} />;
  }

  if (mode === 'billing_success') {
    return <BillingSuccess onReturnToEditor={() => setMode('editor')} />;
  }

  if (mode === 'billing_cancel') {
    return <BillingCancel onReturnToEditor={() => setMode('editor')} />;
  }

  if (mode === 'generating') {
    return <GenerationProgress />;
  }

  if (mode === 'editor') {
    return (
      <StoreEditor
        storeConfig={storeConfig}
        onUpdateStoreConfig={updateStoreConfig}
        onSendMessageToAI={handleSendMessageToAI}
        chatMessages={chatMessages}
        isAIGenerating={isAIGenerating}
        onBackToHome={() => setMode('landing')}
        history={history}
        historyIndex={historyIndex}
        onUndo={handleUndo}
        onRedo={handleRedo}
        onRetryLastMessage={handleRetryLastMessage}
        onOpenBilling={() => setMode('billing')}
        userPlan={userPlan}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#050505] text-[#e5e7eb] selection:bg-emerald-500 selection:text-black font-sans">
      <Header
        onStartCreate={() => setIsOnboardingOpen(true)}
        onSelectSample={handleSelectSample}
        onNavigateSection={handleNavigateSection}
        onOpenBilling={() => setMode('billing')}
      />

      <main>
        <Hero
          onStartCreate={() => setIsOnboardingOpen(true)}
          onSeeHowItWorks={() => handleNavigateSection('how-it-works')}
          onSelectSample={handleSelectSample}
        />

        <HowItWorks onStartCreate={() => setIsOnboardingOpen(true)} />

        <Features />

        <ExampleStores onSelectSample={handleSelectSample} />

        <Pricing
          onStartCreate={() => setIsOnboardingOpen(true)}
          currentPlanKey={userPlan}
          userEmail={userEmail}
        />

        <FAQ />
      </main>

      <Footer onStartCreate={() => setIsOnboardingOpen(true)} />

      <OnboardingModal
        isOpen={isOnboardingOpen}
        onClose={() => {
          setIsOnboardingOpen(false);
          setGenerationError(null);
        }}
        onSubmitOnboarding={handleSubmitOnboarding}
        errorMessage={generationError}
      />
    </div>
  );
}
