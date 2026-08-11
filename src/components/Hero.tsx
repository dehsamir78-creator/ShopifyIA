import React from 'react';
import { Sparkles, ArrowRight, Play, CheckCircle2, Zap, Shield, Wand2 } from 'lucide-react';

interface HeroProps {
  onStartCreate: () => void;
  onSeeHowItWorks: () => void;
  onSelectSample: (storeKey: string) => void;
}

export const Hero: React.FC<HeroProps> = ({
  onStartCreate,
  onSeeHowItWorks,
  onSelectSample,
}) => {
  return (
    <section className="relative overflow-hidden pt-12 pb-20 md:pt-20 md:pb-28">
      {/* Background glowing effects */}
      <div className="pointer-events-none absolute left-1/2 top-0 -z-10 h-[500px] w-[800px] -translate-x-1/2 rounded-full bg-emerald-500/10 blur-[120px]" />
      <div className="pointer-events-none absolute right-10 top-40 -z-10 h-72 w-72 rounded-full bg-purple-500/10 blur-[100px]" />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center text-center">
          
          {/* Badge */}
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1.5 text-xs font-medium text-emerald-400 backdrop-blur-md">
            <span className="flex h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            <Sparkles className="h-3.5 w-3.5" />
            <span>Next-Gen AI E-Commerce Store Generator</span>
          </div>

          {/* Main Headline */}
          <h1 className="mt-6 max-w-4xl text-4xl font-extrabold tracking-tight text-white sm:text-6xl lg:text-7xl">
            Create your <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-emerald-500 bg-clip-text text-transparent">Shopify store</span> with AI.
          </h1>

          {/* Subheadline */}
          <p className="mt-6 max-w-2xl text-lg text-zinc-400 sm:text-xl">
            Describe your business. StoreAI builds your store.
          </p>

          {/* Action Buttons */}
          <div className="mt-8 flex flex-col sm:flex-row items-center gap-4">
            <button
              onClick={onStartCreate}
              className="group relative flex w-full sm:w-auto items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-400 px-8 py-4 text-base font-semibold text-zinc-950 shadow-xl shadow-emerald-500/20 transition-all hover:scale-[1.02] hover:shadow-emerald-500/35"
            >
              <Wand2 className="h-5 w-5" />
              <span>Create my store</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </button>

            <button
              onClick={onSeeHowItWorks}
              className="flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-6 py-4 text-base font-semibold text-white backdrop-blur-md transition-all hover:border-white/20 hover:bg-white/10"
            >
              <Play className="h-4 w-4 fill-white" />
              <span>See how it works</span>
            </button>
          </div>

          {/* Value Props */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-6 text-xs text-zinc-400 sm:text-sm">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              <span>No coding or design skills required</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              <span>Full real-time AI Store Chat Assistant</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              <span>Shopify publish ready</span>
            </div>
          </div>

          {/* Interactive Preview Teaser Card */}
          <div className="mt-14 w-full max-w-5xl overflow-hidden rounded-2xl border border-white/10 bg-zinc-950/80 p-2 shadow-2xl shadow-emerald-950/40 backdrop-blur-2xl">
            {/* Top Bar Mockup */}
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-3 bg-zinc-900/60 rounded-t-xl">
              <div className="flex items-center gap-2">
                <div className="h-3 w-3 rounded-full bg-red-500/80" />
                <div className="h-3 w-3 rounded-full bg-yellow-500/80" />
                <div className="h-3 w-3 rounded-full bg-green-500/80" />
                <span className="ml-2 text-xs font-mono text-zinc-500">storeai.app/editor/aura-atelier</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="rounded bg-emerald-500/20 px-2 py-0.5 text-[10px] font-semibold text-emerald-400 border border-emerald-500/30">
                  AI Editor Live
                </span>
                <button
                  onClick={() => onSelectSample('luxury')}
                  className="rounded-lg bg-emerald-500 px-3 py-1 text-xs font-semibold text-black hover:bg-emerald-400"
                >
                  Launch Demo Editor →
                </button>
              </div>
            </div>

            {/* Mock Editor Body Preview */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-2 p-2 min-h-[340px] text-left">
              {/* Left Chat Assistant Teaser */}
              <div className="md:col-span-4 rounded-xl border border-white/10 bg-zinc-900/90 p-4 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <div className="h-7 w-7 rounded-lg bg-emerald-500/20 flex items-center justify-center border border-emerald-500/30">
                      <Sparkles className="h-4 w-4 text-emerald-400" />
                    </div>
                    <span className="text-xs font-bold text-white">StoreAI Assistant</span>
                  </div>

                  <div className="space-y-2 text-xs">
                    <div className="rounded-lg bg-emerald-950/40 border border-emerald-500/20 p-2.5 text-emerald-200">
                      "Your store is ready. Tell me what you want to change."
                    </div>
                    <div className="rounded-lg bg-zinc-800/80 p-2 text-zinc-300">
                      User: "Make the store theme black and gold, and add 4 luxury watches."
                    </div>
                    <div className="rounded-lg bg-emerald-950/40 border border-emerald-500/20 p-2.5 text-emerald-200">
                      ✓ Updated color palette to Gold #D4AF37 & Dark Charcoal, generated 4 high-end timepieces.
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-[11px] text-zinc-400">
                  <span className="flex items-center gap-1 text-emerald-400">
                    <Zap className="h-3 w-3" /> Live updating preview...
                  </span>
                </div>
              </div>

              {/* Right Store Preview Teaser */}
              <div className="md:col-span-8 rounded-xl border border-white/10 bg-black/90 p-6 flex flex-col justify-between relative overflow-hidden group">
                <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent z-10" />
                <img
                  src="https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=1000&auto=format&fit=crop"
                  alt="Store Preview"
                  className="absolute inset-0 h-full w-full object-cover opacity-25 group-hover:scale-105 transition-transform duration-700"
                />

                <div className="relative z-20 flex justify-between items-center border-b border-white/10 pb-3">
                  <span className="text-sm font-bold tracking-widest text-white uppercase">AURA ATELIER</span>
                  <div className="flex gap-4 text-xs text-zinc-300">
                    <span>Timepieces</span>
                    <span>Craftsmanship</span>
                    <span>Shop</span>
                  </div>
                </div>

                <div className="relative z-20 my-6">
                  <span className="inline-block rounded-full bg-emerald-500/20 border border-emerald-500/30 px-2.5 py-0.5 text-[10px] text-emerald-400 uppercase font-mono tracking-wider">
                    Swiss Horology
                  </span>
                  <h3 className="text-2xl font-bold text-white mt-2">Timeless Precision & Modern Elegance</h3>
                  <p className="text-xs text-zinc-300 mt-1 max-w-md">
                    Aerospace-grade titanium timepieces engineered in Le Locle, Switzerland.
                  </p>
                </div>

                <div className="relative z-20 flex items-center justify-between pt-2">
                  <button
                    onClick={() => onSelectSample('luxury')}
                    className="rounded-lg bg-emerald-500 px-4 py-2 text-xs font-bold text-black hover:bg-emerald-400"
                  >
                    Open Live Editor →
                  </button>
                  <span className="text-xs text-zinc-400">Previewing desktop view</span>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
};
