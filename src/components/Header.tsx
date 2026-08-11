import React from 'react';
import { Sparkles, ArrowRight, Store, CreditCard } from 'lucide-react';

interface HeaderProps {
  onStartCreate: () => void;
  onSelectSample: (storeKey: string) => void;
  onNavigateSection: (sectionId: string) => void;
  onOpenBilling?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  onStartCreate,
  onSelectSample,
  onNavigateSection,
  onOpenBilling,
}) => {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-white/10 bg-black/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-emerald-600 to-emerald-400 text-black shadow-lg shadow-emerald-500/20">
            <Store className="h-5 w-5 font-bold" />
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-xl font-bold tracking-tight text-white">Store<span className="text-emerald-400">AI</span></span>
            <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium text-emerald-400 border border-emerald-500/20">
              v1.0 Beta
            </span>
          </div>
        </div>

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-8 md:flex">
          <button
            onClick={() => onNavigateSection('how-it-works')}
            className="text-sm font-medium text-zinc-400 transition-colors hover:text-white"
          >
            How it works
          </button>
          <button
            onClick={() => onNavigateSection('features')}
            className="text-sm font-medium text-zinc-400 transition-colors hover:text-white"
          >
            Features
          </button>
          <button
            onClick={() => onNavigateSection('examples')}
            className="text-sm font-medium text-zinc-400 transition-colors hover:text-white"
          >
            Examples
          </button>
          <button
            onClick={() => onNavigateSection('pricing')}
            className="text-sm font-medium text-zinc-400 transition-colors hover:text-white"
          >
            Pricing
          </button>
          <button
            onClick={() => onNavigateSection('faq')}
            className="text-sm font-medium text-zinc-400 transition-colors hover:text-white"
          >
            FAQ
          </button>
        </nav>

        {/* Right CTA Actions */}
        <div className="flex items-center gap-3">
          {onOpenBilling && (
            <button
              onClick={onOpenBilling}
              className="text-xs font-semibold text-zinc-300 hover:text-emerald-400 bg-zinc-900 border border-white/10 rounded-xl px-3 py-2 transition-colors flex items-center gap-1.5"
            >
              <CreditCard className="h-3.5 w-3.5 text-emerald-400" />
              <span>Billing</span>
            </button>
          )}
          <button
            onClick={() => onSelectSample('luxury')}
            className="hidden text-xs font-medium text-zinc-400 hover:text-emerald-400 sm:block"
          >
            Demo Store
          </button>
          <button
            onClick={onStartCreate}
            className="group relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-400 px-4 py-2 text-xs font-semibold text-zinc-950 transition-all hover:scale-[1.02] hover:shadow-lg hover:shadow-emerald-500/25 sm:px-5 sm:text-sm"
          >
            <Sparkles className="h-4 w-4" />
            <span>Create my store</span>
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
          </button>
        </div>
      </div>
    </header>
  );
};
