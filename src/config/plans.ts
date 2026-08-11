export interface PlanDefinition {
  id: 'free' | 'starter' | 'pro' | 'business';
  key: 'free' | 'starter' | 'pro' | 'business';
  name: string;
  monthlyPrice: number;
  price: number;
  interval: string;
  description: string;
  badge?: string;
  highlight?: boolean;
  features: string[];
  limits: {
    aiGenerations: number;
    productGenerations: number;
    imageGenerations: number;
  };
  stripePriceEnvKey: string;
}

export type PlanConfig = PlanDefinition;

export const PLANS: Record<string, PlanDefinition> = {
  free: {
    id: 'free',
    key: 'free',
    name: 'FREE',
    monthlyPrice: 0,
    price: 0,
    interval: 'month',
    description: 'Ideal for testing store ideas and previewing designs.',
    features: [
      '5 AI generations / month',
      '3 Product generations / month',
      '5 Image generations / month',
      'Basic Store Editor & Preview',
      'Export store configuration',
    ],
    limits: {
      aiGenerations: 5,
      productGenerations: 3,
      imageGenerations: 5,
    },
    stripePriceEnvKey: '',
  },
  starter: {
    id: 'starter',
    key: 'starter',
    name: 'STARTER',
    monthlyPrice: 9.99,
    price: 9.99,
    interval: 'month',
    description: 'Perfect for new e-commerce entrepreneurs launching their first brand.',
    features: [
      '50 AI generations / month',
      '25 Product generations / month',
      '50 Image generations / month',
      'Full Store AI Generation',
      'Shopify Integration',
      'Product Publishing to Shopify',
    ],
    limits: {
      aiGenerations: 50,
      productGenerations: 25,
      imageGenerations: 50,
    },
    stripePriceEnvKey: 'STRIPE_PRICE_STARTER',
  },
  pro: {
    id: 'pro',
    key: 'pro',
    name: 'PRO',
    monthlyPrice: 19.99,
    price: 19.99,
    interval: 'month',
    badge: 'MOST POPULAR',
    highlight: true,
    description: 'Best for growing brands and serial e-commerce creators.',
    features: [
      '200 AI generations / month',
      '100 Product generations / month',
      '250 Image generations / month',
      'Full Store Editor & AI Assistant',
      '1-Click Shopify Sync & Publishing',
      'Advanced AI features',
    ],
    limits: {
      aiGenerations: 200,
      productGenerations: 100,
      imageGenerations: 250,
    },
    stripePriceEnvKey: 'STRIPE_PRICE_PRO',
  },
  business: {
    id: 'business',
    key: 'business',
    name: 'BUSINESS',
    monthlyPrice: 39.99,
    price: 39.99,
    interval: 'month',
    description: 'For scaling e-commerce businesses requiring maximum AI throughput.',
    features: [
      '1,000 AI generations / month',
      '500 Product generations / month',
      '1,000 Image generations / month',
      'Priority AI generation speeds',
      'Shopify Integration & Catalog Sync',
      'Priority Support & Advanced AI',
    ],
    limits: {
      aiGenerations: 1000,
      productGenerations: 500,
      imageGenerations: 1000,
    },
    stripePriceEnvKey: 'STRIPE_PRICE_BUSINESS',
  },
};
