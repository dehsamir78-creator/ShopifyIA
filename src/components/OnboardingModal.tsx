import React, { useState } from 'react';
import { X, ArrowRight, ArrowLeft, Sparkles, Check, Wand2, AlertTriangle } from 'lucide-react';
import { OnboardingData } from '../types';

interface OnboardingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmitOnboarding: (data: OnboardingData) => void;
  errorMessage?: string | null;
}

export const OnboardingModal: React.FC<OnboardingModalProps> = ({
  isOpen,
  onClose,
  onSubmitOnboarding,
  errorMessage,
}) => {
  if (!isOpen) return null;

  const [step, setStep] = useState(1);

  const [formData, setFormData] = useState<OnboardingData>({
    storeName: '',
    whatYouSell: '',
    targetAudience: '',
    brandStyle: 'Luxury',
    primaryColor: '#10B981',
    numberOfProducts: 6,
    productSource: 'Generate products with AI',
    pagesRequired: ['Home', 'Shop', 'About', 'Contact', 'FAQ'],
    description: '',
  });

  const stylesList = [
    { name: 'Minimal', desc: 'Clean, spacious, high contrast', color: '#18181B' },
    { name: 'Luxury', desc: 'High-end, elegant, gold or emerald accents', color: '#10B981' },
    { name: 'Streetwear', desc: 'Bold, dark, urban, vibrant cyber tones', color: '#A855F7' },
    { name: 'Modern', desc: 'Sleek, tech-forward, smooth gradients', color: '#3B82F6' },
    { name: 'Elegant', desc: 'Refined serif typography and soft tones', color: '#F43F5E' },
    { name: 'Sport', desc: 'High energy, dynamic, bold contrast', color: '#F97316' },
    { name: 'Bold', desc: 'Expressive typography, high visual impact', color: '#EAB308' },
  ];

  const colorPalettes = [
    { name: 'Emerald Cyber', hex: '#10B981' },
    { name: 'Royal Gold', hex: '#D4AF37' },
    { name: 'Electric Purple', hex: '#A855F7' },
    { name: 'Sapphire Blue', hex: '#3B82F6' },
    { name: 'Crimson Luxe', hex: '#E11D48' },
    { name: 'Monochrome Silver', hex: '#9CA3AF' },
  ];

  const productSources = [
    'Generate products with AI',
    'Add products myself',
    'Import product catalog',
  ] as const;

  const availablePages = [
    'Home',
    'Shop',
    'About',
    'Contact',
    'FAQ',
    'Shipping & Returns',
    'Privacy Policy',
    'Terms & Conditions',
  ];

  const togglePage = (pageName: string) => {
    setFormData((prev) => {
      const exists = prev.pagesRequired.includes(pageName);
      return {
        ...prev,
        pagesRequired: exists
          ? prev.pagesRequired.filter((p) => p !== pageName)
          : [...prev.pagesRequired, pageName],
      };
    });
  };

  const handleNext = () => {
    if (step < 4) {
      setStep(step + 1);
    } else {
      onSubmitOnboarding(formData);
    }
  };

  const handleBack = () => {
    if (step > 1) setStep(step - 1);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#050505]/80 backdrop-blur-xl animate-in fade-in duration-300">
      <div className="relative w-full max-w-2xl overflow-hidden rounded-3xl border border-[#262626] bg-[#0a0a0a] p-6 sm:p-8 shadow-2xl">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 rounded-full p-2 text-gray-400 hover:bg-[#171717] hover:text-white transition-colors"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Header Progress Indicator */}
        <div className="mb-8 pr-8">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">Store Onboarding</h2>
              <p className="text-xs text-gray-400">Step {step} of 4 • Tell StoreAI about your vision</p>
            </div>
          </div>

          <div className="mt-4 h-1.5 w-full rounded-full bg-[#171717] border border-[#262626] overflow-hidden">
            <div
              className="h-full bg-emerald-500 transition-all duration-300"
              style={{ width: `${(step / 4) * 100}%` }}
            />
          </div>
        </div>

        {errorMessage && (
          <div className="mb-6 p-4 rounded-2xl border border-red-500/30 bg-red-950/40 text-red-200 text-xs flex items-center gap-3 animate-in fade-in duration-200">
            <AlertTriangle className="h-5 w-5 text-red-400 shrink-0" />
            <div>
              <p className="font-semibold text-red-300">Generation Error</p>
              <p className="text-gray-300 mt-0.5">{errorMessage}</p>
              <p className="text-[11px] text-gray-400 mt-1">Your onboarding choices are preserved below. You can make adjustments or try generating again.</p>
            </div>
          </div>
        )}

        {/* STEP 1: Basic Store Identity */}
        {step === 1 && (
          <div className="space-y-5 animate-in slide-in-from-right duration-200">
            <div>
              <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-2">
                1. Store Name
              </label>
              <input
                type="text"
                placeholder="e.g. Aura Atelier, Veloce Tech, Lumière Botanicals"
                value={formData.storeName}
                onChange={(e) => setFormData({ ...formData, storeName: e.target.value })}
                className="w-full rounded-xl border border-[#262626] bg-[#171717] px-4 py-3 text-sm text-white placeholder-gray-600 focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-2">
                2. What do you sell?
              </label>
              <input
                type="text"
                placeholder="e.g. Swiss automatic watches, Organic skincare, Minimalist streetwear hoodies"
                value={formData.whatYouSell}
                onChange={(e) => setFormData({ ...formData, whatYouSell: e.target.value })}
                className="w-full rounded-xl border border-[#262626] bg-[#171717] px-4 py-3 text-sm text-white placeholder-gray-600 focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-2">
                3. Target Audience
              </label>
              <input
                type="text"
                placeholder="e.g. Luxury watch collectors, Urban youth, Eco-conscious professionals"
                value={formData.targetAudience}
                onChange={(e) => setFormData({ ...formData, targetAudience: e.target.value })}
                className="w-full rounded-xl border border-[#262626] bg-[#171717] px-4 py-3 text-sm text-white placeholder-gray-600 focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>
        )}

        {/* STEP 2: Brand Style & Color Palette */}
        {step === 2 && (
          <div className="space-y-6 animate-in slide-in-from-right duration-200">
            <div>
              <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-3">
                4. Select Brand Style
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {stylesList.map((styleItem) => {
                  const isSelected = formData.brandStyle === styleItem.name;
                  return (
                    <button
                      key={styleItem.name}
                      type="button"
                      onClick={() => setFormData({ ...formData, brandStyle: styleItem.name })}
                      className={`flex flex-col items-start p-3 rounded-xl border text-left transition-all ${
                        isSelected
                          ? 'border-emerald-500 bg-emerald-500/10 text-white shadow-md'
                          : 'border-[#262626] bg-[#171717] text-gray-400 hover:border-gray-600'
                      }`}
                    >
                      <span className="text-xs font-bold text-white flex items-center justify-between w-full">
                        {styleItem.name}
                        {isSelected && <Check className="h-3.5 w-3.5 text-emerald-400" />}
                      </span>
                      <span className="text-[10px] text-gray-500 mt-1">{styleItem.desc}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-3">
                5. Main Accent Color
              </label>
              <div className="flex flex-wrap items-center gap-3">
                {colorPalettes.map((p) => (
                  <button
                    key={p.hex}
                    type="button"
                    onClick={() => setFormData({ ...formData, primaryColor: p.hex })}
                    className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-medium transition-all ${
                      formData.primaryColor === p.hex
                        ? 'border-emerald-500 bg-[#262626] text-white ring-2 ring-emerald-500'
                        : 'border-[#262626] bg-[#171717] text-gray-400'
                    }`}
                  >
                    <span className="h-3.5 w-3.5 rounded-full" style={{ backgroundColor: p.hex }} />
                    <span>{p.name}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* STEP 3: Products & Pages */}
        {step === 3 && (
          <div className="space-y-6 animate-in slide-in-from-right duration-200">
            <div>
              <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-3">
                6. Number of initial products
              </label>
              <div className="flex items-center gap-3">
                {[3, 4, 6, 8, 12].map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => setFormData({ ...formData, numberOfProducts: num })}
                    className={`flex-1 py-2.5 rounded-xl border text-xs font-bold transition-all ${
                      formData.numberOfProducts === num
                        ? 'border-emerald-500 bg-emerald-500 text-black'
                        : 'border-[#262626] bg-[#171717] text-gray-300 hover:border-gray-600'
                    }`}
                  >
                    {num} Products
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-3">
                7. Product Source
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {productSources.map((src) => (
                  <button
                    key={src}
                    type="button"
                    onClick={() => setFormData({ ...formData, productSource: src })}
                    className={`p-3 rounded-xl border text-xs font-semibold text-left transition-all ${
                      formData.productSource === src
                        ? 'border-emerald-500 bg-emerald-500/10 text-white'
                        : 'border-[#262626] bg-[#171717] text-gray-400'
                    }`}
                  >
                    {src}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-3">
                8. Required Pages
              </label>
              <div className="flex flex-wrap gap-2">
                {availablePages.map((page) => {
                  const isChecked = formData.pagesRequired.includes(page);
                  return (
                    <button
                      key={page}
                      type="button"
                      onClick={() => togglePage(page)}
                      className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-all ${
                        isChecked
                          ? 'border-emerald-500 bg-emerald-500/20 text-emerald-300'
                          : 'border-[#262626] bg-[#171717] text-gray-500'
                      }`}
                    >
                      {isChecked ? '✓ ' : '+ '}
                      {page}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* STEP 4: Free-text Vision & Review */}
        {step === 4 && (
          <div className="space-y-6 animate-in slide-in-from-right duration-200">
            <div>
              <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-2">
                9. Free-text Description of Your Desired Store
              </label>
              <textarea
                rows={3}
                placeholder="e.g. I want a dark obsidian theme with gold accents. Showcase titanium watch movement, highlight 5-year warranty, include customer reviews and an exclusive newsletter signup..."
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full rounded-xl border border-[#262626] bg-[#171717] px-4 py-3 text-sm text-white placeholder-gray-600 focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div className="rounded-2xl border border-emerald-500/30 bg-emerald-950/30 p-4 space-y-2 text-xs">
              <span className="font-bold text-emerald-400 block uppercase tracking-wider">Configuration Summary</span>
              <div className="grid grid-cols-2 gap-2 text-gray-300">
                <div><span className="text-gray-500">Store Name:</span> {formData.storeName || 'Auto Name'}</div>
                <div><span className="text-gray-500">Style:</span> {formData.brandStyle}</div>
                <div><span className="text-gray-500">Selling:</span> {formData.whatYouSell || 'Custom goods'}</div>
                <div><span className="text-gray-500">Products:</span> {formData.numberOfProducts} ({formData.productSource})</div>
              </div>
            </div>
          </div>
        )}

        {/* Modal Bottom Actions */}
        <div className="mt-8 pt-4 border-t border-[#262626] flex items-center justify-between">
          {step > 1 ? (
            <button
              type="button"
              onClick={handleBack}
              className="inline-flex items-center gap-2 text-xs font-semibold text-gray-400 hover:text-white"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back</span>
            </button>
          ) : <div />}

          <button
            type="button"
            onClick={handleNext}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 px-6 py-3 text-sm font-bold text-black shadow-lg transition-all"
          >
            {step === 4 ? (
              <>
                <Wand2 className="h-4 w-4" />
                <span>Generate my store →</span>
              </>
            ) : (
              <>
                <span>Next step</span>
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </div>

      </div>
    </div>
  );
};
