export interface PlanLimits {
  aiGenerations: number;
  productGenerations: number;
  imageGenerations: number;
}

export const SERVER_PLANS: Record<string, { name: string; price: number; limits: PlanLimits; envPriceKey: string }> = {
  free: {
    name: 'FREE',
    price: 0,
    limits: {
      aiGenerations: 5,
      productGenerations: 3,
      imageGenerations: 5,
    },
    envPriceKey: '',
  },
  starter: {
    name: 'STARTER',
    price: 9.99,
    limits: {
      aiGenerations: 50,
      productGenerations: 25,
      imageGenerations: 50,
    },
    envPriceKey: 'STRIPE_PRICE_STARTER',
  },
  pro: {
    name: 'PRO',
    price: 19.99,
    limits: {
      aiGenerations: 200,
      productGenerations: 100,
      imageGenerations: 250,
    },
    envPriceKey: 'STRIPE_PRICE_PRO',
  },
  business: {
    name: 'BUSINESS',
    price: 39.99,
    limits: {
      aiGenerations: 1000,
      productGenerations: 500,
      imageGenerations: 1000,
    },
    envPriceKey: 'STRIPE_PRICE_BUSINESS',
  },
};

export function getPlanLimits(planKey: string): PlanLimits {
  const plan = SERVER_PLANS[planKey.toLowerCase()] || SERVER_PLANS.free;
  return plan.limits;
}
