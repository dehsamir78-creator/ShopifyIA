import React, { useState } from 'react';
import {
  Monitor,
  Tablet,
  Smartphone,
  Undo2,
  Redo2,
  Save,
  ShoppingBag,
  Sparkles,
  Palette,
  Package,
  Eye,
  ArrowLeft,
  Share2,
  ExternalLink,
  CreditCard,
  Store,
  RefreshCw,
} from 'lucide-react';
import { ChatMessage, EditorTab, StoreConfig, ViewportMode } from '../../types';
import { AIChatPanel } from './AIChatPanel';
import { ThemeEditor } from './ThemeEditor';
import { ProductManager } from './ProductManager';
import { StorePreview } from './StorePreview';
import { ShopifyConnectModal } from './ShopifyConnectModal';
import { ShopifySettings } from './ShopifySettings';
import { PublishShopifyModal } from './PublishShopifyModal';

interface StoreEditorProps {
  storeConfig: StoreConfig;
  onUpdateStoreConfig: (updated: StoreConfig) => void;
  onSendMessageToAI: (text: string) => void;
  chatMessages: ChatMessage[];
  isAIGenerating: boolean;
  onBackToHome: () => void;
  history: StoreConfig[];
  historyIndex: number;
  onUndo: () => void;
  onRedo: () => void;
  onRetryLastMessage?: () => void;
  onOpenBilling?: () => void;
  userPlan?: string;
}

