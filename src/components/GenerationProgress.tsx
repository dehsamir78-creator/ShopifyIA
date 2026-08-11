import React, { useEffect, useState } from 'react';
import { Sparkles, CheckCircle2, Loader2, Store } from 'lucide-react';

interface GenerationProgressProps {
  onComplete?: () => void;
}

export const GenerationProgress: React.FC<GenerationProgressProps> = () => {
  const steps = [
    "Understanding your brand...",
    "Planning your store...",
    "Creating your layout...",
    "Writing your products...",
    "Almost ready...",
  ];

  const [currentStep, setCurrentStep] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentStep((prev) => {
        if (prev < steps.length - 1) return prev + 1;
        return prev;
      });
    }, 1800);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center p-6 bg-[#050505]/95 backdrop-blur-2xl">
      <div className="relative flex flex-col items-center max-w-md text-center">
        
        {/* Glowing Orb */}
        <div className="relative mb-8 flex h-24 w-24 items-center justify-center">
          <div className="absolute inset-0 rounded-full bg-emerald-500/20 blur-2xl animate-pulse" />
          <div className="relative flex h-20 w-20 items-center justify-center rounded-2xl bg-emerald-500 text-black shadow-2xl emerald-glow">
            <Store className="h-10 w-10 animate-bounce" />
          </div>
        </div>

        <h2 className="text-2xl font-bold text-white tracking-tight">
          Building Your AI Store
        </h2>
        <p className="text-xs text-gray-400 mt-1">
          StoreAI & Gemini are generating your custom e-commerce architecture.
        </p>

        {/* Progress Step List */}
        <div className="mt-8 w-full space-y-3 rounded-2xl border border-[#262626] bg-[#171717] p-5 text-left shadow-2xl">
          {steps.map((stepText, idx) => {
            const isFinished = idx < currentStep;
            const isCurrent = idx === currentStep;

            return (
              <div
                key={idx}
                className={`flex items-center gap-3 text-xs transition-all duration-300 ${
                  isFinished
                    ? 'text-emerald-400 font-semibold'
                    : isCurrent
                    ? 'text-white font-bold'
                    : 'text-gray-600'
                }`}
              >
                {isFinished ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                ) : isCurrent ? (
                  <Loader2 className="h-4 w-4 text-emerald-400 animate-spin shrink-0" />
                ) : (
                  <div className="h-4 w-4 rounded-full border border-gray-700 shrink-0" />
                )}
                <span>{stepText}</span>
              </div>
            );
          })}
        </div>

        {/* Status indicator bar */}
        <div className="mt-6 w-full h-1.5 rounded-full bg-[#171717] border border-[#262626] overflow-hidden">
          <div
            className="h-full bg-emerald-500 transition-all duration-500"
            style={{ width: `${((currentStep + 1) / steps.length) * 100}%` }}
          />
        </div>
      </div>
    </div>
  );
};
