import React from 'react';
import { MessageSquareText, Cpu, Sparkles, Store, ArrowRight } from 'lucide-react';

interface HowItWorksProps {
  onStartCreate: () => void;
}

export const HowItWorks: React.FC<HowItWorksProps> = ({ onStartCreate }) => {
  const steps = [
    {
      number: '01',
      title: 'Describe Your Brand',
      description: 'Tell StoreAI what you sell, your target market, aesthetic style, and desired pages in a quick guided questionnaire.',
      icon: MessageSquareText,
      accent: 'from-emerald-500/20 to-teal-500/10',
      border: 'border-emerald-500/30',
      textAccent: 'text-emerald-400',
    },
    {
      number: '02',
      title: 'AI Builds Your Store',
      description: 'Gemini AI crafts your store layout, writes high-converting copy, selects visual palettes, and writes product catalogs.',
      icon: Cpu,
      accent: 'from-teal-500/20 to-cyan-500/10',
      border: 'border-teal-500/30',
      textAccent: 'text-teal-400',
    },
    {
      number: '03',
      title: 'Chat to Refine & Edit',
      description: 'Use the AI Store Assistant to tweak colors, add/remove products, adjust copy, or re-theme instantly with plain text commands.',
      icon: Sparkles,
      accent: 'from-purple-500/20 to-indigo-500/10',
      border: 'border-purple-500/30',
      textAccent: 'text-purple-400',
    },
    {
      number: '04',
      title: 'Publish to Shopify',
      description: 'Connect your Shopify store with one click to push themes, product catalogs, and collections live to your domain.',
      icon: Store,
      accent: 'from-emerald-500/20 to-emerald-400/10',
      border: 'border-emerald-500/30',
      textAccent: 'text-emerald-400',
    },
  ];

  return (
    <section id="how-it-works" className="py-20 border-t border-white/10 bg-zinc-950/50">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto">
          <span className="text-xs font-semibold text-emerald-400 uppercase tracking-widest">
            Streamlined Workflow
          </span>
          <h2 className="mt-2 text-3xl font-extrabold text-white sm:text-5xl">
            How StoreAI Works
          </h2>
          <p className="mt-4 text-zinc-400 text-base sm:text-lg">
            From an initial concept to a fully functional Shopify e-commerce store in less than 2 minutes.
          </p>
        </div>

        <div className="mt-16 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, idx) => {
            const Icon = step.icon;
            return (
              <div
                key={idx}
                className="relative rounded-2xl border border-white/10 bg-zinc-900/60 p-6 backdrop-blur-xl flex flex-col justify-between hover:border-white/20 transition-all hover:-translate-y-1"
              >
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <div className={`flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${step.accent} border ${step.border}`}>
                      <Icon className={`h-6 w-6 ${step.textAccent}`} />
                    </div>
                    <span className="text-2xl font-black text-zinc-700 font-mono">
                      {step.number}
                    </span>
                  </div>

                  <h3 className="text-xl font-bold text-white mb-2">
                    {step.title}
                  </h3>
                  <p className="text-sm text-zinc-400 leading-relaxed">
                    {step.description}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-white/5 flex items-center gap-1 text-xs font-semibold text-zinc-500">
                  <span>Step {idx + 1} of 4</span>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-12 text-center">
          <button
            onClick={onStartCreate}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-6 py-3 text-sm font-semibold text-zinc-950 hover:bg-emerald-400 transition-all"
          >
            <span>Start Building Now</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </section>
  );
};
