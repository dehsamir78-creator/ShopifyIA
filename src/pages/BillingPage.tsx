import React, { useEffect, useState } from 'react';
import {
  CreditCard,
  Sparkles,
  ArrowLeft,
  Loader2,
  ExternalLink,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Zap,
  Bot,
  Image as ImageIcon,
  Package,
} from 'lucide-react';
import { PLANS } from '../config/plans';
import { Pricing } from '../components/Pricing';

interface BillingStatusResponse {
  success: boolean;
  plan: string;
  subscriptionStatus: string;
  currentPeriodStart?: string;
  currentPeriodEnd?: string;
  cancelAtPeriodEnd?: boolean;
  stripeConfigured: boolean;
  missingPriceVars: string[];
  usage: {
    aiGenerations: number;
    productGenerations: number;
    imageGenerations: number;
    lastResetMonth: string;
  };
  limits: {
    aiGenerations: number;
    productGenerations: number;
    imageGenerations: number;
  };
}

interface BillingPageProps {
  onBackToEditor: () => void;
  userEmail?: string;
}

export const BillingPage: React.FC<BillingPageProps> = ({ onBackToEditor, userEmail }) => {
  const [status, setStatus] = useState<BillingStatusResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [portalLoading, setPortalLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchBillingStatus = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/billing/status');
      const data = await response.json();
      if (data.success) {
        setStatus(data);
      } else {
        setError(data.error || 'Failed to load billing status.');
      }
    } catch (err: any) {
      console.error('Error fetching billing status:', err);
      setError(err.message || 'Network error fetching billing status.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBillingStatus();
  }, []);

  const handleOpenPortal = async () => {
    setPortalLoading(true);
    try {
      const response = await fetch('/api/stripe/create-portal-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
      const data = await response.json();
      if (data.success && data.url) {
        window.location.href = data.url;
      } else {
        alert(data.error || 'Could not launch Stripe Portal session.');
      }
    } catch (err: any) {
      alert(err.message || 'Error connecting to billing portal.');
    } finally {
      setPortalLoading(false);
    }
  };

  const planKey = status?.plan || 'free';
  const planInfo = PLANS[planKey] || PLANS.free;

  return (
    <div className="min-h-screen bg-black text-white selection:bg-emerald-500 selection:text-black">
      {/* Top Header */}
      <header className="border-b border-white/10 bg-zinc-950/80 backdrop-blur-xl sticky top-0 z-40">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <button
            onClick={onBackToEditor}
            className="inline-flex items-center gap-2 text-xs font-semibold text-zinc-400 hover:text-white transition-colors bg-zinc-900 hover:bg-zinc-800 border border-white/10 rounded-xl px-3 py-2"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Store Editor</span>
          </button>

          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
              <CreditCard className="h-4 w-4 text-emerald-400" />
            </div>
            <span className="font-bold text-sm tracking-wide">Billing & Subscriptions</span>
          </div>

          <div className="w-24"></div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 space-y-10">
        {loading ? (
          <div className="py-20 text-center space-y-3">
            <Loader2 className="h-8 w-8 animate-spin text-emerald-400 mx-auto" />
            <p className="text-xs text-zinc-400">Loading your subscription details...</p>
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-red-500/30 bg-red-950/40 p-6 text-center space-y-3">
            <AlertTriangle className="h-8 w-8 text-red-400 mx-auto" />
            <p className="text-sm font-bold text-white">{error}</p>
            <button
              onClick={fetchBillingStatus}
              className="rounded-xl bg-white/10 px-4 py-2 text-xs font-semibold text-white hover:bg-white/20"
            >
              Retry
            </button>
          </div>
        ) : (
          <>
            {/* Overview Banner */}
            <div className="rounded-3xl border border-emerald-500/30 bg-gradient-to-br from-zinc-900 via-zinc-950 to-emerald-950/30 p-6 sm:p-8 relative overflow-hidden shadow-2xl">
              <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
                <Sparkles className="h-64 w-64 text-emerald-400" />
              </div>

              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
                <div className="space-y-2">
                  <div className="flex items-center gap-3">
                    <span className="rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-3 py-1 text-xs font-black uppercase tracking-wider">
                      {planInfo.name} PLAN
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-xs text-zinc-400">
                      <span className={`h-2 w-2 rounded-full ${status?.subscriptionStatus === 'active' ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`}></span>
                      Status: <strong className="text-zinc-200 capitalize">{status?.subscriptionStatus || 'Free Tier'}</strong>
                    </span>
                  </div>

                  <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white">
                    {userEmail || 'StoreAI Creator Account'}
                  </h1>

                  {status?.currentPeriodEnd && (
                    <p className="text-xs text-zinc-400">
                      Current billing period renews on:{' '}
                      <strong className="text-zinc-200">
                        {new Date(status.currentPeriodEnd).toLocaleDateString(undefined, {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                        })}
                      </strong>
                    </p>
                  )}
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
                  {status?.plan !== 'free' && (
                    <button
                      onClick={handleOpenPortal}
                      disabled={portalLoading}
                      className="rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs px-5 py-3 transition-all flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 active:scale-[0.98]"
                    >
                      {portalLoading ? (
                        <Loader2 className="h-4 w-4 animate-spin text-black" />
                      ) : (
                        <>
                          <span>Stripe Billing Portal</span>
                          <ExternalLink className="h-4 w-4" />
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Monthly Usage Counters */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold text-white flex items-center gap-2">
                    <Zap className="h-5 w-5 text-emerald-400" />
                    Monthly Resource Usage
                  </h2>
                  <p className="text-xs text-zinc-400">
                    Your allowance resets automatically every month.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* AI Store Generations */}
                <div className="rounded-2xl border border-white/10 bg-zinc-900/60 p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                        <Bot className="h-4 w-4" />
                      </div>
                      <span className="text-xs font-bold text-white">AI Store Generations</span>
                    </div>
                    <span className="text-xs font-mono font-bold text-emerald-400">
                      {status?.usage.aiGenerations} / {status?.limits.aiGenerations}
                    </span>
                  </div>

                  <div className="w-full bg-zinc-800 rounded-full h-2 overflow-hidden border border-white/5">
                    <div
                      className="bg-gradient-to-r from-emerald-500 to-teal-400 h-full transition-all duration-500"
                      style={{
                        width: `${Math.min(
                          100,
                          ((status?.usage.aiGenerations || 0) / (status?.limits.aiGenerations || 1)) * 100
                        )}%`,
                      }}
                    ></div>
                  </div>
                </div>

                {/* Product Catalog Generations */}
                <div className="rounded-2xl border border-white/10 bg-zinc-900/60 p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                        <Package className="h-4 w-4" />
                      </div>
                      <span className="text-xs font-bold text-white">Product Catalog Generations</span>
                    </div>
                    <span className="text-xs font-mono font-bold text-emerald-400">
                      {status?.usage.productGenerations} / {status?.limits.productGenerations}
                    </span>
                  </div>

                  <div className="w-full bg-zinc-800 rounded-full h-2 overflow-hidden border border-white/5">
                    <div
                      className="bg-gradient-to-r from-emerald-500 to-teal-400 h-full transition-all duration-500"
                      style={{
                        width: `${Math.min(
                          100,
                          ((status?.usage.productGenerations || 0) / (status?.limits.productGenerations || 1)) * 100
                        )}%`,
                      }}
                    ></div>
                  </div>
                </div>

                {/* AI Image Renderings */}
                <div className="rounded-2xl border border-white/10 bg-zinc-900/60 p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                        <ImageIcon className="h-4 w-4" />
                      </div>
                      <span className="text-xs font-bold text-white">AI Image Renderings</span>
                    </div>
                    <span className="text-xs font-mono font-bold text-emerald-400">
                      {status?.usage.imageGenerations} / {status?.limits.imageGenerations}
                    </span>
                  </div>

                  <div className="w-full bg-zinc-800 rounded-full h-2 overflow-hidden border border-white/5">
                    <div
                      className="bg-gradient-to-r from-emerald-500 to-teal-400 h-full transition-all duration-500"
                      style={{
                        width: `${Math.min(
                          100,
                          ((status?.usage.imageGenerations || 0) / (status?.limits.imageGenerations || 1)) * 100
                        )}%`,
                      }}
                    ></div>
                  </div>
                </div>
              </div>
            </div>

            {/* Embedded Pricing Options */}
            <div className="pt-6">
              <Pricing currentPlanKey={planKey} userEmail={userEmail} onStartCreate={onBackToEditor} />
            </div>
          </>
        )}
      </main>
    </div>
  );
};
