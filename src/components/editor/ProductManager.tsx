import React, { useState, useEffect } from 'react';
import {
  Package,
  Plus,
  Trash2,
  Edit2,
  X,
  Search,
  Filter,
  ArrowUpDown,
  Sparkles,
  Copy,
  Upload,
  FileSpreadsheet,
  Loader2,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Tag,
  Layers,
  Box,
  SlidersHorizontal,
} from 'lucide-react';
import { Product, StoreConfig } from '../../types';

interface ProductManagerProps {
  storeConfig: StoreConfig;
  onUpdateConfig: (updated: StoreConfig) => void;
  onOpenPublishModal?: () => void;
  onOpenConnectModal?: () => void;
}

export const ProductManager: React.FC<ProductManagerProps> = ({
  storeConfig,
  onUpdateConfig,
  onOpenPublishModal,
  onOpenConnectModal,
}) => {
  const products = storeConfig.products || [];

  // Filter & Search State
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priceFilter, setPriceFilter] = useState('all');
  const [colorFilter, setColorFilter] = useState('all');
  const [sortBy, setSortBy] = useState<'newest' | 'price-asc' | 'price-desc' | 'name'>('newest');

  // Modals state
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  
  const [isAiGenModalOpen, setIsAiGenModalOpen] = useState(false);
  const [aiCount, setAiCount] = useState<number>(6);
  const [aiCategory, setAiCategory] = useState<string>('Clothing');
  const [aiInstructions, setAiInstructions] = useState<string>(
    "I want premium women's streetwear products, oversized, neutral colors, modern and minimalist."
  );
  const [isGeneratingProducts, setIsGeneratingProducts] = useState(false);
  const [aiProgressStepIndex, setAiProgressStepIndex] = useState(0);
  const [aiGenError, setAiGenError] = useState<string | null>(null);

  const [isImportModalOpen, setIsImportModalOpen] = useState(false);

  // Image Generation States inside Product Editor
  const [imageType, setImageType] = useState<string>('Studio product');
  const [imageBackground, setImageBackground] = useState<string>('White studio');
  const [customBackground, setCustomBackground] = useState<string>('');
  const [imageUserInstructions, setImageUserInstructions] = useState<string>('');
  const [isGeneratingImage, setIsGeneratingImage] = useState<boolean>(false);
  const [imageGenStepIndex, setImageGenStepIndex] = useState<number>(0);
  const [imageGenError, setImageGenError] = useState<string | null>(null);

  const imageLoadingSteps = [
    "Preparing your product...",
    "Creating the image...",
    "Rendering details...",
    "Almost ready...",
  ];

  useEffect(() => {
    if (!isGeneratingImage) {
      setImageGenStepIndex(0);
      return;
    }
    const interval = setInterval(() => {
      setImageGenStepIndex((prev) => (prev + 1) % imageLoadingSteps.length);
    }, 1200);
    return () => clearInterval(interval);
  }, [isGeneratingImage]);

  const handleGenerateProductImage = async () => {
    setIsGeneratingImage(true);
    setImageGenError(null);

    try {
      const res = await fetch('/api/generate-product-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          product: formData,
          imageType,
          background: imageBackground,
          customBackground,
          userInstructions: imageUserInstructions,
        }),
      });

      const data = await res.json();

      if (data.success && data.image) {
        const newImg = data.image;
        const currentImgs: any[] = Array.isArray(formData.productImages) && formData.productImages.length > 0
          ? formData.productImages
          : [
              {
                id: `img-1`,
                url: formData.image || 'https://images.unsplash.com/photo-1551028719-00167b16eac5?q=80&w=800',
                prompt: formData.imagePrompt || `Studio product photo of ${formData.name}`,
                type: 'studio',
                createdAt: new Date().toISOString(),
                isMain: true,
              }
            ];

        const updatedImgs = [newImg, ...currentImgs];
        
        setFormData((prev) => ({
          ...prev,
          productImages: updatedImgs,
          image: prev.image || newImg.url,
          images: updatedImgs.map((i: any) => i.url),
        }));
      } else {
        setImageGenError(data.error || 'Failed to generate product image.');
      }
    } catch (err: any) {
      setImageGenError(err.message || 'Image generation failed. Please try again.');
    } finally {
      setIsGeneratingImage(false);
    }
  };

  const handleSetMainImage = (imgId: string) => {
    if (!formData.productImages) return;
    const updated = formData.productImages.map((img) => ({
      ...img,
      isMain: img.id === imgId,
    }));
    const mainObj = updated.find((img) => img.id === imgId);
    setFormData((prev) => ({
      ...prev,
      productImages: updated,
      image: mainObj ? mainObj.url : prev.image,
    }));
  };

  const handleDeleteImage = (imgId: string) => {
    if (!formData.productImages) return;
    const remaining = formData.productImages.filter((img) => img.id !== imgId);
    let newMainUrl = formData.image;
    if (remaining.length > 0) {
      if (!remaining.some((i) => i.isMain)) {
        remaining[0].isMain = true;
        newMainUrl = remaining[0].url;
      } else {
        newMainUrl = remaining.find((i) => i.isMain)?.url || remaining[0].url;
      }
    }
    setFormData((prev) => ({
      ...prev,
      productImages: remaining,
      image: newMainUrl,
      images: remaining.map((i) => i.url),
    }));
  };

  // Form State for Edit Modal
  const [formData, setFormData] = useState<Partial<Product>>({
    name: '',
    description: '',
    price: 89.99,
    compareAtPrice: 120.00,
    category: 'Clothing',
    image: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?q=80&w=800&auto=format&fit=crop',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    colors: ['Black', 'Beige', 'Charcoal'],
    materials: ['Organic Cotton'],
    tags: ['Streetwear', 'New Drop'],
    sku: 'SWR-001',
    inventory: 50,
    gender: 'Women',
    status: 'active',
  });

  // Loading step rotation for AI Generation
  const loadingSteps = [
    "Understanding your product requirements...",
    "Creating product concepts...",
    "Writing product descriptions...",
    "Preparing variants...",
    "Almost ready...",
  ];

  useEffect(() => {
    if (!isGeneratingProducts) {
      setAiProgressStepIndex(0);
      return;
    }
    const interval = setInterval(() => {
      setAiProgressStepIndex((prev) => (prev + 1) % loadingSteps.length);
    }, 1400);
    return () => clearInterval(interval);
  }, [isGeneratingProducts]);

  // Derived filter options
  const uniqueCategories = Array.from(new Set(products.map((p) => p.category || 'General'))).filter(Boolean);
  const uniqueColors = Array.from(new Set(products.flatMap((p) => p.colors || []))).filter(Boolean);

  // Filtered and Sorted Products
  const filteredProducts = products.filter((p) => {
    const matchesSearch =
      !searchQuery ||
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p.sku && p.sku.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (p.tags && p.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase())));

    const matchesCategory = categoryFilter === 'all' || p.category === categoryFilter;
    const matchesStatus = statusFilter === 'all' || (p.status || 'active') === statusFilter;

    let matchesPrice = true;
    if (priceFilter === 'under50') matchesPrice = p.price < 50;
    if (priceFilter === '50-100') matchesPrice = p.price >= 50 && p.price <= 100;
    if (priceFilter === 'over100') matchesPrice = p.price > 100;

    const matchesColor = colorFilter === 'all' || (p.colors && p.colors.includes(colorFilter));

    return matchesSearch && matchesCategory && matchesStatus && matchesPrice && matchesColor;
  }).sort((a, b) => {
    if (sortBy === 'price-asc') return a.price - b.price;
    if (sortBy === 'price-desc') return b.price - a.price;
    if (sortBy === 'name') return a.name.localeCompare(b.name);
    return 0; // default newest
  });

  // Modal Handlers
  const openAddModal = () => {
    setEditingProduct(null);
    setFormData({
      id: `prod-${Date.now()}`,
      name: '',
      description: '',
      price: 89.99,
      compareAtPrice: 120.00,
      category: 'Clothing',
      image: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?q=80&w=800&auto=format&fit=crop',
      sizes: ['S', 'M', 'L', 'XL'],
      colors: ['Black', 'Beige'],
      materials: ['Cotton'],
      tags: ['New'],
      sku: `SKU-${Date.now().toString().slice(-4)}`,
      inventory: 30,
      gender: 'Unisex',
      status: 'active',
      badge: 'New',
    });
    setIsEditModalOpen(true);
  };

  const openEditModal = (p: Product) => {
    setEditingProduct(p);
    setFormData({
      ...p,
      sizes: p.sizes || ['S', 'M', 'L', 'XL'],
      colors: p.colors || ['Black'],
      materials: p.materials || ['Cotton'],
      tags: p.tags || ['Catalog'],
      status: p.status || 'active',
      gender: p.gender || 'Unisex',
    });
    setIsEditModalOpen(true);
  };

  const handleDuplicateProduct = (p: Product) => {
    const duplicated: Product = {
      ...p,
      id: `prod-${Date.now()}`,
      name: `${p.name} (Copy)`,
      sku: `${p.sku || 'SKU'}-COPY`,
    };
    onUpdateConfig({
      ...storeConfig,
      products: [duplicated, ...products],
    });
  };

  const handleDeleteProduct = (id: string) => {
    const updated = products.filter((p) => p.id !== id);
    onUpdateConfig({
      ...storeConfig,
      products: updated,
    });
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || formData.price === undefined) return;

    const sizesArr = typeof formData.sizes === 'string'
      ? (formData.sizes as string).split(',').map((s) => s.trim()).filter(Boolean)
      : formData.sizes || ['S', 'M', 'L'];

    const colorsArr = typeof formData.colors === 'string'
      ? (formData.colors as string).split(',').map((c) => c.trim()).filter(Boolean)
      : formData.colors || ['Black'];

    const materialsArr = typeof formData.materials === 'string'
      ? (formData.materials as string).split(',').map((m) => m.trim()).filter(Boolean)
      : formData.materials || [];

    const tagsArr = typeof formData.tags === 'string'
      ? (formData.tags as string).split(',').map((t) => t.trim()).filter(Boolean)
      : formData.tags || [];

    const variantList = sizesArr.flatMap((s) => colorsArr.map((c) => `${s} / ${c}`));

    let updatedList: Product[];
    if (editingProduct) {
      updatedList = products.map((p) =>
        p.id === editingProduct.id
          ? ({
              ...p,
              ...formData,
              sizes: sizesArr,
              colors: colorsArr,
              materials: materialsArr,
              tags: tagsArr,
              variants: variantList,
              price: Number(formData.price) || 0,
              compareAtPrice: formData.compareAtPrice ? Number(formData.compareAtPrice) : undefined,
              inventory: Number(formData.inventory) || 0,
              shopify_sync_status: p.shopify_product_id ? ('CHANGES_PENDING' as const) : p.shopify_sync_status,
            } as Product)
          : p
      );
    } else {
      const newProd: Product = {
        id: formData.id || `prod-${Date.now()}`,
        name: formData.name || 'Untitled Product',
        description: formData.description || '',
        price: Number(formData.price) || 0,
        compareAtPrice: formData.compareAtPrice ? Number(formData.compareAtPrice) : undefined,
        category: formData.category || 'General',
        image: formData.image || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=800&auto=format&fit=crop',
        badge: formData.badge,
        variants: variantList,
        sizes: sizesArr,
        colors: colorsArr,
        materials: materialsArr,
        tags: tagsArr,
        sku: formData.sku || `SKU-${Date.now().toString().slice(-4)}`,
        inventory: Number(formData.inventory) || 25,
        gender: formData.gender || 'Unisex',
        status: (formData.status as any) || 'active',
        isFeatured: true,
        inStock: true,
      };
      updatedList = [newProd, ...products];
    }

    onUpdateConfig({
      ...storeConfig,
      products: updatedList,
    });

    setIsEditModalOpen(false);
  };

  // AI Generation trigger
  const handleGenerateAiProducts = async () => {
    setIsGeneratingProducts(true);
    setAiGenError(null);

    try {
      const response = await fetch('/api/generate-products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          count: aiCount,
          category: aiCategory,
          instructions: aiInstructions,
          storeName: storeConfig.store?.name || 'StoreAI Brand',
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Failed to generate products via AI.');
      }

      if (Array.isArray(data.products) && data.products.length > 0) {
        const updatedProducts = [...data.products, ...products];
        onUpdateConfig({
          ...storeConfig,
          products: updatedProducts,
        });
        setIsAiGenModalOpen(false);
      } else {
        throw new Error('AI returned no products.');
      }
    } catch (err: any) {
      console.error('Error generating AI products:', err);
      setAiGenError(err.message || 'Product generation failed. Existing catalog remains safe.');
    } finally {
      setIsGeneratingProducts(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#09090b] text-white p-6 overflow-y-auto no-scrollbar">
      {/* HEADER BAR */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-white/10">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <Package className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
                <span>Product Catalog</span>
                <span className="text-xs bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-full font-mono border border-emerald-500/30">
                  {products.length} Items
                </span>
              </h2>
            </div>
          </div>
          <p className="text-xs text-zinc-400 mt-1">
            Manage your store catalog or click AI generator to synthesize custom products.
          </p>
        </div>

        {/* PRIMARY ACTIONS */}
        <div className="flex items-center gap-2.5 flex-wrap">
          {onOpenPublishModal && (
            <button
              onClick={onOpenPublishModal}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-500 text-xs font-bold text-black hover:bg-emerald-400 transition-all shadow-md shadow-emerald-500/20"
            >
              <RefreshCw className="h-4 w-4" />
              <span>Publish to Shopify</span>
            </button>
          )}

          <button
            onClick={() => setIsImportModalOpen(true)}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-white/10 bg-zinc-900 text-xs font-semibold text-zinc-300 hover:text-white hover:bg-zinc-800 transition-colors"
          >
            <Upload className="h-4 w-4 text-zinc-400" />
            <span>Import Catalog</span>
          </button>

          <button
            onClick={() => {
              setAiGenError(null);
              setIsAiGenModalOpen(true);
            }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-xs font-bold text-emerald-400 hover:bg-emerald-500/20 transition-all"
          >
            <Sparkles className="h-4 w-4" />
            <span>Generate with AI</span>
          </button>

          <button
            onClick={openAddModal}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 text-xs font-semibold text-white transition-colors"
          >
            <Plus className="h-4 w-4" />
            <span>Add product</span>
          </button>
        </div>
      </div>

      {/* SEARCH & FILTERS TOOLBAR */}
      <div className="mt-6 p-4 rounded-2xl border border-white/10 bg-zinc-900/50 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          
          {/* Search Input */}
          <div className="relative lg:col-span-2">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-zinc-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search products, SKU, tags..."
              className="w-full bg-zinc-950 border border-white/10 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-2.5 text-zinc-500 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Category Filter */}
          <div>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full bg-zinc-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-zinc-300 focus:outline-none focus:border-emerald-500"
            >
              <option value="all">All Categories</option>
              {uniqueCategories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full bg-zinc-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-zinc-300 focus:outline-none focus:border-emerald-500"
            >
              <option value="all">All Statuses</option>
              <option value="active">Active</option>
              <option value="draft">Draft</option>
              <option value="archived">Archived</option>
            </select>
          </div>

          {/* Sort By */}
          <div>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="w-full bg-zinc-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-zinc-300 focus:outline-none focus:border-emerald-500"
            >
              <option value="newest">Newest First</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="name">Name A-Z</option>
            </select>
          </div>

        </div>

        {/* Secondary Filter Row (Price & Color) */}
        <div className="flex items-center gap-3 pt-2 border-t border-white/5 text-xs text-zinc-400 overflow-x-auto no-scrollbar">
          <span className="flex items-center gap-1 font-semibold uppercase text-[10px] text-zinc-500 tracking-wider">
            <SlidersHorizontal className="h-3 w-3" /> Filters:
          </span>

          <select
            value={priceFilter}
            onChange={(e) => setPriceFilter(e.target.value)}
            className="bg-zinc-950 border border-white/10 rounded-lg px-2.5 py-1 text-[11px] text-zinc-300 focus:outline-none"
          >
            <option value="all">Price: All</option>
            <option value="under50">Under €50</option>
            <option value="50-100">€50 - €100</option>
            <option value="over100">Over €100</option>
          </select>

          {uniqueColors.length > 0 && (
            <select
              value={colorFilter}
              onChange={(e) => setColorFilter(e.target.value)}
              className="bg-zinc-950 border border-white/10 rounded-lg px-2.5 py-1 text-[11px] text-zinc-300 focus:outline-none"
            >
              <option value="all">Color: All</option>
              {uniqueColors.map((clr) => (
                <option key={clr} value={clr}>
                  {clr}
                </option>
              ))}
            </select>
          )}

          {(categoryFilter !== 'all' || statusFilter !== 'all' || priceFilter !== 'all' || colorFilter !== 'all' || searchQuery) && (
            <button
              onClick={() => {
                setCategoryFilter('all');
                setStatusFilter('all');
                setPriceFilter('all');
                setColorFilter('all');
                setSearchQuery('');
              }}
              className="text-[11px] text-emerald-400 hover:underline font-medium"
            >
              Clear filters
            </button>
          )}
        </div>
      </div>

      {/* PRODUCT LIST GRID / CARDS */}
      <div className="mt-6 space-y-3">
        {filteredProducts.map((p) => {
          const status = p.status || 'active';
          const sizeCount = p.sizes?.length || 0;
          const colorCount = p.colors?.length || 0;
          const totalVariants = p.variants?.length || (sizeCount > 0 && colorCount > 0 ? sizeCount * colorCount : 1);

          return (
            <div
              key={p.id}
              className="group flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 rounded-2xl border border-white/10 bg-zinc-900/60 hover:border-white/20 transition-all shadow-sm"
            >
              {/* Product Thumbnail & Basic Info */}
              <div className="flex items-center gap-4 flex-1">
                <img
                  src={p.image}
                  alt={p.name}
                  className="h-16 w-16 rounded-xl object-cover border border-white/10 shrink-0 bg-zinc-950"
                />
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h4 className="text-sm font-bold text-white group-hover:text-emerald-400 transition-colors">
                      {p.name}
                    </h4>

                    {/* Status Badge */}
                    <span
                      className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded border ${
                        status === 'active'
                          ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                          : status === 'draft'
                          ? 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                          : 'bg-zinc-800 text-zinc-400 border-zinc-700'
                      }`}
                    >
                      {status}
                    </span>

                    {/* Shopify Sync Badge */}
                    {p.shopify_product_id ? (
                      p.shopify_sync_status === 'CHANGES_PENDING' ? (
                        <span className="text-[10px] font-bold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20 flex items-center gap-1">
                          <AlertCircle className="h-3 w-3" /> Changes not synchronized
                        </span>
                      ) : (
                        <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20 flex items-center gap-1">
                          <CheckCircle2 className="h-3 w-3" /> Published to Shopify
                        </span>
                      )
                    ) : null}

                    {p.badge && (
                      <span className="text-[10px] font-semibold bg-white/10 text-zinc-300 px-2 py-0.5 rounded border border-white/10">
                        {p.badge}
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-zinc-400 line-clamp-1">{p.description}</p>

                  <div className="flex items-center gap-3 text-[11px] text-zinc-500 font-mono flex-wrap pt-0.5">
                    <span className="text-white font-bold">€{p.price.toFixed(2)}</span>
                    {p.compareAtPrice && (
                      <span className="line-through text-zinc-600">€{p.compareAtPrice.toFixed(2)}</span>
                    )}
                    <span>•</span>
                    <span className="text-zinc-400">{p.category}</span>
                    <span>•</span>
                    <span>SKU: {p.sku || 'N/A'}</span>
                    <span>•</span>
                    <span>Stock: {p.inventory ?? 30}</span>
                  </div>
                </div>
              </div>

              {/* Variants Summary & Action Buttons */}
              <div className="flex items-center justify-between md:justify-end gap-4 border-t md:border-t-0 border-white/10 pt-3 md:pt-0">
                <div className="text-right text-[11px] text-zinc-400 hidden lg:block">
                  <span className="font-semibold block text-zinc-300">{totalVariants} Variants</span>
                  <span className="text-[10px] text-zinc-500">
                    {sizeCount > 0 ? `${sizeCount} sizes` : ''} {colorCount > 0 ? `, ${colorCount} colors` : ''}
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => openEditModal(p)}
                    title="Edit Product"
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/10 bg-zinc-800 text-xs text-zinc-200 hover:bg-white/10 hover:text-white transition-colors"
                  >
                    <Edit2 className="h-3.5 w-3.5" />
                    <span>Edit</span>
                  </button>

                  <button
                    onClick={() => handleDuplicateProduct(p)}
                    title="Duplicate Product"
                    className="p-2 rounded-lg border border-white/10 bg-zinc-800 text-zinc-300 hover:bg-white/10 hover:text-white transition-colors"
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </button>

                  <button
                    onClick={() => handleDeleteProduct(p.id)}
                    title="Delete Product"
                    className="p-2 rounded-lg border border-red-500/30 bg-red-950/30 text-red-400 hover:bg-red-900/50 transition-colors"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}

        {filteredProducts.length === 0 && (
          <div className="text-center py-16 border border-dashed border-white/10 rounded-2xl bg-zinc-950/50 space-y-3">
            <Box className="h-10 w-10 text-zinc-600 mx-auto" />
            <h3 className="text-sm font-bold text-zinc-300">No products found</h3>
            <p className="text-xs text-zinc-500 max-w-sm mx-auto">
              Try adjusting your search terms or filters, or use the AI Product Generator to create new products.
            </p>
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                onClick={() => setIsAiGenModalOpen(true)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500 text-xs font-bold text-black hover:bg-emerald-400"
              >
                <Sparkles className="h-4 w-4" />
                <span>Generate with AI</span>
              </button>
              <button
                onClick={openAddModal}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-white/15 text-xs font-semibold text-white hover:bg-white/5"
              >
                <Plus className="h-4 w-4" />
                <span>Add Product Manually</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* AI PRODUCT GENERATOR MODAL */}
      {isAiGenModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
          <div className="relative w-full max-w-xl rounded-3xl border border-emerald-500/30 bg-zinc-950 p-6 shadow-2xl space-y-5 text-white">
            
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <div className="flex items-center gap-2.5">
                <div className="h-8 w-8 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center">
                  <Sparkles className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">AI Product Generator</h3>
                  <p className="text-xs text-zinc-400">Synthesize original structured product concepts with Gemini</p>
                </div>
              </div>
              <button
                disabled={isGeneratingProducts}
                onClick={() => setIsAiGenModalOpen(false)}
                className="text-zinc-400 hover:text-white disabled:opacity-40"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {aiGenError && (
              <div className="p-3.5 rounded-2xl bg-red-950/40 border border-red-500/40 text-red-200 text-xs flex items-start justify-between gap-3">
                <div className="flex items-start gap-2">
                  <AlertCircle className="h-4 w-4 text-red-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-red-300">Generation Error</p>
                    <p className="mt-0.5 text-red-200 opacity-90">{aiGenError}</p>
                  </div>
                </div>
                <button
                  onClick={handleGenerateAiProducts}
                  className="px-2.5 py-1 rounded-lg bg-red-500/20 hover:bg-red-500/30 text-red-300 text-[11px] font-bold border border-red-500/40 flex items-center gap-1 shrink-0"
                >
                  <RefreshCw className="h-3 w-3" />
                  <span>Try again</span>
                </button>
              </div>
            )}

            {isGeneratingProducts ? (
              <div className="py-12 flex flex-col items-center justify-center text-center space-y-4">
                <Loader2 className="h-10 w-10 text-emerald-400 animate-spin" />
                <div>
                  <p className="text-sm font-bold text-emerald-400 animate-pulse">
                    {loadingSteps[aiProgressStepIndex]}
                  </p>
                  <p className="text-xs text-zinc-500 mt-1">
                    Generating {aiCount} structured products for category "{aiCategory}"
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-4 text-xs">
                
                {/* Number of Products */}
                <div>
                  <label className="block text-zinc-300 font-bold uppercase tracking-wider text-[11px] mb-2">
                    Number of products
                  </label>
                  <div className="grid grid-cols-4 gap-2">
                    {[3, 6, 12, 24].map((num) => (
                      <button
                        key={num}
                        type="button"
                        onClick={() => setAiCount(num)}
                        className={`py-2 rounded-xl text-xs font-bold border transition-all ${
                          aiCount === num
                            ? 'bg-emerald-500 text-black border-emerald-400 shadow-md'
                            : 'bg-zinc-900 text-zinc-300 border-white/10 hover:border-white/20'
                        }`}
                      >
                        {num} Products
                      </button>
                    ))}
                  </div>
                </div>

                {/* Product Category */}
                <div>
                  <label className="block text-zinc-300 font-bold uppercase tracking-wider text-[11px] mb-2">
                    Product Category
                  </label>
                  <select
                    value={aiCategory}
                    onChange={(e) => setAiCategory(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-zinc-900 px-3 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                  >
                    <option value="Clothing">Clothing</option>
                    <option value="Shoes">Shoes</option>
                    <option value="Beauty">Beauty</option>
                    <option value="Jewelry">Jewelry</option>
                    <option value="Accessories">Accessories</option>
                    <option value="Electronics">Electronics</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                {/* Additional Instructions */}
                <div>
                  <label className="block text-zinc-300 font-bold uppercase tracking-wider text-[11px] mb-2">
                    Additional instructions
                  </label>
                  <textarea
                    rows={3}
                    value={aiInstructions}
                    onChange={(e) => setAiInstructions(e.target.value)}
                    placeholder="Describe the products you want..."
                    className="w-full rounded-xl border border-white/10 bg-zinc-900 px-3 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500 placeholder-zinc-500 resize-none"
                  />
                  <p className="text-[10px] text-zinc-500 mt-1">
                    Example: "I want premium women's streetwear products, oversized, neutral colors, modern and minimalist."
                  </p>
                </div>

                <div className="pt-3 flex justify-end gap-3 border-t border-white/10">
                  <button
                    type="button"
                    onClick={() => setIsAiGenModalOpen(false)}
                    className="px-4 py-2.5 rounded-xl border border-white/10 bg-zinc-900 text-zinc-300 hover:text-white"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleGenerateAiProducts}
                    className="px-6 py-2.5 rounded-xl bg-emerald-500 font-bold text-black hover:bg-emerald-400 transition-all flex items-center gap-2"
                  >
                    <Sparkles className="h-4 w-4" />
                    <span>Generate products →</span>
                  </button>
                </div>

              </div>
            )}

          </div>
        </div>
      )}

      {/* EDIT / ADD PRODUCT MODAL */}
      {isEditModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="relative w-full max-w-2xl rounded-3xl border border-white/10 bg-zinc-950 p-6 shadow-2xl space-y-4 text-white max-h-[90vh] overflow-y-auto no-scrollbar">
            
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <h3 className="text-base font-bold">
                {editingProduct ? 'Edit Product' : 'Add New Product'}
              </h3>
              <button onClick={() => setIsEditModalOpen(false)} className="text-zinc-400 hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-4 text-xs">
              
              {/* Product Name & SKU */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-zinc-300 font-semibold mb-1">Product Name</label>
                  <input
                    type="text"
                    required
                    value={formData.name || ''}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full rounded-xl border border-white/10 bg-zinc-900 px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-zinc-300 font-semibold mb-1">SKU</label>
                  <input
                    type="text"
                    value={formData.sku || ''}
                    onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                    className="w-full rounded-xl border border-white/10 bg-zinc-900 px-3 py-2 text-white font-mono"
                  />
                </div>
              </div>

              {/* Price, Compare-At Price, Inventory */}
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-zinc-300 font-semibold mb-1">Price (€)</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={formData.price || 0}
                    onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })}
                    className="w-full rounded-xl border border-white/10 bg-zinc-900 px-3 py-2 text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block text-zinc-300 font-semibold mb-1">Compare-at Price (€)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.compareAtPrice || ''}
                    onChange={(e) => setFormData({ ...formData, compareAtPrice: e.target.value ? Number(e.target.value) : undefined })}
                    className="w-full rounded-xl border border-white/10 bg-zinc-900 px-3 py-2 text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block text-zinc-300 font-semibold mb-1">Inventory</label>
                  <input
                    type="number"
                    value={formData.inventory || 0}
                    onChange={(e) => setFormData({ ...formData, inventory: Number(e.target.value) })}
                    className="w-full rounded-xl border border-white/10 bg-zinc-900 px-3 py-2 text-white font-mono"
                  />
                </div>
              </div>

              {/* Category, Status, Gender */}
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-zinc-300 font-semibold mb-1">Category</label>
                  <input
                    type="text"
                    value={formData.category || ''}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full rounded-xl border border-white/10 bg-zinc-900 px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-zinc-300 font-semibold mb-1">Status</label>
                  <select
                    value={formData.status || 'active'}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                    className="w-full rounded-xl border border-white/10 bg-zinc-900 px-3 py-2 text-white"
                  >
                    <option value="active">Active</option>
                    <option value="draft">Draft</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>
                <div>
                  <label className="block text-zinc-300 font-semibold mb-1">Gender</label>
                  <select
                    value={formData.gender || 'Unisex'}
                    onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                    className="w-full rounded-xl border border-white/10 bg-zinc-900 px-3 py-2 text-white"
                  >
                    <option value="Unisex">Unisex</option>
                    <option value="Women">Women</option>
                    <option value="Men">Men</option>
                    <option value="Kids">Kids</option>
                  </select>
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-zinc-300 font-semibold mb-1">Description</label>
                <textarea
                  rows={3}
                  value={formData.description || ''}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full rounded-xl border border-white/10 bg-zinc-900 px-3 py-2 text-white"
                />
              </div>

              {/* Sizes & Colors (Comma Separated) */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-zinc-300 font-semibold mb-1">Sizes (comma separated)</label>
                  <input
                    type="text"
                    value={Array.isArray(formData.sizes) ? formData.sizes.join(', ') : formData.sizes || ''}
                    onChange={(e) => setFormData({ ...formData, sizes: e.target.value as any })}
                    placeholder="XS, S, M, L, XL"
                    className="w-full rounded-xl border border-white/10 bg-zinc-900 px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-zinc-300 font-semibold mb-1">Colors (comma separated)</label>
                  <input
                    type="text"
                    value={Array.isArray(formData.colors) ? formData.colors.join(', ') : formData.colors || ''}
                    onChange={(e) => setFormData({ ...formData, colors: e.target.value as any })}
                    placeholder="Black, Beige, Charcoal"
                    className="w-full rounded-xl border border-white/10 bg-zinc-900 px-3 py-2 text-white"
                  />
                </div>
              </div>

              {/* Materials & Tags */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-zinc-300 font-semibold mb-1">Materials (comma separated)</label>
                  <input
                    type="text"
                    value={Array.isArray(formData.materials) ? formData.materials.join(', ') : formData.materials || ''}
                    onChange={(e) => setFormData({ ...formData, materials: e.target.value as any })}
                    placeholder="Organic Cotton, French Terry"
                    className="w-full rounded-xl border border-white/10 bg-zinc-900 px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-zinc-300 font-semibold mb-1">Tags (comma separated)</label>
                  <input
                    type="text"
                    value={Array.isArray(formData.tags) ? formData.tags.join(', ') : formData.tags || ''}
                    onChange={(e) => setFormData({ ...formData, tags: e.target.value as any })}
                    placeholder="Streetwear, Bestseller, Essential"
                    className="w-full rounded-xl border border-white/10 bg-zinc-900 px-3 py-2 text-white"
                  />
                </div>
              </div>

              {/* AI PRODUCT IMAGES GENERATION & GALLERY SECTION */}
              <div className="p-4 rounded-2xl border border-emerald-500/30 bg-emerald-950/15 space-y-4 my-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="p-1.5 rounded-lg bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                      <Sparkles className="h-4 w-4" />
                    </div>
                    <div>
                      <h4 className="font-bold text-white text-xs uppercase tracking-wider">AI Product Images</h4>
                      <p className="text-[10px] text-zinc-400">Generate studio and lifestyle images for this product</p>
                    </div>
                  </div>
                </div>

                {/* Product Image Gallery Grid */}
                {Array.isArray(formData.productImages) && formData.productImages.length > 0 && (
                  <div className="space-y-2">
                    <label className="block text-[10px] font-bold uppercase text-zinc-400 tracking-wider">
                      Product Gallery ({formData.productImages.length} images)
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                      {formData.productImages.map((img) => {
                        const isMain = img.isMain || img.url === formData.image;
                        return (
                          <div
                            key={img.id}
                            className={`relative group rounded-xl overflow-hidden border bg-zinc-950 transition-all ${
                              isMain ? 'border-emerald-500 ring-1 ring-emerald-500' : 'border-white/10 hover:border-white/30'
                            }`}
                          >
                            <img src={img.url} alt="Product view" className="h-24 w-full object-cover" />
                            <div className="p-1.5 bg-zinc-900/90 text-[10px] flex items-center justify-between">
                              <span className="capitalize font-semibold text-zinc-300 truncate">{img.type || 'Studio'}</span>
                              {isMain ? (
                                <span className="px-1.5 py-0.5 bg-emerald-500 text-black text-[9px] font-bold rounded">Main</span>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => handleSetMainImage(img.id)}
                                  className="text-zinc-400 hover:text-emerald-400 text-[9px] underline"
                                >
                                  Set as main
                                </button>
                              )}
                            </div>
                            <button
                              type="button"
                              onClick={() => handleDeleteImage(img.id)}
                              className="absolute top-1 right-1 p-1 rounded-md bg-black/70 text-red-400 hover:bg-red-900/80 transition-colors opacity-0 group-hover:opacity-100"
                              title="Delete image"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Image Generation Controls */}
                <div className="space-y-3 pt-2 border-t border-white/10">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-zinc-300 mb-1">Image Type</label>
                      <select
                        value={imageType}
                        onChange={(e) => setImageType(e.target.value)}
                        className="w-full rounded-xl border border-white/10 bg-zinc-900 px-3 py-2 text-white"
                      >
                        <option value="Studio product">Studio product</option>
                        <option value="Model wearing product">Model wearing product</option>
                        <option value="Lifestyle">Lifestyle</option>
                        <option value="Front">Front</option>
                        <option value="Back">Back</option>
                        <option value="Detail">Detail</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-zinc-300 mb-1">Background</label>
                      <select
                        value={imageBackground}
                        onChange={(e) => setImageBackground(e.target.value)}
                        className="w-full rounded-xl border border-white/10 bg-zinc-900 px-3 py-2 text-white"
                      >
                        <option value="White studio">White studio</option>
                        <option value="Black studio">Black studio</option>
                        <option value="Beige studio">Beige studio</option>
                        <option value="Outdoor">Outdoor</option>
                        <option value="Luxury interior">Luxury interior</option>
                        <option value="Custom">Custom</option>
                      </select>
                    </div>
                  </div>

                  {imageBackground === 'Custom' && (
                    <div>
                      <label className="block text-[11px] font-semibold text-zinc-300 mb-1">Custom Background Description</label>
                      <input
                        type="text"
                        value={customBackground}
                        onChange={(e) => setCustomBackground(e.target.value)}
                        placeholder="e.g., Concrete architectural gallery with dramatic shadows"
                        className="w-full rounded-xl border border-white/10 bg-zinc-900 px-3 py-2 text-white"
                      />
                    </div>
                  )}

                  <div>
                    <label className="block text-[11px] font-semibold text-zinc-300 mb-1">Additional Instructions</label>
                    <textarea
                      rows={2}
                      value={imageUserInstructions}
                      onChange={(e) => setImageUserInstructions(e.target.value)}
                      placeholder="Describe exactly how you want the image to look..."
                      className="w-full rounded-xl border border-white/10 bg-zinc-900 px-3 py-2 text-white placeholder-zinc-500 resize-none"
                    />
                    <p className="text-[10px] text-zinc-500 mt-1">
                      Example: "Premium women's oversized beige hoodie worn by a female model, minimalist studio, soft lighting, luxury fashion photography."
                    </p>
                  </div>

                  {/* Error Display */}
                  {imageGenError && (
                    <div className="p-3 rounded-xl bg-red-950/40 border border-red-500/40 text-red-200 text-xs flex items-start justify-between gap-2">
                      <div className="flex items-start gap-2">
                        <AlertCircle className="h-4 w-4 text-red-400 shrink-0 mt-0.5" />
                        <p>{imageGenError}</p>
                      </div>
                      <button
                        type="button"
                        onClick={handleGenerateProductImage}
                        className="px-2.5 py-1 rounded-lg bg-red-500/20 text-red-300 font-bold border border-red-500/40 hover:bg-red-500/30 text-[10px] shrink-0"
                      >
                        Try again
                      </button>
                    </div>
                  )}

                  {/* Generation Button / Loading Indicator */}
                  {isGeneratingImage ? (
                    <div className="p-3.5 rounded-xl border border-emerald-500/30 bg-emerald-950/30 flex items-center justify-center gap-3 text-emerald-400">
                      <Loader2 className="h-5 w-5 animate-spin" />
                      <span className="font-bold text-xs animate-pulse">
                        {imageLoadingSteps[imageGenStepIndex]}
                      </span>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={handleGenerateProductImage}
                      className="w-full py-2.5 rounded-xl bg-emerald-500 text-black font-bold text-xs uppercase tracking-wider hover:bg-emerald-400 transition-colors flex items-center justify-center gap-2"
                    >
                      <Sparkles className="h-4 w-4" />
                      <span>
                        {formData.productImages && formData.productImages.length > 0 ? 'Generate another image' : 'Generate product image'}
                      </span>
                    </button>
                  )}
                </div>
              </div>

              {/* Product Image URL */}
              <div>
                <label className="block text-zinc-300 font-semibold mb-1">Product Image URL</label>
                <input
                  type="text"
                  value={formData.image || ''}
                  onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                  className="w-full rounded-xl border border-white/10 bg-zinc-900 px-3 py-2 text-white font-mono text-[11px]"
                />
              </div>

              <div className="pt-3 flex justify-end gap-3 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-white/10 bg-zinc-900 text-zinc-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-500 font-bold text-black hover:bg-emerald-400"
                >
                  Save Product
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* IMPORT PRODUCTS MODAL PLACEHOLDER */}
      {isImportModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="relative w-full max-w-lg rounded-3xl border border-white/10 bg-zinc-950 p-6 shadow-2xl space-y-4 text-white">
            
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <div className="flex items-center gap-2">
                <Upload className="h-5 w-5 text-emerald-400" />
                <h3 className="text-base font-bold">Import Product Catalog</h3>
              </div>
              <button onClick={() => setIsImportModalOpen(false)} className="text-zinc-400 hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-3">
              <p className="text-xs text-zinc-400">
                Import products directly from standard spreadsheets or external supplier feeds.
              </p>

              {/* Drag and drop zone */}
              <div className="border-2 border-dashed border-white/15 rounded-2xl p-8 text-center bg-zinc-900/50 hover:border-emerald-500/50 transition-colors cursor-pointer space-y-2">
                <FileSpreadsheet className="h-10 w-10 text-emerald-400 mx-auto" />
                <p className="text-xs font-bold text-white">Drop your product catalog here</p>
                <p className="text-[11px] text-zinc-500">Supports CSV, XLSX, JSON product feeds</p>
                <button className="mt-2 px-3 py-1.5 rounded-lg bg-zinc-800 text-[11px] font-semibold text-zinc-200 border border-white/10">
                  Browse Files
                </button>
              </div>

              <div className="rounded-xl border border-emerald-500/20 bg-emerald-950/20 p-3 text-[11px] text-emerald-300">
                💡 <strong>Supplier Feed Ready:</strong> The StoreAI schema maps custom CSV headers (SKU, Price, Variants) automatically.
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setIsImportModalOpen(false)}
                className="px-4 py-2 rounded-xl border border-white/10 bg-zinc-900 text-zinc-300 text-xs"
              >
                Close
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
