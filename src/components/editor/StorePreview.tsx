import React, { useState } from 'react';
import {
  ShoppingBag,
  Search,
  Star,
  CheckCircle2,
  ChevronDown,
  X,
  Plus,
  Minus,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Truck,
  Watch,
  Award,
  Zap,
  Flame,
  Cpu,
} from 'lucide-react';
import { Product, StoreConfig } from '../../types';

interface StorePreviewProps {
  storeConfig: StoreConfig;
}

export const StorePreview: React.FC<StorePreviewProps> = ({ storeConfig }) => {
  const { store, brand, navigation, hero, sections, products, testimonials, faq, footer } = storeConfig;

  // Cart & Modal State
  const [cart, setCart] = useState<Array<{ product: Product; quantity: number }>>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [activeImageOverride, setActiveImageOverride] = useState<string | null>(null);
  const [newsletterSubscribed, setNewsletterSubscribed] = useState(false);

  // Icon mapper helper
  const getFeatureIcon = (iconName?: string) => {
    switch (iconName?.toLowerCase()) {
      case 'watch': return Watch;
      case 'shieldcheck': return ShieldCheck;
      case 'award': return Award;
      case 'zap': return Zap;
      case 'flame': return Flame;
      case 'cpu': return Cpu;
      default: return Sparkles;
    }
  };

  const primaryColor = brand.primaryColor || '#10B981';
  const backgroundColor = brand.backgroundColor || '#09090B';
  const textColor = brand.textColor || '#FAFAFA';
  const fontFamily = brand.fontStyle || 'Inter';

  // Radius helper
  const getRadiusClass = () => {
    switch (brand.borderRadius) {
      case 'none': return 'rounded-none';
      case 'sm': return 'rounded-md';
      case 'lg': return 'rounded-2xl';
      case 'full': return 'rounded-3xl';
      default: return 'rounded-xl';
    }
  };

  const radiusClass = getRadiusClass();

  const addToCart = (product: Product) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
    setIsCartOpen(true);
  };

  const totalCartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const totalCartPrice = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  return (
    <div
      style={{
        backgroundColor,
        color: textColor,
        fontFamily,
      }}
      className="min-h-full w-full flex flex-col text-left transition-colors duration-300 relative selection:bg-emerald-500/30"
    >
      {/* Top Banner Announcement */}
      <div
        style={{ backgroundColor: primaryColor }}
        className="py-1.5 px-4 text-center text-xs font-bold text-black tracking-wide"
      >
        <span>⚡ Complimentary Express Insured Shipping Worldwide • Free Returns</span>
      </div>

      {/* Header / Navbar */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-black/80 backdrop-blur-md px-4 sm:px-8 py-4 flex items-center justify-between">
        <div className="flex items-center gap-8">
          <span className="text-xl font-black uppercase tracking-widest text-white">
            {store.name || 'StoreAI Brand'}
          </span>

          <nav className="hidden md:flex items-center gap-6 text-xs font-semibold tracking-wider uppercase opacity-80">
            {navigation?.map((nav, idx) => (
              <a key={idx} href={nav.href} className="hover:opacity-100 transition-opacity">
                {nav.label}
              </a>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-4">
          <button className="p-2 opacity-70 hover:opacity-100">
            <Search className="h-4 w-4" />
          </button>

          <button
            onClick={() => setIsCartOpen(true)}
            className={`relative flex items-center gap-2 ${radiusClass} px-3 py-1.5 text-xs font-bold bg-white/10 hover:bg-white/20 border border-white/10`}
          >
            <ShoppingBag className="h-4 w-4" />
            <span>Bag</span>
            <span
              style={{ backgroundColor: primaryColor }}
              className="ml-1 flex h-4 w-4 items-center justify-center rounded-full text-[10px] font-bold text-black"
            >
              {totalCartCount}
            </span>
          </button>
        </div>
      </header>

      {/* HERO SECTION */}
      <section className="relative overflow-hidden py-16 sm:py-24 px-4 sm:px-8 border-b border-white/10">
        {hero.backgroundImage && (
          <img
            src={hero.backgroundImage}
            alt="Hero background"
            className="absolute inset-0 h-full w-full object-cover opacity-20 pointer-events-none"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/80 to-transparent pointer-events-none" />

        <div className="relative z-10 max-w-4xl mx-auto text-center flex flex-col items-center">
          {hero.badge && (
            <span
              style={{ borderColor: primaryColor, color: primaryColor }}
              className={`inline-block border bg-black/60 px-3 py-1 text-xs font-bold uppercase tracking-widest ${radiusClass} mb-4 backdrop-blur-md`}
            >
              {hero.badge}
            </span>
          )}

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-tight">
            {hero.title || 'Timeless Craftsmanship.'}
          </h1>

          <p className="mt-4 max-w-xl text-sm sm:text-lg opacity-80 leading-relaxed">
            {hero.subtitle || 'Discover engineered perfection tailored for purists.'}
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <a
              href="#products"
              style={{ backgroundColor: primaryColor }}
              className={`inline-flex items-center gap-2 ${radiusClass} px-8 py-3.5 text-xs font-bold uppercase tracking-wider text-black hover:opacity-90 transition-all shadow-lg`}
            >
              <span>{hero.buttonText || 'Shop Collection'}</span>
              <ArrowRight className="h-4 w-4" />
            </a>

            {hero.secondaryButtonText && (
              <a
                href="#about"
                className={`inline-flex items-center gap-2 ${radiusClass} border border-white/20 bg-white/5 px-6 py-3.5 text-xs font-semibold uppercase tracking-wider text-white hover:bg-white/10`}
              >
                <span>{hero.secondaryButtonText}</span>
              </a>
            )}
          </div>
        </div>
      </section>

      {/* PRODUCT CATALOG GRID */}
      <section id="products" className="py-16 px-4 sm:px-8 max-w-7xl mx-auto w-full">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 pb-4 border-b border-white/10">
          <div>
            <span style={{ color: primaryColor }} className="text-xs font-bold uppercase tracking-widest">
              Catalog Release
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
              Featured Products
            </h2>
          </div>
          <span className="text-xs opacity-60 mt-2 sm:mt-0">
            Showing {products.length} Items
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {products.map((p) => (
            <div
              key={p.id}
              className={`group relative flex flex-col justify-between overflow-hidden bg-white/5 border border-white/10 ${radiusClass} hover:border-white/30 transition-all`}
            >
              <div
                onClick={() => setSelectedProduct(p)}
                className="relative h-64 overflow-hidden cursor-pointer bg-zinc-950"
              >
                <img
                  src={p.image}
                  alt={p.name}
                  className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-90"
                />
                {p.badge && (
                  <span
                    style={{ backgroundColor: primaryColor }}
                    className="absolute top-3 left-3 px-2.5 py-0.5 text-[10px] font-bold text-black uppercase tracking-wider rounded"
                  >
                    {p.badge}
                  </span>
                )}
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <span className="text-[10px] uppercase font-mono opacity-50 block mb-1">
                    {p.category}
                  </span>
                  <h3
                    onClick={() => setSelectedProduct(p)}
                    className="text-sm font-bold text-white cursor-pointer hover:underline"
                  >
                    {p.name}
                  </h3>
                  <p className="text-xs opacity-70 mt-1 line-clamp-2 leading-relaxed">
                    {p.description}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between">
                  <div className="flex items-baseline gap-2">
                    <span className="text-sm font-bold font-mono">€{p.price}</span>
                    {p.compareAtPrice && (
                      <span className="text-xs opacity-40 line-through font-mono">
                        €{p.compareAtPrice}
                      </span>
                    )}
                  </div>

                  <button
                    onClick={() => addToCart(p)}
                    style={{ backgroundColor: primaryColor }}
                    className={`px-3 py-1.5 ${radiusClass} text-xs font-bold text-black hover:opacity-90`}
                  >
                    + Add
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* SECTIONS: FEATURES & ABOUT */}
      {sections?.map((sec) => {
        if (sec.type === 'features') {
          return (
            <section key={sec.id} className="py-16 px-4 sm:px-8 border-t border-b border-white/10 bg-black/40">
              <div className="max-w-6xl mx-auto text-center">
                <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
                  {sec.title}
                </h2>
                {sec.subtitle && (
                  <p className="text-xs sm:text-sm opacity-70 mt-2 max-w-lg mx-auto">
                    {sec.subtitle}
                  </p>
                )}

                <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-8">
                  {sec.items?.map((item, idx) => {
                    const IconComp = getFeatureIcon(item.icon);
                    return (
                      <div
                        key={idx}
                        className={`p-6 border border-white/10 bg-white/5 ${radiusClass} flex flex-col items-center text-center`}
                      >
                        <div
                          style={{ color: primaryColor }}
                          className="h-12 w-12 rounded-full bg-white/5 border border-white/10 flex items-center justify-center mb-4"
                        >
                          <IconComp className="h-6 w-6" />
                        </div>
                        <h3 className="text-base font-bold text-white">{item.title}</h3>
                        <p className="text-xs opacity-70 mt-2 leading-relaxed">{item.description}</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>
          );
        }

        if (sec.type === 'about') {
          return (
            <section id="about" key={sec.id} className="py-16 px-4 sm:px-8 max-w-4xl mx-auto text-center">
              <span style={{ color: primaryColor }} className="text-xs font-bold uppercase tracking-widest">
                Our Story
              </span>
              <h2 className="text-2xl sm:text-4xl font-extrabold text-white mt-1">
                {sec.title}
              </h2>
              <p className="mt-4 text-sm sm:text-base opacity-80 leading-relaxed max-w-2xl mx-auto">
                {sec.content}
              </p>
            </section>
          );
        }

        return null;
      })}

      {/* TESTIMONIALS SECTION */}
      {testimonials && testimonials.length > 0 && (
        <section id="reviews" className="py-16 px-4 sm:px-8 border-t border-white/10 bg-black/60">
          <div className="max-w-6xl mx-auto text-center">
            <span style={{ color: primaryColor }} className="text-xs font-bold uppercase tracking-widest">
              Verified Client Feedback
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
              What Collectors Say
            </h2>

            <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-6 text-left">
              {testimonials.map((t) => (
                <div
                  key={t.id}
                  className={`p-6 border border-white/10 bg-white/5 ${radiusClass} flex flex-col justify-between`}
                >
                  <div className="flex gap-1 text-yellow-400 mb-3">
                    {[...Array(t.rating || 5)].map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-yellow-400" />
                    ))}
                  </div>
                  <p className="text-xs sm:text-sm opacity-90 italic leading-relaxed">
                    "{t.quote}"
                  </p>
                  <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-xs">
                    <span className="font-bold text-white">{t.author}</span>
                    <span className="opacity-50">{t.role}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* FAQ SECTION */}
      {faq && faq.length > 0 && (
        <section id="faq" className="py-16 px-4 sm:px-8 max-w-3xl mx-auto w-full">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-extrabold text-white">Frequently Asked Questions</h2>
          </div>

          <div className="space-y-3">
            {faq.map((item, idx) => (
              <details
                key={idx}
                className={`group border border-white/10 bg-white/5 ${radiusClass} p-4 transition-all`}
              >
                <summary className="flex cursor-pointer items-center justify-between text-xs sm:text-sm font-bold text-white">
                  <span>{item.question}</span>
                  <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" />
                </summary>
                <p className="mt-3 text-xs opacity-80 leading-relaxed border-t border-white/5 pt-3">
                  {item.answer}
                </p>
              </details>
            ))}
          </div>
        </section>
      )}

      {/* FOOTER */}
      <footer className="mt-auto border-t border-white/10 bg-black pt-12 pb-8 px-4 sm:px-8 text-xs opacity-80">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8 pb-8 border-b border-white/10">
          <div>
            <span className="text-base font-black uppercase tracking-widest text-white">
              {store.name}
            </span>
            <p className="mt-2 text-xs opacity-70 leading-relaxed max-w-xs">
              {footer?.about || 'High-performance luxury e-commerce.'}
            </p>
          </div>

          <div>
            <h4 className="font-bold uppercase tracking-wider text-white mb-3">Newsletter</h4>
            <p className="text-xs opacity-70 mb-2">{footer?.newsletterSubtitle}</p>

            {newsletterSubscribed ? (
              <p className="text-emerald-400 font-bold text-xs">✓ Subscribed successfully!</p>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setNewsletterSubscribed(true);
                }}
                className="flex gap-2"
              >
                <input
                  type="email"
                  required
                  placeholder="Enter your email"
                  className={`px-3 py-1.5 border border-white/20 bg-white/5 text-white ${radiusClass} text-xs focus:outline-none w-full`}
                />
                <button
                  type="submit"
                  style={{ backgroundColor: primaryColor }}
                  className={`px-4 py-1.5 font-bold text-black ${radiusClass}`}
                >
                  Join
                </button>
              </form>
            )}
          </div>

          <div>
            <h4 className="font-bold uppercase tracking-wider text-white mb-3">Quick Links</h4>
            <div className="flex flex-col space-y-1.5">
              {footer?.links?.map((link, idx) => (
                <a key={idx} href={link.href} className="hover:underline opacity-80">
                  {link.label}
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] opacity-60">
          <p>{footer?.copyright || `© 2026 ${store.name}. All rights reserved.`}</p>
          <p>Powered by StoreAI Engine & Shopify Architecture</p>
        </div>
      </footer>

      {/* SHOPPING CART OVERLAY DRAWER */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/80 backdrop-blur-md">
          <div className="w-full max-w-md bg-zinc-950 border-l border-white/10 p-6 flex flex-col justify-between h-full text-white">
            
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-white/10">
                <div className="flex items-center gap-2">
                  <ShoppingBag className="h-5 w-5" />
                  <h3 className="font-bold text-sm uppercase tracking-wider">Your Shopping Bag ({totalCartCount})</h3>
                </div>
                <button onClick={() => setIsCartOpen(false)} className="p-1 hover:opacity-70">
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="mt-6 space-y-4 max-h-[60vh] overflow-y-auto pr-1">
                {cart.map((item) => (
                  <div key={item.product.id} className="flex gap-4 p-3 rounded-xl border border-white/10 bg-white/5">
                    <img src={item.product.image} alt={item.product.name} className="h-16 w-16 rounded-lg object-cover" />
                    <div className="flex-1">
                      <h4 className="text-xs font-bold">{item.product.name}</h4>
                      <span className="text-xs font-mono font-bold text-emerald-400">€{item.product.price}</span>
                      <div className="flex items-center gap-2 mt-2 text-xs">
                        <span>Qty: {item.quantity}</span>
                      </div>
                    </div>
                  </div>
                ))}

                {cart.length === 0 && (
                  <p className="text-xs opacity-50 text-center py-12">Your shopping bag is empty.</p>
                )}
              </div>
            </div>

            <div className="pt-4 border-t border-white/10 space-y-4">
              <div className="flex items-center justify-between font-bold text-sm">
                <span>Subtotal</span>
                <span className="font-mono">€{totalCartPrice.toFixed(2)}</span>
              </div>
              <button
                style={{ backgroundColor: primaryColor }}
                onClick={() => alert("Simulated checkout initiated! Connected Shopify stores process real orders.")}
                className={`w-full py-3 ${radiusClass} font-bold text-xs uppercase tracking-wider text-black`}
              >
                Proceed to Checkout →
              </button>
            </div>

          </div>
        </div>
      )}

      {/* QUICK PRODUCT DETAILS MODAL */}
      {selectedProduct && (
        (() => {
          const productImgs = selectedProduct.productImages && selectedProduct.productImages.length > 0
            ? selectedProduct.productImages.map((i) => i.url)
            : selectedProduct.images && selectedProduct.images.length > 0
            ? selectedProduct.images
            : [selectedProduct.image];

          const activeImg = activeImageOverride || selectedProduct.image || productImgs[0];

          return (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
              <div className={`relative w-full max-w-2xl bg-zinc-950 border border-white/10 ${radiusClass} p-6 overflow-hidden flex flex-col md:flex-row gap-6 text-white max-h-[90vh] overflow-y-auto no-scrollbar`}>
                <button
                  onClick={() => {
                    setSelectedProduct(null);
                    setActiveImageOverride(null);
                  }}
                  className="absolute top-4 right-4 p-2 text-zinc-400 hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>

                <div className="w-full md:w-1/2 flex flex-col gap-3 shrink-0">
                  <img
                    src={activeImg}
                    alt={selectedProduct.name}
                    className="h-64 w-full object-cover rounded-xl border border-white/10 shrink-0 bg-zinc-900"
                  />

                  {/* Image Thumbnails Carousel */}
                  {productImgs.length > 1 && (
                    <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
                      {productImgs.map((imgUrl, idx) => (
                        <button
                          key={idx}
                          onClick={() => setActiveImageOverride(imgUrl)}
                          className={`relative h-14 w-14 rounded-lg overflow-hidden border shrink-0 transition-all ${
                            activeImg === imgUrl ? 'border-emerald-500 ring-2 ring-emerald-500/50' : 'border-white/10 opacity-60 hover:opacity-100'
                          }`}
                        >
                          <img src={imgUrl} alt={`View ${idx + 1}`} className="h-full w-full object-cover" />
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    <span style={{ color: primaryColor }} className="text-[10px] uppercase font-bold tracking-widest block mb-1">
                      {selectedProduct.category} {selectedProduct.gender ? `• ${selectedProduct.gender}` : ''}
                    </span>
                    <h3 className="text-xl font-bold">{selectedProduct.name}</h3>

                  <div className="flex items-baseline gap-2 mt-2">
                    <span className="text-lg font-bold font-mono text-emerald-400">
                      €{selectedProduct.price}
                    </span>
                    {selectedProduct.compareAtPrice && (
                      <span className="text-xs line-through opacity-40 font-mono">
                        €{selectedProduct.compareAtPrice}
                      </span>
                    )}
                  </div>

                  <p className="text-xs opacity-80 mt-3 leading-relaxed">
                    {selectedProduct.description}
                  </p>

                  {/* Available Sizes */}
                  {selectedProduct.sizes && selectedProduct.sizes.length > 0 && (
                    <div className="mt-3">
                      <span className="text-[10px] font-bold uppercase text-zinc-400 block mb-1">Select Size</span>
                      <div className="flex flex-wrap gap-1.5">
                        {selectedProduct.sizes.map((sz) => (
                          <span key={sz} className="px-2 py-0.5 border border-white/15 bg-white/5 text-[11px] font-mono rounded text-zinc-200">
                            {sz}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Available Colors */}
                  {selectedProduct.colors && selectedProduct.colors.length > 0 && (
                    <div className="mt-3">
                      <span className="text-[10px] font-bold uppercase text-zinc-400 block mb-1">Available Colors</span>
                      <div className="flex flex-wrap gap-1.5">
                        {selectedProduct.colors.map((clr) => (
                          <span key={clr} className="px-2 py-0.5 border border-white/15 bg-white/5 text-[11px] rounded text-zinc-200">
                            {clr}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <button
                  style={{ backgroundColor: primaryColor }}
                  onClick={() => {
                    addToCart(selectedProduct);
                    setSelectedProduct(null);
                  }}
                  className={`w-full py-3 ${radiusClass} font-bold text-xs uppercase text-black hover:opacity-90 transition-opacity`}
                >
                  + Add to Cart
                </button>
              </div>
            </div>
          </div>
        );
      })()
    )}

    </div>
  );
};
