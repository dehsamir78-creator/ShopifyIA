import React, { useState, useEffect } from 'react';
import { X, ShoppingBag, ArrowRight, CheckCircle2, AlertCircle, RefreshCw, Key, Shield } from 'lucide-react';

interface ShopifyConnectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  actionType?: 'connect' | 'publish';
  storeName?: string;
}

export const ShopifyConnectModal: React.FC<ShopifyConnectModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  actionType = 'connect',
  storeName = 'StoreAI Store',
}) => {
  const [shopDomainInput, setShopDomainInput] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [configMissingNotice, setConfigMissingNotice] = useState<string | null>(null);

  useEffect(() => {
    // Listen for postMessage from Shopify OAuth callback popup
    const handleMessage = (event: MessageEvent) => {
      if (event.data?.type === 'SHOPIFY_AUTH_SUCCESS') {
        setLoading(false);
        if (onSuccess) onSuccess();
        onClose();
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [onSuccess, onClose]);

  if (!isOpen) return null;

  const handleConnectOAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!shopDomainInput.trim()) {
      setErrorMsg('Please enter your Shopify store domain (e.g. mybrand.myshopify.com).');
      return;
    }

    setLoading(true);
    setErrorMsg(null);
    setConfigMissingNotice(null);

    try {
      const res = await fetch(`/api/shopify/auth/url?shop=${encodeURIComponent(shopDomainInput.trim())}`);
      const data = await res.json();

      if (data.success && data.authUrl) {
        // Open OAuth popup window
        const width = 600;
        const height = 700;
        const left = window.screen.width / 2 - width / 2;
        const top = window.screen.height / 2 - height / 2;

        const popup = window.open(
          data.authUrl,
          'ShopifyOAuth',
          `width=${width},height=${height},top=${top},left=${left},scrollbars=yes,resizable=yes`
        );

        if (!popup || popup.closed || typeof popup.closed === 'undefined') {
          setErrorMsg('Popup was blocked by your browser. Please allow popups for this site.');
          setLoading(false);
        }
      } else if (data.isConfigured === false) {
        // Shopify API keys missing in environment
        setConfigMissingNotice(data.message || 'Shopify Partner credentials (SHOPIFY_API_KEY) are missing in environment variables.');
        setLoading(false);
      } else {
        setErrorMsg(data.error || 'Failed to initiate Shopify authorization flow.');
        setLoading(false);
      }
    } catch (err: any) {
      setErrorMsg('Could not communicate with StoreAI backend server.');
      setLoading(false);
    }
  };

  const handleConnectDeveloperMode = async () => {
    if (!shopDomainInput.trim()) {
      setErrorMsg('Please enter your store domain first.');
      return;
    }

    setLoading(true);
    setErrorMsg(null);

    try {
      const res = await fetch('/api/shopify/connect-manual', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ shopDomain: shopDomainInput.trim() }),
      });

      const data = await res.json();
      if (data.success) {
        if (onSuccess) onSuccess();
        onClose();
      } else {
        setErrorMsg(data.error || 'Failed to connect in developer mode.');
      }
    } catch (err) {
      setErrorMsg('Network error connecting in developer mode.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xl animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-emerald-500/30 bg-zinc-950 p-6 sm:p-8 shadow-2xl">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 rounded-full p-2 text-zinc-400 hover:bg-white/10 hover:text-white"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex flex-col items-center text-center space-y-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
            <ShoppingBag className="h-8 w-8" />
          </div>

          <div>
            <span className="rounded-full bg-emerald-500/10 px-3 py-1 text-[10px] font-bold text-emerald-400 uppercase tracking-wider border border-emerald-500/20">
              Shopify OAuth Handshake
            </span>
            <h3 className="text-xl font-bold text-white mt-2">Connect Your Shopify Store</h3>
            <p className="text-xs text-zinc-400 mt-1">
              Connect your Shopify account to synchronize products, images, and prices directly.
            </p>
          </div>

          <form onSubmit={handleConnectOAuth} className="w-full space-y-4 text-left pt-2">
            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                Shopify Store Domain (.myshopify.com)
              </label>
              <div className="relative flex items-center">
                <input
                  type="text"
                  value={shopDomainInput}
                  onChange={(e) => setShopDomainInput(e.target.value)}
                  placeholder="mybrand.myshopify.com"
                  className="w-full rounded-xl border border-white/10 bg-zinc-900 px-4 py-3 text-xs text-white placeholder-zinc-500 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>
              <span className="text-[10px] text-zinc-500 mt-1 block">
                Enter your shop handle or full .myshopify.com address.
              </span>
            </div>

            {errorMsg && (
              <div className="flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-400">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            {configMissingNotice && (
              <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 space-y-3 text-left">
                <div className="flex items-center gap-2 text-xs font-semibold text-amber-400">
                  <Key className="h-4 w-4 shrink-0" />
                  <span>Shopify Credentials Notice</span>
                </div>
                <p className="text-[11px] text-amber-300/90 leading-relaxed">
                  Real OAuth flow requires <code>SHOPIFY_API_KEY</code> and <code>SHOPIFY_API_SECRET</code> to be configured in your environment or AI Studio settings.
                </p>
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={handleConnectDeveloperMode}
                    className="w-full flex items-center justify-center gap-2 rounded-xl bg-amber-400 py-2.5 text-xs font-bold text-black hover:bg-amber-300 transition"
                  >
                    <span>Connect Store in Developer / Sandbox Mode</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )}

            <div className="rounded-2xl border border-white/5 bg-zinc-900/60 p-3.5 space-y-2 text-xs">
              <div className="flex items-center gap-2 text-zinc-300">
                <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                <span>Shopify Admin GraphQL API v2024-04</span>
              </div>
              <div className="flex items-center gap-2 text-zinc-300">
                <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                <span>Secure server-side token storage (no client leaks)</span>
              </div>
              <div className="flex items-center gap-2 text-zinc-300">
                <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                <span>Automatic duplicate protection using Shopify IDs</span>
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 rounded-xl border border-white/10 bg-white/5 py-3 text-xs font-semibold text-white hover:bg-white/10"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-emerald-500 py-3 text-xs font-bold text-black hover:bg-emerald-400 disabled:opacity-50 transition shadow-lg shadow-emerald-500/20"
              >
                {loading ? (
                  <>
                    <RefreshCw className="h-4 w-4 animate-spin" />
                    <span>Connecting...</span>
                  </>
                ) : (
                  <>
                    <span>Authorise Shopify</span>
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
