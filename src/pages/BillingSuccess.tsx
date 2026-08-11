import React, { useEffect, useState } from 'react';
import { CheckCircle, Sparkles, ArrowRight, Loader2, Store } from 'lucide-react';

interface BillingSuccessProps {
  onReturnToEditor: () => void;
}

export const BillingSuccess: React.FC<BillingSuccessProps> = ({ onReturnToEditor }) => {
  const [loading, setLoading] = useState(true);
  const [userPlan, setUserPlan] = useState<string>('STARTER');

  useEffect(() => {
    // Sync latest user subscription status from backend
    const syncUser = async () => {
      try {
        const response = await fetch('/api/auth/me');
        const data = await response.json();
        if (data.success && data.user) {
          setUserPlan(data.user.plan.toUpperCase());
        }
      } catch (err) {
        console.error('Error syncing user status:', err);
      } finally {
        setLoading(false);
      }
    };

    syncUser();
  }, []);

  return (
    <div className="min-h-screen bg-black text-white flex items-center justify-center p-4 selection:bg-emerald-500 selection:text-black">
      <div className="max-w-md w-full bg-zinc-950 border border-emerald-500/40 rounded-3xl p-8 text-center space-y-6 shadow-2xl shadow-emerald-950/50 relative overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-500 via-teal-400 to-emerald-500"></div>

        <div className="mx-auto h-20 w-20 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 shadow-xl">
          <CheckCircle className="h-10 w-10" />
        </div>

        <div className="space-y-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-black text-emerald-400 uppercase tracking-widest bg-emerald-950/60 border border-emerald-500/30 px-3 py-1 rounded-full">
            <Sparkles className="h-3.5 w-3.5" /> Subscription Confirmed
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">Welcome to StoreAI {userPlan}!</h1>
          <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
            Your Stripe payment was processed successfully. Your account limits have been upgraded immediately.
          </p>
        </div>

        {loading ? (
          <div className="py-4 flex items-center justify-center gap-2 text-xs text-zinc-400">
            <Loader2 className="h-4 w-4 animate-spin text-emerald-400" />
            <span>Updating account privileges...</span>
          </div>
        ) : (
          <div className="pt-2">
            <button
              onClick={onReturnToEditor}
              className="w-full rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-black font-extrabold text-sm py-4 px-6 transition-all flex items-center justify-center gap-2 shadow-xl shadow-emerald-500/20 active:scale-[0.98]"
            >
              <Store className="h-4 w-4" />
              <span>Return to Store Editor</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
