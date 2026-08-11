import React from 'react';
import { Store, Github, Twitter, Globe, Heart } from 'lucide-react';

interface FooterProps {
  onStartCreate: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onStartCreate }) => {
  return (
    <footer className="border-t border-white/10 bg-black pt-16 pb-12 text-zinc-400">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Final CTA Banner */}
        <div className="mb-16 overflow-hidden rounded-3xl bg-gradient-to-r from-emerald-950/80 via-zinc-900 to-emerald-950/80 border border-emerald-500/30 p-8 sm:p-12 text-center relative shadow-2xl">
          <div className="relative z-10 max-w-2xl mx-auto">
            <h2 className="text-3xl font-extrabold text-white sm:text-4xl">
              Ready to launch your Shopify store?
            </h2>
            <p className="mt-3 text-sm sm:text-base text-zinc-300">
              Join thousands of creators building AI-powered e-commerce brands in seconds.
            </p>
            <button
              onClick={onStartCreate}
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-8 py-3.5 text-sm font-bold text-zinc-950 hover:bg-emerald-400 transition-all shadow-lg shadow-emerald-500/20"
            >
              <span>Create my store now</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div className="md:col-span-1">
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500 text-black">
                <Store className="h-5 w-5" />
              </div>
              <span className="text-xl font-bold text-white">Store<span className="text-emerald-400">AI</span></span>
            </div>
            <p className="mt-4 text-xs leading-relaxed text-zinc-400">
              The AI-powered Shopify store builder. Describe your business and watch your custom e-commerce store come alive.
            </p>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">Product</h4>
            <ul className="mt-4 space-y-2 text-xs">
              <li><a href="#how-it-works" className="hover:text-emerald-400">How it works</a></li>
              <li><a href="#features" className="hover:text-emerald-400">Features</a></li>
              <li><a href="#examples" className="hover:text-emerald-400">Examples</a></li>
              <li><a href="#pricing" className="hover:text-emerald-400">Pricing</a></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">Integrations</h4>
            <ul className="mt-4 space-y-2 text-xs">
              <li><span className="text-zinc-500">Shopify OAuth (Upcoming)</span></li>
              <li><span className="text-zinc-500">Stripe Billing (Upcoming)</span></li>
              <li><span className="text-zinc-500">Gemini 3.6 Flash Engine</span></li>
              <li><span className="text-zinc-500">Unsplash Asset Pool</span></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">Legal & Compliance</h4>
            <ul className="mt-4 space-y-2 text-xs">
              <li><a href="#" className="hover:text-emerald-400">Privacy Policy</a></li>
              <li><a href="#" className="hover:text-emerald-400">Terms of Service</a></li>
              <li><a href="#" className="hover:text-emerald-400">Cookie Settings</a></li>
            </ul>
          </div>
        </div>

        <div className="mt-12 border-t border-white/10 pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-zinc-500 gap-4">
          <p>© 2026 StoreAI Inc. All rights reserved.</p>
          <p className="flex items-center gap-1">
            Built with <Heart className="h-3 w-3 text-emerald-400 fill-emerald-400" /> using Gemini AI & React
          </p>
        </div>
      </div>
    </footer>
  );
};
