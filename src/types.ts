export interface StoreInfo {
  name: string;
  description: string;
  industry: string;
  targetAudience: string;
}

export interface BrandConfig {
  style: 'Minimal' | 'Luxury' | 'Streetwear' | 'Modern' | 'Elegant' | 'Sport' | 'Bold' | string;
  primaryColor: string;
  secondaryColor: string;
  backgroundColor: string;
  textColor: string;
  fontStyle: string;
  borderRadius?: 'none' | 'sm' | 'md' | 'lg' | 'full';
  buttonStyle?: 'solid' | 'outline' | 'glass' | 'pill';
}

export interface NavLink {
  label: string;
  href: string;
}

export interface HeroConfig {
  title: string;
  subtitle: string;
  buttonText: string;
  secondaryButtonText?: string;
  backgroundImage?: string;
  badge?: string;
}

export interface SectionItem {
  title: string;
  description: string;
  icon?: string;
}

export interface StoreSection {
  id: string;
  type: 'banner' | 'features' | 'about' | 'gallery' | 'values' | 'promo';
  title: string;
  subtitle?: string;
  content?: string;
  items?: SectionItem[];
}

export interface ProductImage {
  id: string;
  url: string;
  prompt: string;
  type: 'studio' | 'model' | 'lifestyle' | 'front' | 'back' | 'side' | 'detail' | string;
  createdAt: string;
  isMain?: boolean;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  compareAtPrice?: number;
  category: string;
  image: string;
  images?: string[];
  productImages?: ProductImage[];
  badge?: string;
  variants?: string[];
  sizes?: string[];
  colors?: string[];
  materials?: string[];
  tags?: string[];
  sku?: string;
  inventory?: number;
  gender?: string; // 'Unisex' | 'Women' | 'Men' | 'Kids' | string
  status?: 'active' | 'draft' | 'archived';
  imagePrompt?: string;
  isFeatured?: boolean;
  inStock?: boolean;

  // Shopify Sync Fields
  shopify_product_id?: string;
  shopify_sync_status?: 'NOT_CONNECTED' | 'READY' | 'PUBLISHING' | 'PUBLISHED' | 'UPDATED' | 'CHANGES_PENDING' | 'ERROR';
  shopify_last_synced_at?: string;
  shopify_last_error?: string;
}

export interface ShopifyConnectionStatus {
  configured: boolean;
  connected: boolean;
  shopDomain: string | null;
  shopName: string | null;
  productCount: number;
  connectedAt: string | null;
  lastSyncedAt: string | null;
  scope?: string;
}

export interface Testimonial {
  id: string;
  author: string;
  role: string;
  quote: string;
  rating: number;
  avatar?: string;
}

export interface FAQItem {
  question: string;
  answer: string;
}

export interface FooterConfig {
  about: string;
  newsletterTitle: string;
  newsletterSubtitle: string;
  copyright: string;
  links: NavLink[];
}

export interface StoreConfig {
  store: StoreInfo;
  brand: BrandConfig;
  navigation: NavLink[];
  hero: HeroConfig;
  sections: StoreSection[];
  products: Product[];
  testimonials: Testimonial[];
  faq: FAQItem[];
  footer: FooterConfig;
}

export interface OnboardingData {
  storeName: string;
  whatYouSell: string;
  targetAudience: string;
  brandStyle: string;
  primaryColor: string;
  numberOfProducts: number;
  productSource: 'Add products myself' | 'Generate products with AI' | 'Import product catalog';
  pagesRequired: string[];
  description: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
  changesApplied?: string[];
  isGenerating?: boolean;
}

export type ViewportMode = 'desktop' | 'tablet' | 'mobile';

export type EditorTab = 'preview' | 'theme' | 'products' | 'shopify';
