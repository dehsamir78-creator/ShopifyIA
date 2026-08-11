import React from 'react';
import { XCircle, ArrowLeft, RefreshCw } from 'lucide-react';

interface BillingCancelProps {
  onReturnToEditor: () => void;
}

export const BillingCancel: React.FC<BillingCancelProps> = ({ onReturnToEditor }) => {
  return (
    <div className="min-h-screen bg-black text-white flex items-center justify-center p-4 selection:bg-emerald-500 selection:text-black">
      <div className="max-w-md w-full bg-zinc-950 border border-white/10 rounded-3xl p-8 text-center space-y-6 shadow-2xl relative overflow-hidden">
        <div className="mx-auto h-20 w-20 rounded-full bg-zinc-900 border border-white/10 flex items-center justify-center text-zinc-400">
          <XCircle className="h-10 w-10" />
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl font-extrabold text-white">Checkout Canceled</h1>
          <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
            Your Stripe checkout session was canceled and you have not been charged. You can continue using StoreAI on your current plan.
          </p>
        </div>

        <div className="pt-2 space-y-3">
          <button
            onClick={onReturnToEditor}
            className="w-full rounded-2xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs py-3.5 px-6 transition-all border border-white/10 flex items-center justify-center gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Return to Store Editor</span>
          </button>
        </div>
      </div>
    </div>
  );
};