export const StoreEditor: React.FC<StoreEditorProps> = ({
  storeConfig,
  onUpdateStoreConfig,
  onSendMessageToAI,
  chatMessages,
  isAIGenerating,
  onBackToHome,
  history,
  historyIndex,
  onUndo,
  onRedo,
  onRetryLastMessage,
  onOpenBilling,
  userPlan = 'free',
}) => {
  const [activeTab, setActiveTab] = useState<EditorTab | 'shopify'>('preview');
  const [viewportMode, setViewportMode] = useState<ViewportMode>('desktop');
  const [isShopifyModalOpen, setIsShopifyModalOpen] = useState(false);
  const [isPublishModalOpen, setIsPublishModalOpen] = useState(false);
  const [shopifyActionType, setShopifyActionType] = useState<'connect' | 'publish'>('connect');
  const [savedNotification, setSavedNotification] = useState(false);

  const handleSave = () => {
    try {
      localStorage.setItem('storeai_saved_store', JSON.stringify(storeConfig));
      setSavedNotification(true);
      setTimeout(() => setSavedNotification(false), 3000);
    } catch (e) {
      console.error('Failed to save store to localStorage:', e);
    }
  };

  const openShopify = (action: 'connect' | 'publish') => {
    if (action === 'publish') {
      setIsPublishModalOpen(true);
    } else {
      setShopifyActionType('connect');
      setIsShopifyModalOpen(true);
    }
  };

  const handleProductsImportedFromShopify = (importedProducts: any[]) => {
    onUpdateStoreConfig({
      ...storeConfig,
      products: [...importedProducts, ...(storeConfig.products || [])],
    });
  };

  return (
    <div className="flex flex-col h-screen w-screen bg-[#050505] text-[#e5e7eb] font-sans overflow-hidden">
      
      {/* Top Navigation Bar */}
      <header className="h-14 border-b border-[#262626] flex items-center justify-between px-6 bg-[#0a0a0a] shrink-0 z-40">
        
        {/* Left: Brand / Store Title & Back */}
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2 cursor-pointer" onClick={onBackToHome}>
            <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center text-black font-bold">
              <Sparkles className="w-5 h-5 text-black" />
            </div>
            <span className="text-xl font-bold tracking-tight text-white">StoreAI</span>
          </div>

          <nav className="hidden md:flex items-center gap-6 text-xs font-semibold text-gray-400">
            <button
              onClick={() => setActiveTab('preview')}
              className={`transition-colors ${activeTab === 'preview' ? 'text-emerald-400 font-bold' : 'hover:text-white'}`}
            >
              Editor
            </button>
            <button
              onClick={() => setActiveTab('theme')}
              className={`transition-colors ${activeTab === 'theme' ? 'text-emerald-400 font-bold' : 'hover:text-white'}`}
            >
              Theme & Style
            </button>
            <button
              onClick={() => setActiveTab('products')}
              className={`transition-colors ${activeTab === 'products' ? 'text-emerald-400 font-bold' : 'hover:text-white'}`}
            >
              Catalog ({storeConfig.products?.length || 0})
            </button>
          </nav>
        </div>

        {/* Center/Right Store status badge & Action buttons */}
        <div className="flex items-center gap-4">
          <div className="hidden sm:flex items-center bg-[#171717] rounded-full px-3 py-1 gap-2 border border-[#262626]">
            <div className="w-2 h-2 rounded-full bg-emerald-500" />
            <span className="text-xs text-gray-400 font-mono truncate max-w-[180px]">
              Store: {storeConfig.store.name || 'Neon-Street-Vibe'}
            </span>
          </div>

          <div className="flex items-center gap-1.5 border-r border-[#262626] pr-3">
            <button
              onClick={onUndo}
              disabled={historyIndex <= 0}
              title="Undo change"
              className="p-1.5 rounded-lg text-gray-500 hover:bg-[#171717] hover:text-white disabled:opacity-30 transition-colors"
            >
              <Undo2 className="h-4 w-4" />
            </button>
            <button
              onClick={onRedo}
              disabled={historyIndex >= history.length - 1}
              title="Redo change"
              className="p-1.5 rounded-lg text-gray-500 hover:bg-[#171717] hover:text-white disabled:opacity-30 transition-colors"
            >
              <Redo2 className="h-4 w-4" />
            </button>
          </div>

          <button
            onClick={handleSave}
            className="bg-[#171717] border border-[#262626] text-white px-3.5 py-1.5 rounded-lg text-xs font-medium hover:bg-[#262626] transition-all flex items-center gap-1.5"
          >
            <Save className="h-3.5 w-3.5 text-emerald-400" />
            <span>Save Draft</span>
          </button>

          {onOpenBilling && (
            <button
              onClick={onOpenBilling}
              className="bg-[#171717] border border-[#262626] text-gray-300 hover:text-white px-3 py-1.5 rounded-lg text-xs font-medium hover:bg-[#262626] transition-all flex items-center gap-1.5"
            >
              <CreditCard className="h-3.5 w-3.5 text-emerald-400" />
              <span>Billing</span>
            </button>
          )}

          <button
            onClick={() => openShopify('connect')}
            className="hidden lg:block bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold px-3.5 py-1.5 rounded-md transition-all"
          >
            Connect Shopify
          </button>

          <button
            onClick={() => openShopify('publish')}
            className="bg-white text-black px-4 py-1.5 rounded-lg text-xs font-bold hover:bg-emerald-50 transition-all shadow-md"
          >
            Publish to Shopify
          </button>
        </div>
      </header>

      {/* Save Toast Notification */}
      {savedNotification && (
        <div className="absolute top-16 right-6 z-50 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-black shadow-2xl animate-in slide-in-from-top duration-200">
          ✓ Store draft saved successfully!
        </div>
      )}

      {/* MAIN EDITOR INTERFACE */}
      <main className="flex-1 flex overflow-hidden">
        
        {/* Sidebar / Chat Assistant */}
        <aside className="w-[320px] sm:w-[350px] border-r border-[#262626] flex flex-col bg-[#0a0a0a] shrink-0">
          <AIChatPanel
            messages={chatMessages}
            onSendMessage={onSendMessageToAI}
            isSending={isAIGenerating}
            onRetryLastMessage={onRetryLastMessage}
          />
        </aside>

        {/* Editor Canvas */}
        <div className="flex-1 bg-[#050505] p-4 sm:p-6 flex flex-col gap-4 overflow-y-auto">
          
          {/* Preview Controls Bar */}
          <div className="flex items-center justify-between">
            {/* Viewport Frame Mode Buttons */}
            <div className="flex items-center bg-[#171717] rounded-lg p-1 border border-[#262626]">
              <button
                onClick={() => setViewportMode('desktop')}
                title="Desktop View"
                className={`p-1.5 rounded transition-colors ${
                  viewportMode === 'desktop' ? 'bg-[#262626] text-emerald-400' : 'text-gray-500 hover:text-white'
                }`}
              >
                <Monitor className="h-4 w-4" />
              </button>
              <button
                onClick={() => setViewportMode('tablet')}
                title="Tablet View (768px)"
                className={`p-1.5 rounded transition-colors ${
                  viewportMode === 'tablet' ? 'bg-[#262626] text-emerald-400' : 'text-gray-500 hover:text-white'
                }`}
              >
                <Tablet className="h-4 w-4" />
              </button>
              <button
                onClick={() => setViewportMode('mobile')}
                title="Mobile View (375px)"
                className={`p-1.5 rounded transition-colors ${
                  viewportMode === 'mobile' ? 'bg-[#262626] text-emerald-400' : 'text-gray-500 hover:text-white'
                }`}
              >
                <Smartphone className="h-4 w-4" />
              </button>
            </div>

            {/* Stage Mode Tabs */}
            <div className="flex items-center bg-[#171717] rounded-lg p-1 border border-[#262626] text-xs">
              <button
                onClick={() => setActiveTab('preview')}
                className={`px-3 py-1 rounded transition-colors font-medium ${
                  activeTab === 'preview' ? 'bg-[#262626] text-emerald-400' : 'text-gray-400 hover:text-white'
                }`}
              >
                Live Preview
              </button>
              <button
                onClick={() => setActiveTab('theme')}
                className={`px-3 py-1 rounded transition-colors font-medium ${
                  activeTab === 'theme' ? 'bg-[#262626] text-emerald-400' : 'text-gray-400 hover:text-white'
                }`}
              >
                Theme Customizer
              </button>
              <button
                onClick={() => setActiveTab('products')}
                className={`px-3 py-1 rounded transition-colors font-medium ${
                  activeTab === 'products' ? 'bg-[#262626] text-emerald-400' : 'text-gray-400 hover:text-white'
                }`}
              >
                Product Catalog
              </button>
              <button
                onClick={() => setActiveTab('shopify')}
                className={`px-3 py-1 rounded transition-colors font-medium flex items-center gap-1.5 ${
                  activeTab === 'shopify' ? 'bg-[#262626] text-emerald-400 font-bold' : 'text-gray-400 hover:text-white'
                }`}
              >
                <Store className="h-3.5 w-3.5" />
                <span>Shopify Sync</span>
              </button>
            </div>
          </div>

          {/* Actual Store Preview Canvas Frame */}
          <div className="flex-1 border border-[#262626] rounded-2xl overflow-hidden bg-[#050505] flex flex-col shadow-2xl relative min-h-[500px]">
            {activeTab === 'preview' && (
              <div className="flex flex-col h-full w-full">
                {/* Mock Browser Header Bar */}
                <div className="mock-browser-ui flex items-center px-4 py-2 gap-2 shrink-0">
                  <div className="flex gap-1.5">
                    <div className="w-2.5 h-2.5 rounded-full bg-[#ff5f57]" />
                    <div className="w-2.5 h-2.5 rounded-full bg-[#febc2e]" />
                    <div className="w-2.5 h-2.5 rounded-full bg-[#28c840]" />
                  </div>
                  <div className="mx-auto bg-[#0a0a0a] border border-[#262626] rounded-md px-10 sm:px-16 py-0.5 text-[10px] text-gray-400 font-mono">
                    https://{storeConfig.store.name.toLowerCase().replace(/\s+/g, '-') || 'neon-street-vibe'}.storeai.io
                  </div>
                </div>

                {/* Preview Frame Container with Viewport Sizing */}
                <div className="flex-1 bg-[#050505] overflow-y-auto no-scrollbar flex justify-center items-start p-2">
                  <div
                    className={`transition-all duration-300 w-full h-full ${
                      viewportMode === 'mobile'
                        ? 'max-w-[375px] my-auto rounded-2xl border-2 border-[#262626] shadow-2xl overflow-hidden'
                        : viewportMode === 'tablet'
                        ? 'max-w-[768px] my-auto rounded-2xl border border-[#262626] shadow-2xl overflow-hidden'
                        : 'w-full h-full'
                    }`}
                  >
                    <StorePreview storeConfig={storeConfig} />
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'theme' && (
              <div className="h-full w-full bg-[#0a0a0a] overflow-y-auto p-4">
                <ThemeEditor
                  storeConfig={storeConfig}
                  onUpdateConfig={onUpdateStoreConfig}
                />
              </div>
            )}

            {activeTab === 'products' && (
              <div className="h-full w-full bg-[#0a0a0a] overflow-y-auto p-4">
                <ProductManager
                  storeConfig={storeConfig}
                  onUpdateConfig={onUpdateStoreConfig}
                  onOpenPublishModal={() => setIsPublishModalOpen(true)}
                  onOpenConnectModal={() => setIsShopifyModalOpen(true)}
                />
              </div>
            )}

            {activeTab === 'shopify' && (
              <div className="h-full w-full bg-[#0a0a0a] overflow-y-auto p-6">
                <ShopifySettings
                  products={storeConfig.products || []}
                  storeName={storeConfig.store.name}
                  userPlan={userPlan}
                  onProductsImported={handleProductsImportedFromShopify}
                  onOpenPublishModal={() => setIsPublishModalOpen(true)}
                  onOpenConnectModal={() => setIsShopifyModalOpen(true)}
                  onOpenBilling={onOpenBilling}
                />
              </div>
            )}
          </div>

        </div>

      </main>

      {/* Bottom Status Bar */}
      <footer className="h-8 bg-[#0a0a0a] border-t border-[#262626] flex items-center justify-between px-4 shrink-0">
        <div className="flex items-center gap-4 text-[10px] text-gray-500 uppercase font-medium tracking-wider">
          <div className="flex items-center gap-1.5">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span>AI Engine: Gemini 3.6</span>
          </div>
          <span className="opacity-30">|</span>
          <span>Autosave: Active</span>
        </div>
        <div className="text-[10px] text-emerald-500/50 uppercase tracking-widest font-mono">
          Powered by StoreAI Framework v1.0
        </div>
      </footer>

      {/* SHOPIFY CONNECT & PUBLISH MODAL */}
      <ShopifyConnectModal
        isOpen={isShopifyModalOpen}
        onClose={() => setIsShopifyModalOpen(false)}
        actionType={shopifyActionType}
        storeName={storeConfig.store.name}
      />

      {/* REAL SHOPIFY PUBLISH MODAL */}
      <PublishShopifyModal
        isOpen={isPublishModalOpen}
        onClose={() => setIsPublishModalOpen(false)}
        products={storeConfig.products || []}
        storeName={storeConfig.store.name}
        userPlan={userPlan}
        onProductsUpdated={(updatedProducts) => {
          onUpdateStoreConfig({
            ...storeConfig,
            products: updatedProducts,
          });
        }}
        onOpenBilling={onOpenBilling}
        onOpenConnectModal={() => setIsShopifyModalOpen(true)}
      />

    </div>
  );
};
