import React, { useState } from 'react';
import {
  X,
  ShoppingBag,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  ExternalLink,
  Layers,
  ArrowRight,
  ShieldAlert,
  Sparkles,
  Store,
  Check,
} from 'lucide-react';
import { Product, ShopifyConnectionStatus } from '../../types';

interface PublishShopifyModalProps {
  isOpen: boolean;
  onClose: () => void;
  products: Product[];
  storeName: string;
  userPlan: string;
  onProductsUpdated: (updatedProducts: Product[]) => void;
  onOpenBilling?: () => void;
  onOpenConnectModal?: () => void;
}

type PublishStep = 'review' | 'publishing' | 'results';

export const PublishShopifyModal: React.FC<PublishShopifyModalProps> = ({
  isOpen,
  onClose,
  products,
  storeName,
  userPlan,
  onProductsUpdated,
  onOpenBilling,
  onOpenConnectModal,
}) => {
  const [step, setStep] = useState<PublishStep>('review');
  const [progressPercent, setProgressPercent] = useState<number>(0);
  const [progressLabel, setProgressLabel] = useState<string>('Preparing products...');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [planError, setPlanError] = useState<boolean>(false);
  const [notConnectedError, setNotConnectedError] = useState<boolean>(false);
  const [generalError, setGeneralError] = useState<string | null>(null);

  const [publishSummary, setPublishSummary] = useState<{
    publishedCount: number;
    updatedCount: number;
    failedCount: number;
    shopDomain: string;
    results: Array<{ id: string; name: string; status: 'PUBLISHED' | 'UPDATED' | 'ERROR'; shopifyProductId?: string; error?: string }>;
  } | null>(null);

  if (!isOpen) return null;

  const isFreePlan = userPlan.toLowerCase() === 'free';

  const getProductSyncBadge = (prod: Product) => {
    if (!prod.shopify_product_id) {
      return (
        <span className="rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-400 border border-emerald-500/20">
          READY (New)
        </span>
      );
    }
    if (prod.shopify_sync_status === 'CHANGES_PENDING') {
      return (
        <span className="rounded-full bg-amber-500/10 px-2.5 py-0.5 text-[10px] font-semibold text-amber-400 border border-amber-500/20">
          CHANGES DETECTED
        </span>
      );
    }
    if (prod.shopify_sync_status === 'ERROR') {
      return (
        <span className="rounded-full bg-red-500/10 px-2.5 py-0.5 text-[10px] font-semibold text-red-400 border border-red-500/20">
          ERROR
        </span>
      );
    }
    return (
      <span className="rounded-full bg-zinc-800 px-2.5 py-0.5 text-[10px] font-semibold text-zinc-300 border border-white/10">
        ALREADY PUBLISHED
      </span>
    );
  };

  const handleStartPublish = async (targetProducts = products) => {
    setPlanError(false);
    setNotConnectedError(false);
    setGeneralError(null);

    if (isFreePlan) {
      setPlanError(true);
      return;
    }

    setStep('publishing');
    setIsSubmitting(true);
    setProgressPercent(15);
    setProgressLabel('Preparing product definitions & images...');

    // Simulate progress phases
    const timer1 = setTimeout(() => {
      setProgressPercent(40);
      setProgressLabel('Uploading product media to Shopify...');
    }, 600);

    const timer2 = setTimeout(() => {
      setProgressPercent(70);
      setProgressLabel('Executing Shopify Admin GraphQL mutations...');
    }, 1200);

    try {
      const res = await fetch('/api/shopify/publish-products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ products: targetProducts }),
      });

      const data = await res.json();
      clearTimeout(timer1);
      clearTimeout(timer2);

      if (!res.ok) {
        if (data.code === 'PLAN_REQUIRED') {
          setPlanError(true);
          setStep('review');
        } else if (data.code === 'NOT_CONNECTED') {
          setNotConnectedError(true);
          setStep('review');
        } else {
          setGeneralError(data.error || 'Shopify publication failed.');
          setStep('review');
        }
        setIsSubmitting(false);
        return;
      }

      setProgressPercent(100);
      setProgressLabel('Finalizing store synchronization...');

      // Update local product records with returned shopify IDs and sync status
      const updatedProductList = products.map((p) => {
        const match = data.results?.find((r: any) => r.id === p.id);
        if (match) {
          if (match.status === 'PUBLISHED' || match.status === 'UPDATED') {
            return {
              ...p,
              shopify_product_id: match.shopifyProductId || p.shopify_product_id,
              shopify_sync_status: 'PUBLISHED' as const,
              shopify_last_synced_at: new Date().toISOString(),
              shopify_last_error: undefined,
            };
          } else {
            return {
              ...p,
              shopify_sync_status: 'ERROR' as const,
              shopify_last_error: match.error,
            };
          }
        }
        return p;
      });

      onProductsUpdated(updatedProductList);

      setPublishSummary({
        publishedCount: data.publishedCount || 0,
        updatedCount: data.updatedCount || 0,
        failedCount: data.failedCount || 0,
        shopDomain: data.shopDomain || 'myshopify.com',
        results: data.results || [],
      });

      setStep('results');
    } catch (err: any) {
      setGeneralError(err.message || 'Error publishing to Shopify.');
      setStep('review');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRetryFailed = () => {
    if (!publishSummary) return;
    const failedIds = new Set(publishSummary.results.filter((r) => r.status === 'ERROR').map((r) => r.id));
    const failedProducts = products.filter((p) => failedIds.has(p.id));
    if (failedProducts.length > 0) {
      handleStartPublish(failedProducts);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xl animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl overflow-hidden rounded-3xl border border-white/10 bg-zinc-950 p-6 sm:p-8 shadow-2xl">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 rounded-full p-2 text-zinc-400 hover:bg-white/10 hover:text-white"
        >
          <X className="h-5 w-5" />
        </button>

        {/* STEP 1: PRE-PUBLISH REVIEW */}
        {step === 'review' && (
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                <ShoppingBag className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-white">Publish to Shopify</h3>
                <p className="text-xs text-zinc-400">Review your products and store configuration before syncing.</p>
              </div>
            </div>

            {/* Errors if plan or connection invalid */}
            {planError && (
              <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold text-amber-400">
                  <ShieldAlert className="h-4 w-4 shrink-0" />
                  <span>Subscription Upgrade Required</span>
                </div>
                <p className="text-xs text-amber-300/90 leading-relaxed">
                  Shopify publishing is available on paid plans (STARTER, PRO, or BUSINESS). Upgrade your plan to push AI-generated stores and catalogs directly to Shopify.
                </p>
                {onOpenBilling && (
                  <button
                    onClick={() => {
                      onClose();
                      onOpenBilling();
                    }}
                    className="flex items-center gap-2 rounded-xl bg-amber-400 px-4 py-2.5 text-xs font-bold text-black hover:bg-amber-300 transition"
                  >
                    <span>Upgrade Plan Now</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                )}
              </div>
            )}

            {notConnectedError && (
              <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold text-amber-400">
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  <span>Shopify Store Not Connected</span>
                </div>
                <p className="text-xs text-amber-300/90 leading-relaxed">
                  Please connect your Shopify store using the Shopify connection manager before publishing products.
                </p>
                {onOpenConnectModal && (
                  <button
                    onClick={() => {
                      onClose();
                      onOpenConnectModal();
                    }}
                    className="flex items-center gap-2 rounded-xl bg-amber-400 px-4 py-2.5 text-xs font-bold text-black hover:bg-amber-300 transition"
                  >
                    <span>Connect Shopify Store</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                )}
              </div>
            )}

            {generalError && (
              <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-3.5 text-xs text-red-400">
                {generalError}
              </div>
            )}

            {/* Product Catalog Review Table */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold text-zinc-300">
                <span>Products to Publish ({products.length})</span>
                <span className="text-zinc-500">GraphQL v2024-04</span>
              </div>

              <div className="max-h-60 overflow-y-auto space-y-2 rounded-2xl border border-white/10 bg-zinc-900/60 p-3">
                {products.length === 0 ? (
                  <div className="py-8 text-center text-xs text-zinc-500">
                    No products generated yet. Use the Product Manager to create products first.
                  </div>
                ) : (
                  products.map((prod) => (
                    <div
                      key={prod.id}
                      className="flex items-center justify-between p-2.5 rounded-xl bg-zinc-950/80 border border-white/5 text-xs"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={prod.image || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=200'}
                          alt={prod.name}
                          className="h-10 w-10 shrink-0 rounded-lg object-cover border border-white/10"
                        />
                        <div className="min-w-0">
                          <p className="font-semibold text-white truncate">{prod.name}</p>
                          <p className="text-[11px] text-zinc-400">${Number(prod.price).toFixed(2)} • {prod.category}</p>
                        </div>
                      </div>
                      <div className="shrink-0">{getProductSyncBadge(prod)}</div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Safety Safeguard Warnings */}
            <div className="rounded-2xl border border-white/5 bg-zinc-900/40 p-3.5 space-y-1.5 text-[11px] text-zinc-400">
              <div className="flex items-center gap-1.5 font-semibold text-zinc-300">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                <span>Safeguards Active:</span>
              </div>
              <ul className="list-disc list-inside space-y-0.5 pl-1">
                <li>Existing Shopify theme will <strong>NOT</strong> be overwritten automatically.</li>
                <li>Existing Shopify products will <strong>NOT</strong> be deleted.</li>
              </ul>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                onClick={onClose}
                className="flex-1 rounded-xl border border-white/10 bg-white/5 py-3 text-xs font-semibold text-white hover:bg-white/10"
              >
                Cancel
              </button>
              <button
                onClick={() => handleStartPublish()}
                disabled={products.length === 0 || isSubmitting}
                className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-emerald-500 py-3 text-xs font-bold text-black hover:bg-emerald-400 disabled:opacity-50 transition shadow-lg shadow-emerald-500/20"
              >
                <span>Publish to Shopify Now</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: PUBLISHING PROGRESS */}
        {step === 'publishing' && (
          <div className="py-12 flex flex-col items-center text-center space-y-6">
            <div className="relative flex h-20 w-20 items-center justify-center rounded-3xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
              <RefreshCw className="h-10 w-10 animate-spin" />
            </div>

            <div className="space-y-2 max-w-sm">
              <h3 className="text-lg font-bold text-white">Publishing Products to Shopify</h3>
              <p className="text-xs text-emerald-400 font-medium">{progressLabel}</p>
            </div>

            {/* Progress Bar */}
            <div className="w-full max-w-md space-y-1.5">
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-zinc-900 border border-white/10">
                <div
                  className="h-full bg-emerald-500 transition-all duration-500"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
              <div className="flex justify-between text-[10px] text-zinc-500 font-mono">
                <span>Shopify GraphQL API</span>
                <span>{progressPercent}%</span>
              </div>
            </div>
          </div>
        )}

        {/* STEP 3: RESULTS / FINAL SUCCESS SCREEN */}
        {step === 'results' && publishSummary && (
          <div className="space-y-6">
            <div className="flex flex-col items-center text-center space-y-2">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 mb-2">
                <CheckCircle2 className="h-8 w-8" />
              </div>
              <span className="rounded-full bg-emerald-500/10 px-3 py-1 text-[10px] font-bold text-emerald-400 uppercase tracking-wider border border-emerald-500/20">
                Sync Completed
              </span>
              <h3 className="text-2xl font-bold text-white">Your products are live on Shopify ✓</h3>
              <p className="text-xs text-zinc-400">
                Synchronized with <span className="text-emerald-400 font-semibold">{publishSummary.shopDomain}</span>
              </p>
            </div>

            {/* Summary Metrics Grid */}
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="rounded-2xl border border-white/5 bg-zinc-900/60 p-3.5">
                <span className="text-zinc-500 block text-[10px] uppercase font-semibold mb-1">Created</span>
                <span className="text-xl font-bold text-emerald-400">{publishSummary.publishedCount}</span>
              </div>
              <div className="rounded-2xl border border-white/5 bg-zinc-900/60 p-3.5">
                <span className="text-zinc-500 block text-[10px] uppercase font-semibold mb-1">Updated</span>
                <span className="text-xl font-bold text-blue-400">{publishSummary.updatedCount}</span>
              </div>
              <div className="rounded-2xl border border-white/5 bg-zinc-900/60 p-3.5">
                <span className="text-zinc-500 block text-[10px] uppercase font-semibold mb-1">Failed</span>
                <span className={`text-xl font-bold ${publishSummary.failedCount > 0 ? 'text-red-400' : 'text-zinc-400'}`}>
                  {publishSummary.failedCount}
                </span>
              </div>
            </div>

            {/* Partial Failure Retry Box */}
            {publishSummary.failedCount > 0 && (
              <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-4 space-y-3 text-xs">
                <div className="flex items-center justify-between text-red-400 font-semibold">
                  <span>{publishSummary.failedCount} products failed to sync:</span>
                  <button
                    onClick={handleRetryFailed}
                    className="flex items-center gap-1.5 rounded-lg bg-red-500 px-3 py-1 text-[11px] font-bold text-white hover:bg-red-400 transition"
                  >
                    <RefreshCw className="h-3 w-3" />
                    <span>Retry Failed Products</span>
                  </button>
                </div>
                <div className="max-h-28 overflow-y-auto space-y-1 text-[11px]">
                  {publishSummary.results
                    .filter((r) => r.status === 'ERROR')
                    .map((r) => (
                      <div key={r.id} className="text-red-300/90 truncate">
                        • <strong>{r.name}</strong>: {r.error}
                      </div>
                    ))}
                </div>
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button
                onClick={onClose}
                className="flex-1 rounded-xl border border-white/10 bg-white/5 py-3 text-xs font-semibold text-white hover:bg-white/10"
              >
                Back to Store Editor
              </button>
              <a
                href={`https://${publishSummary.shopDomain}/admin/products`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-emerald-500 py-3 text-xs font-bold text-black hover:bg-emerald-400 transition shadow-lg shadow-emerald-500/20"
              >
                <span>View Products in Shopify</span>
                <ExternalLink className="h-4 w-4" />
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
