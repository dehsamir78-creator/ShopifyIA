import React, { useState } from 'react';
import { Check, Sparkles, AlertCircle, Loader2, CreditCard, ExternalLink } from 'lucide-react';
import { PLANS, PlanConfig } from '../config/plans';

interface PricingProps {
  onStartCreate?: () => void;
  currentPlanKey?: string;
  userEmail?: string;
}

export const Pricing: React.FC<PricingProps> = ({ onStartCreate, currentPlanKey = 'free', userEmail }) => {
  const [loadingPlan, setLoadingPlan] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubscribe = async (planKey: string) => {
    setErrorMessage(null);

    if (planKey === 'free') {
      if (onStartCreate) {
        onStartCreate();
      }
      return;
    }

    setLoadingPlan(planKey);

    try {
      const response = await fetch('/api/stripe/create-checkout-session', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ planKey }),
      });

      const data = await response.json();

      if (data.success && data.url) {
        window.location.href = data.url;
      } else {
        setErrorMessage(
          data.error || 'Failed to initiate Stripe Checkout session. Please verify server environment variables.'
        );
      }
    } catch (err: any) {
      console.error('[Stripe Checkout Trigger Error]:', err);
      setErrorMessage(
        err.message || 'Network error connecting to Stripe Checkout service. Please check server logs.'
      );
    } finally {
      setLoadingPlan(null);
    }
  };

  const handleManageSubscription = async () => {
    setLoadingPlan('portal');
    setErrorMessage(null);

    try {
      const response = await fetch('/api/stripe/create-portal-session', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();

      if (data.success && data.url) {
        window.location.href = data.url;
      } else {
        setErrorMessage(data.error || 'Unable to open Stripe Customer Portal.');
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Error opening billing portal.');
    } finally {
      setLoadingPlan(null);
    }
  };

  const planList = Object.values(PLANS);

  return (
    <section id="pricing" className="py-20 border-t border-white/10 bg-black">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto">
          <span className="text-xs font-semibold text-emerald-400 uppercase tracking-widest flex items-center justify-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
            Transparent AI SaaS Billing
          </span>
          <h2 className="mt-2 text-3xl font-extrabold text-white sm:text-5xl">
            Choose the plan that fits your growth
          </h2>
          <p className="mt-4 text-zinc-400 text-base sm:text-lg">
            Start creating your store for free. Upgrade to unlock high-capacity AI product generation, image rendering, and 1-click Shopify sync.
          </p>

          {userEmail && (
            <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-950/40 px-4 py-1.5 text-xs text-emerald-300">
              <CreditCard className="h-3.5 w-3.5 text-emerald-400" />
              <span>Signed in as <strong className="text-white">{userEmail}</strong></span>
              <span className="rounded bg-emerald-500/20 px-2 py-0.5 font-bold uppercase text-[10px]">
                {currentPlanKey} Plan
              </span>
            </div>
          )}
        </div>

        {/* Global Error Notice */}
        {errorMessage && (
          <div className="mt-8 mx-auto max-w-2xl rounded-2xl border border-red-500/40 bg-red-950/50 p-4 backdrop-blur-md text-red-200 text-xs sm:text-sm flex items-start gap-3 shadow-2xl">
            <AlertCircle className="h-5 w-5 text-red-400 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <strong className="text-white block font-semibold">Stripe Billing Error</strong>
              <p>{errorMessage}</p>
              <div className="pt-2 text-[11px] text-red-300/80">
                Tip: Ensure <code className="bg-red-900/60 px-1 py-0.5 rounded text-white font-mono">STRIPE_SECRET_KEY</code> and corresponding Price IDs (<code className="bg-red-900/60 px-1 py-0.5 rounded text-white font-mono">STRIPE_PRICE_STARTER</code>, etc.) are set in your environment variables.
              </div>
            </div>
          </div>
        )}

        {/* Pricing Cards Grid */}
        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {planList.map((plan: PlanConfig) => {
            const isCurrent = currentPlanKey.toLowerCase() === plan.key;
            const isLoading = loadingPlan === plan.key;

            return (
              <div
                key={plan.key}
                className={`relative rounded-2xl border p-6 flex flex-col justify-between transition-all ${
                  plan.highlight
                    ? 'border-emerald-500/80 bg-zinc-900/90 shadow-2xl shadow-emerald-950/40 ring-1 ring-emerald-500/50'
                    : 'border-white/10 bg-zinc-900/40 hover:border-white/20'
                }`}
              >
                {plan.badge && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 px-3 py-1 text-[10px] font-black tracking-wider text-black uppercase shadow-lg">
                    {plan.badge}
                  </div>
                )}

                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="text-xl font-bold text-white">{plan.name}</h3>
                    {isCurrent && (
                      <span className="rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 px-2.5 py-0.5 text-[10px] font-bold uppercase">
                        Current
                      </span>
                    )}
                  </div>

                  <p className="mt-2 text-xs text-zinc-400 min-h-[32px]">
                    {plan.description}
                  </p>

                  <div className="mt-6 flex items-baseline gap-1">
                    <span className="text-4xl font-extrabold text-white">
                      €{plan.price}
                    </span>
                    <span className="text-xs text-zinc-400">/{plan.interval}</span>
                  </div>

                  <div className="mt-6 border-t border-white/10 pt-6 space-y-3">
                    {plan.features.map((feat, i) => (
                      <div key={i} className="flex items-start gap-2.5 text-xs text-zinc-300">
                        <div className="rounded-full bg-emerald-500/20 p-0.5 text-emerald-400 mt-0.5 shrink-0">
                          <Check className="h-3 w-3" />
                        </div>
                        <span>{feat}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-8 pt-4 border-t border-white/5">
                  {isCurrent && plan.key !== 'free' ? (
                    <button
                      onClick={handleManageSubscription}
                      disabled={loadingPlan === 'portal'}
                      className="w-full rounded-xl py-3 px-4 text-xs font-bold transition-all bg-emerald-950 border border-emerald-500/50 text-emerald-300 hover:bg-emerald-900/80 flex items-center justify-center gap-2"
                    >
                      {loadingPlan === 'portal' ? (
                        <Loader2 className="h-4 w-4 animate-spin text-emerald-400" />
                      ) : (
                        <>
                          <span>Manage Subscription</span>
                          <ExternalLink className="h-3.5 w-3.5" />
                        </>
                      )}
                    </button>
                  ) : (
                    <button
                      onClick={() => handleSubscribe(plan.key)}
                      disabled={isLoading || isCurrent}
                      className={`w-full rounded-xl py-3 text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                        isCurrent
                          ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed border border-white/5'
                          : plan.highlight
                          ? 'bg-emerald-500 text-black hover:bg-emerald-400 shadow-lg shadow-emerald-500/20 active:scale-[0.98]'
                          : 'bg-white/10 text-white hover:bg-white/20 border border-white/10 active:scale-[0.98]'
                      }`}
                    >
                      {isLoading ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <>
                          <span>{isCurrent ? 'Current Plan' : plan.key === 'free' ? 'Get Started' : `Upgrade to ${plan.name}`}</span>
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Security & Guarantee Note */}
        <div className="mt-12 text-center text-xs text-zinc-500 flex flex-wrap items-center justify-center gap-4">
          <span className="flex items-center gap-1.5">
            <CreditCard className="h-3.5 w-3.5 text-zinc-400" /> Secure 256-Bit SSL Encrypted Stripe Checkout
          </span>
          <span>•</span>
          <span>Cancel or switch plans anytime in 1-click</span>
          <span>•</span>
          <span>Instant API access upgrade</span>
        </div>
      </div>
    </section>
  );
};
