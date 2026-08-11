import React from 'react';
import { Palette, Type, Square, Sparkles } from 'lucide-react';
import { StoreConfig } from '../../types';

interface ThemeEditorProps {
  storeConfig: StoreConfig;
  onUpdateConfig: (updated: StoreConfig) => void;
}

export const ThemeEditor: React.FC<ThemeEditorProps> = ({
  storeConfig,
  onUpdateConfig,
}) => {
  const brand = storeConfig.brand;

  const fontOptions = [
    'Inter',
    'Playfair Display',
    'Space Grotesk',
    'Montserrat',
    'Outfit',
    'Syne',
  ];

  const radiusOptions: Array<'none' | 'sm' | 'md' | 'lg' | 'full'> = ['none', 'sm', 'md', 'lg', 'full'];
  const buttonStyleOptions: Array<'solid' | 'outline' | 'glass' | 'pill'> = ['solid', 'outline', 'glass', 'pill'];

  const colorPresets = [
    { name: 'Emerald', hex: '#10B981' },
    { name: 'Royal Gold', hex: '#D4AF37' },
    { name: 'Cyber Purple', hex: '#A855F7' },
    { name: 'Ocean Blue', hex: '#3B82F6' },
    { name: 'Crimson Luxe', hex: '#E11D48' },
    { name: 'Monochrome', hex: '#F4F4F5' },
  ];

  const updateBrandField = (field: keyof typeof brand, value: any) => {
    onUpdateConfig({
      ...storeConfig,
      brand: {
        ...brand,
        [field]: value,
      },
    });
  };

  return (
    <div className="flex flex-col h-full bg-zinc-950 p-6 overflow-y-auto space-y-8">
      <div>
        <div className="flex items-center gap-2 text-emerald-400 mb-1">
          <Palette className="h-5 w-5" />
          <h2 className="text-lg font-bold text-white">Theme & Visual Style</h2>
        </div>
        <p className="text-xs text-zinc-400">
          Customize colors, typography, and button geometries in real time.
        </p>
      </div>

      {/* Primary Color Palette */}
      <div className="space-y-3">
        <label className="text-xs font-semibold text-zinc-300 uppercase tracking-wider block">
          Primary Accent Color
        </label>

        <div className="flex items-center gap-3">
          <input
            type="color"
            value={brand.primaryColor || '#10B981'}
            onChange={(e) => updateBrandField('primaryColor', e.target.value)}
            className="h-10 w-12 rounded-lg border border-white/10 bg-transparent cursor-pointer"
          />
          <input
            type="text"
            value={brand.primaryColor}
            onChange={(e) => updateBrandField('primaryColor', e.target.value)}
            className="rounded-xl border border-white/10 bg-zinc-900 px-3 py-2 text-xs font-mono text-white w-32 focus:border-emerald-500 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-2 pt-1">
          {colorPresets.map((cp) => (
            <button
              key={cp.hex}
              onClick={() => updateBrandField('primaryColor', cp.hex)}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-white/10 bg-zinc-900 text-[11px] text-zinc-300 hover:border-white/30"
            >
              <span className="h-3 w-3 rounded-full" style={{ backgroundColor: cp.hex }} />
              <span>{cp.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Secondary, Background, and Text Colors */}
      <div className="grid grid-cols-3 gap-3">
        <div>
          <label className="text-[11px] font-semibold text-zinc-300 uppercase tracking-wider block mb-1.5">
            Secondary Color
          </label>
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={brand.secondaryColor || '#1E293B'}
              onChange={(e) => updateBrandField('secondaryColor', e.target.value)}
              className="h-9 w-9 rounded-lg border border-white/10 bg-transparent cursor-pointer shrink-0"
            />
            <input
              type="text"
              value={brand.secondaryColor}
              onChange={(e) => updateBrandField('secondaryColor', e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-zinc-900 px-2.5 py-1.5 text-xs font-mono text-white focus:outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        <div>
          <label className="text-[11px] font-semibold text-zinc-300 uppercase tracking-wider block mb-1.5">
            Background
          </label>
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={brand.backgroundColor || '#09090B'}
              onChange={(e) => updateBrandField('backgroundColor', e.target.value)}
              className="h-9 w-9 rounded-lg border border-white/10 bg-transparent cursor-pointer shrink-0"
            />
            <input
              type="text"
              value={brand.backgroundColor}
              onChange={(e) => updateBrandField('backgroundColor', e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-zinc-900 px-2.5 py-1.5 text-xs font-mono text-white focus:outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        <div>
          <label className="text-[11px] font-semibold text-zinc-300 uppercase tracking-wider block mb-1.5">
            Text Color
          </label>
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={brand.textColor || '#FAFAFA'}
              onChange={(e) => updateBrandField('textColor', e.target.value)}
              className="h-9 w-9 rounded-lg border border-white/10 bg-transparent cursor-pointer shrink-0"
            />
            <input
              type="text"
              value={brand.textColor}
              onChange={(e) => updateBrandField('textColor', e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-zinc-900 px-2.5 py-1.5 text-xs font-mono text-white focus:outline-none focus:border-emerald-500"
            />
          </div>
        </div>
      </div>

      {/* Typography Selection */}
      <div className="space-y-3">
        <label className="text-xs font-semibold text-zinc-300 uppercase tracking-wider block">
          Font Family
        </label>
        <div className="grid grid-cols-2 gap-2">
          {fontOptions.map((font) => (
            <button
              key={font}
              onClick={() => updateBrandField('fontStyle', font)}
              className={`p-3 rounded-xl border text-left text-xs font-semibold transition-all ${
                brand.fontStyle === font
                  ? 'border-emerald-500 bg-emerald-500/10 text-white'
                  : 'border-white/10 bg-zinc-900 text-zinc-400 hover:border-white/20'
              }`}
            >
              <span style={{ fontFamily: font }}>{font}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Border Radius */}
      <div className="space-y-3">
        <label className="text-xs font-semibold text-zinc-300 uppercase tracking-wider block">
          Border Radius
        </label>
        <div className="flex items-center gap-2">
          {radiusOptions.map((r) => (
            <button
              key={r}
              onClick={() => updateBrandField('borderRadius', r)}
              className={`flex-1 py-2 rounded-xl border text-xs font-mono uppercase transition-all ${
                (brand.borderRadius || 'md') === r
                  ? 'border-emerald-500 bg-emerald-500/20 text-emerald-300'
                  : 'border-white/10 bg-zinc-900 text-zinc-400'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {/* Button Style */}
      <div className="space-y-3">
        <label className="text-xs font-semibold text-zinc-300 uppercase tracking-wider block">
          Button Geometry & Style
        </label>
        <div className="grid grid-cols-2 gap-2">
          {buttonStyleOptions.map((bs) => (
            <button
              key={bs}
              onClick={() => updateBrandField('buttonStyle', bs)}
              className={`py-2.5 px-3 rounded-xl border text-xs font-semibold capitalize transition-all ${
                (brand.buttonStyle || 'solid') === bs
                  ? 'border-emerald-500 bg-emerald-500 text-black font-bold'
                  : 'border-white/10 bg-zinc-900 text-zinc-400 hover:border-white/20'
              }`}
            >
              {bs} Style
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
