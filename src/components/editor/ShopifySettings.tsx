import React, { useState, useEffect } from 'react';
import {
  ShoppingBag,
  ExternalLink,
  RefreshCw,
  Unplug,
  CheckCircle2,
  AlertTriangle,
  Download,
  Info,
  ShieldCheck,
  Store,
  Layers,
  ArrowRight,
} from 'lucide-react';
import { ShopifyConnectionStatus, Product } from '../../types';

interface ShopifySettingsProps {
  products: Product[];
  onOpenConnectModal: () => void;
  onOpenPublishModal: () => void;
  onImportProducts: () => void;
  userPlan: string;
}

export const ShopifySettings: React.FC<ShopifySettingsProps> = ({
  products,
  onOpenConnectModal,
  onOpenPublishModal,
  onImportProducts,
  userPlan,
}) => {
  const [status, setStatus] = useState<ShopifyConnectionStatus | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [disconnecting, setDisconnecting] = useState<boolean>(false);
  const [showDisconnectConfirm, setShowDisconnectConfirm] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const fetchStatus = async () => {
    setLoading(true);
    setErrorMessage(null);
    try {
      const res = await fetch('/api/shopify/status');
      const data = await res.json();
      if (data.success) {
        setStatus(data);
      } else {
        setErrorMessage(data.error || 'Failed to load Shopify status.');
      }
    } catch (err: any) {
      setErrorMessage('Could not connect to StoreAI server.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStatus();
  }, []);

  const handleDisconnect = async () => {
    setDisconnecting(true);
    try {
      const res = await fetch('/api/shopify/disconnect', { method: 'POST' });
      const data = await res.json();
      if (data.success) {
        setShowDisconnectConfirm(false);
        fetchStatus();
      } else {
        alert(data.error || 'Failed to disconnect Shopify store.');
      }
    } catch (err) {
      alert('Error disconnecting store.');
    } finally {
      setDisconnecting(false);
    }
  };

  const syncedProductsCount = products.filter((p) => p.shopify_product_id).length;
  const pendingProductsCount = products.filter(
    (p) => !p.shopify_product_id || p.shopify_sync_status === 'CHANGES_PENDING'
  ).length;

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center p-8">
        <div className="flex items-center gap-3 text-zinc-400">
          <RefreshCw className="h-5 w-5 animate-spin text-emerald-400" />
          <span className="text-sm font-medium">Checking Shopify connection status...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 p-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-3xl border border-white/10 bg-zinc-900/60 backdrop-blur-xl">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
            <ShoppingBag className="h-7 w-7" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold text-white">Shopify Connection</h2>
              {status?.connected ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-xs font-semibold text-emerald-400 border border-emerald-500/20">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Connected
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/10 px-2.5 py-0.5 text-xs font-semibold text-amber-400 border border-amber-500/20">
                  <AlertTriangle className="h-3.5 w-3.5" />
                  Not Connected
                </span>
              )}
            </div>
            <p className="text-xs text-zinc-400 mt-1">
              Connect your Shopify account to synchronize AI-generated products, descriptions, variants, and media directly.
            </p>
          </div>
        </div>

        {!status?.connected ? (
          <button
            onClick={onOpenConnectModal}
            className="shrink-0 flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-xs font-bold text-black transition-all hover:bg-emerald-400 shadow-lg shadow-emerald-500/20"
          >
            <ShoppingBag className="h-4 w-4" />
            <span>Connect Shopify</span>
          </button>
        ) : (
          <div className="flex items-center gap-2">
            <a
              href={`https://${status.shopDomain}/admin`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-xs font-semibold text-zinc-300 hover:bg-white/10 hover:text-white transition"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>Shopify Admin</span>
            </a>
            <button
              onClick={() => setShowDisconnectConfirm(true)}
              className="flex items-center gap-1.5 rounded-xl border border-red-500/20 bg-red-500/10 px-3 py-2.5 text-xs font-semibold text-red-400 hover:bg-red-500/20 transition"
              title="Disconnect Store"
            >
              <Unplug className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Main Connection Details */}
      {status?.connected ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Active Store Details Card */}
          <div className="md:col-span-2 rounded-3xl border border-white/10 bg-zinc-900/40 p-6 space-y-4">
            <h3 className="text-sm font-semibold text-zinc-300 flex items-center gap-2">
              <Store className="h-4 w-4 text-emerald-400" />
              Connected Store Details
            </h3>

            <div className="grid grid-cols-2 gap-4 text-xs">
              <div className="p-3.5 rounded-2xl bg-zinc-950/60 border border-white/5">
                <span className="text-zinc-500 block mb-1">Store Name</span>
                <span className="font-semibold text-white text-sm">{status.shopName || status.shopDomain}</span>
              </div>
              <div className="p-3.5 rounded-2xl bg-zinc-950/60 border border-white/5">
                <span className="text-zinc-500 block mb-1">Shopify Domain</span>
                <span className="font-semibold text-emerald-400">{status.shopDomain}</span>
              </div>
              <div className="p-3.5 rounded-2xl bg-zinc-950/60 border border-white/5">
                <span className="text-zinc-500 block mb-1">Connected Date</span>
                <span className="font-medium text-zinc-300">
                  {status.connectedAt ? new Date(status.connectedAt).toLocaleDateString() : 'Active'}
                </span>
              </div>
              <div className="p-3.5 rounded-2xl bg-zinc-950/60 border border-white/5">
                <span className="text-zinc-500 block mb-1">Last Synchronized</span>
                <span className="font-medium text-zinc-300">
                  {status.lastSyncedAt ? new Date(status.lastSyncedAt).toLocaleString() : 'Never'}
                </span>
              </div>
            </div>

            <div className="pt-2 flex flex-wrap gap-3">
              <button
                onClick={onOpenPublishModal}
                className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-3 text-xs font-bold text-black hover:bg-emerald-400 transition"
              >
                <RefreshCw className="h-4 w-4" />
                <span>Publish / Sync Products ({products.length})</span>
              </button>
              <button
                onClick={onImportProducts}
                className="flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-zinc-800 px-4 py-3 text-xs font-semibold text-zinc-200 hover:bg-zinc-700 transition"
              >
                <Download className="h-4 w-4 text-emerald-400" />
                <span>Import Catalog</span>
              </button>
            </div>
          </div>

          {/* Sync Stats Summary */}
          <div className="rounded-3xl border border-white/10 bg-zinc-900/40 p-6 flex flex-col justify-between space-y-4">
            <div>
              <h3 className="text-sm font-semibold text-zinc-300 flex items-center gap-2">
                <Layers className="h-4 w-4 text-emerald-400" />
                Catalog Status
              </h3>
              <p className="text-xs text-zinc-400 mt-1">Real-time sync telemetry with Shopify GraphQL Admin API.</p>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs p-3 rounded-xl bg-zinc-950/80 border border-white/5">
                <span className="text-zinc-400">Total StoreAI Products</span>
                <span className="font-bold text-white">{products.length}</span>
              </div>
              <div className="flex items-center justify-between text-xs p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                <span className="text-emerald-400">Published to Shopify</span>
                <span className="font-bold text-emerald-400">{syncedProductsCount}</span>
              </div>
              <div className="flex items-center justify-between text-xs p-3 rounded-xl bg-amber-500/10 border border-amber-500/20">
                <span className="text-amber-400">Pending / Unsynced</span>
                <span className="font-bold text-amber-400">{pendingProductsCount}</span>
              </div>
            </div>

            <div className="pt-2 text-[11px] text-zinc-500 flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
              <span>Tokens stored securely server-side</span>
            </div>
          </div>
        </div>
      ) : (
        /* Unconnected State Setup Info */
        <div className="rounded-3xl border border-white/10 bg-zinc-900/40 p-8 text-center space-y-4">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-zinc-800 text-zinc-400">
            <ShoppingBag className="h-8 w-8" />
          </div>
          <div className="max-w-md mx-auto space-y-2">
            <h3 className="text-lg font-bold text-white">No Shopify Store Connected</h3>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Connect your Shopify store to push generated products, descriptions, AI imagery, and prices directly to your live commerce storefront.
            </p>
          </div>

          <div className="pt-2 flex justify-center">
            <button
              onClick={onOpenConnectModal}
              className="flex items-center gap-2 rounded-xl bg-emerald-500 px-6 py-3.5 text-xs font-bold text-black hover:bg-emerald-400 transition shadow-lg shadow-emerald-500/20"
            >
              <span>Connect Shopify Store Now</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-8 max-w-lg mx-auto rounded-2xl border border-white/5 bg-zinc-950 p-4 text-left space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-zinc-300">
              <Info className="h-4 w-4 text-emerald-400" />
              <span>API Scopes & Permissions Requested:</span>
            </div>
            <ul className="text-[11px] text-zinc-400 space-y-1 list-disc list-inside">
              <li><code className="text-emerald-400">read_products</code> — Fetch existing Shopify products to prevent duplication</li>
              <li><code className="text-emerald-400">write_products</code> — Publish AI-generated products, variants, and media</li>
            </ul>
          </div>
        </div>
      )}

      {/* Disconnect Confirmation Modal */}
      {showDisconnectConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xl">
          <div className="relative w-full max-w-md rounded-3xl border border-red-500/30 bg-zinc-950 p-6 shadow-2xl space-y-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-500/20 text-red-400 border border-red-500/30">
              <AlertTriangle className="h-6 w-6" />
            </div>

            <div>
              <h3 className="text-lg font-bold text-white">Disconnect Shopify Store?</h3>
              <p className="text-xs text-zinc-400 mt-2 leading-relaxed">
                Disconnect StoreAI from <strong className="text-white">{status?.shopDomain}</strong>?
                <br /><br />
                Your StoreAI products, generated designs, and existing Shopify products will <strong>NOT</strong> be deleted.
              </p>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                onClick={() => setShowDisconnectConfirm(false)}
                className="flex-1 rounded-xl border border-white/10 bg-white/5 py-3 text-xs font-semibold text-white hover:bg-white/10"
              >
                Cancel
              </button>
              <button
                onClick={handleDisconnect}
                disabled={disconnecting}
                className="flex-1 rounded-xl bg-red-500 py-3 text-xs font-bold text-white hover:bg-red-400 disabled:opacity-50"
              >
                {disconnecting ? 'Disconnecting...' : 'Confirm Disconnect'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
