import React from 'react';
import { Wand2, Bot, Palette, Package, Smartphone, ShoppingBag, ShieldCheck, Zap } from 'lucide-react';

export const Features: React.FC = () => {
  const featuresList = [
    {
      title: 'Full E-Commerce Layout AI',
      description: 'Generates cohesive headers, hero banners, product grids, about blocks, benefit section cards, testimonials, and footers automatically.',
      icon: Wand2,
    },
    {
      title: 'Real-Time Conversational Editor',
      description: 'Chat directly with StoreAI Assistant to re-theme, rewrite copy, replace products, or modify layouts with simple natural language.',
      icon: Bot,
    },
    {
      title: 'Dynamic Visual Theme Engine',
      description: 'Fine-tune primary colors, backgrounds, typography, border radius, and button styles in real time with instant live preview updating.',
      icon: Palette,
    },
    {
      title: 'AI Product & Catalog Writer',
      description: 'Generates realistic products tailored to your industry with pricing, descriptions, stock badges, categories, and variant options.',
      icon: Package,
    },
    {
      title: 'Responsive Multi-Device Testing',
      description: 'Switch between Desktop, Tablet (768px), and Mobile (375px) frames instantly to test touch targets and mobile responsiveness.',
      icon: Smartphone,
    },
    {
      title: 'Shopify Sync Ready Architecture',
      description: 'Engineered for seamless Shopify store deployment. Transfer generated themes, metadata, and product catalogs in one click.',
      icon: ShoppingBag,
    },
  ];

  return (
    <section id="features" className="py-20 border-t border-white/10 bg-black">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto">
          <span className="text-xs font-semibold text-emerald-400 uppercase tracking-widest">
            Enterprise Grade AI Features
          </span>
          <h2 className="mt-2 text-3xl font-extrabold text-white sm:text-5xl">
            Everything you need to launch a high-converting store
          </h2>
          <p className="mt-4 text-zinc-400 text-base sm:text-lg">
            Built from the ground up to replace expensive design agencies and months of technical setup.
          </p>
        </div>

        <div className="mt-16 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {featuresList.map((feat, idx) => {
            const Icon = feat.icon;
            return (
              <div
                key={idx}
                className="group relative rounded-2xl border border-white/10 bg-zinc-900/40 p-8 transition-all hover:border-emerald-500/40 hover:bg-zinc-900/80 hover:shadow-xl hover:shadow-emerald-950/20"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 group-hover:scale-110 group-hover:bg-emerald-500 group-hover:text-black transition-all">
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="mt-6 text-xl font-bold text-white group-hover:text-emerald-400 transition-colors">
                  {feat.title}
                </h3>
                <p className="mt-3 text-sm text-zinc-400 leading-relaxed">
                  {feat.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
