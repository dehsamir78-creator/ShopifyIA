import fs from 'fs';
import path from 'path';
import { getPlanLimits } from './plans.js';

export interface ShopifyConnectionData {
  shopDomain: string; // e.g. "mybrand.myshopify.com"
  accessToken?: string; // Stored securely server-side ONLY
  status: 'connected' | 'disconnected';
  connectedAt?: string;
  shopName?: string;
  productCount?: number;
  lastSyncedAt?: string;
  scope?: string;
}

export interface UserRecord {
  id: string;
  email: string;
  name: string;
  passwordHash: string;
  createdAt: string;

  // Stripe Billing & Subscription Fields
  stripeCustomerId?: string;
  stripeSubscriptionId?: string;
  plan: 'free' | 'starter' | 'pro' | 'business';
  subscriptionStatus: 'active' | 'trialing' | 'past_due' | 'canceled' | 'incomplete' | 'incomplete_expired' | 'unpaid' | 'none';
  currentPeriodStart?: string;
  currentPeriodEnd?: string;
  cancelAtPeriodEnd?: boolean;

  // Shopify Connection Data (Server-side ONLY)
  shopifyConnection?: ShopifyConnectionData;

  // Monthly Usage Tracking
  usage: {
    aiGenerations: number;
    productGenerations: number;
    imageGenerations: number;
    lastResetMonth: string; // e.g. "2026-08"
  };
}

export interface WebhookEventRecord {
  eventId: string;
  processedAt: string;
}

interface DatabaseSchema {
  users: Record<string, UserRecord>;
  processedEvents: Record<string, WebhookEventRecord>;
}

const DB_FILE_PATH = path.join(process.cwd(), 'server-db.json');

let dbData: DatabaseSchema = {
  users: {},
  processedEvents: {},
};

// Initialize DB from disk or create default
function loadDb(): void {
  try {
    if (fs.existsSync(DB_FILE_PATH)) {
      const content = fs.readFileSync(DB_FILE_PATH, 'utf-8');
      dbData = JSON.parse(content);
    } else {
      saveDb();
    }
  } catch (err) {
    console.warn('[StoreAI DB] Warning loading database file, starting fresh:', err);
    saveDb();
  }
}

function saveDb(): void {
  try {
    fs.writeFileSync(DB_FILE_PATH, JSON.stringify(dbData, null, 2), 'utf-8');
  } catch (err) {
    console.error('[StoreAI DB] Error saving database file:', err);
  }
}

// Initial Load
loadDb();

function getCurrentMonthString(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

export function getOrCreateDefaultGuestUser(): UserRecord {
  const defaultId = 'guest_user_demo';
  if (dbData.users[defaultId]) {
    checkAndResetUsage(dbData.users[defaultId]);
    return dbData.users[defaultId];
  }

  const guest: UserRecord = {
    id: defaultId,
    email: 'guest@storeai.io',
    name: 'Demo Creator',
    passwordHash: 'demo123',
    createdAt: new Date().toISOString(),
    plan: 'free',
    subscriptionStatus: 'none',
    usage: {
      aiGenerations: 0,
      productGenerations: 0,
      imageGenerations: 0,
      lastResetMonth: getCurrentMonthString(),
    },
  };

  dbData.users[defaultId] = guest;
  saveDb();
  return guest;
}

export function getUserById(id: string): UserRecord | null {
  const user = dbData.users[id];
  if (!user) return null;
  checkAndResetUsage(user);
  return user;
}

export function getUserByEmail(email: string): UserRecord | null {
  const normalized = email.toLowerCase().trim();
  const user = Object.values(dbData.users).find((u) => u.email.toLowerCase() === normalized);
  if (!user) return null;
  checkAndResetUsage(user);
  return user;
}

export function getUserByStripeCustomerId(customerId: string): UserRecord | null {
  const user = Object.values(dbData.users).find((u) => u.stripeCustomerId === customerId);
  if (!user) return null;
  checkAndResetUsage(user);
  return user;
}

export function getUserByStripeSubscriptionId(subId: string): UserRecord | null {
  const user = Object.values(dbData.users).find((u) => u.stripeSubscriptionId === subId);
  if (!user) return null;
  checkAndResetUsage(user);
  return user;
}

export function createUser(email: string, name: string, passwordHash: string): UserRecord {
  const id = `user_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  const newUser: UserRecord = {
    id,
    email: email.toLowerCase().trim(),
    name: name || email.split('@')[0],
    passwordHash,
    createdAt: new Date().toISOString(),
    plan: 'free',
    subscriptionStatus: 'none',
    usage: {
      aiGenerations: 0,
      productGenerations: 0,
      imageGenerations: 0,
      lastResetMonth: getCurrentMonthString(),
    },
  };

  dbData.users[id] = newUser;
  saveDb();
  return newUser;
}

export function updateUser(id: string, updates: Partial<UserRecord>): UserRecord | null {
  const user = dbData.users[id];
  if (!user) return null;

  const updated: UserRecord = {
    ...user,
    ...updates,
    usage: updates.usage ? { ...user.usage, ...updates.usage } : user.usage,
  };

  dbData.users[id] = updated;
  saveDb();
  return updated;
}

export function checkAndResetUsage(user: UserRecord): void {
  const currentMonth = getCurrentMonthString();
  if (user.usage.lastResetMonth !== currentMonth) {
    user.usage.aiGenerations = 0;
    user.usage.productGenerations = 0;
    user.usage.imageGenerations = 0;
    user.usage.lastResetMonth = currentMonth;
    dbData.users[user.id] = user;
    saveDb();
  }
}

export function checkCanUseFeature(
  user: UserRecord,
  featureType: 'aiGenerations' | 'productGenerations' | 'imageGenerations'
): { allowed: boolean; currentUsage: number; limit: number; planName: string } {
  checkAndResetUsage(user);
  const limits = getPlanLimits(user.plan);
  const currentUsage = user.usage[featureType] || 0;
  const limit = limits[featureType] || 0;

  return {
    allowed: currentUsage < limit,
    currentUsage,
    limit,
    planName: user.plan.toUpperCase(),
  };
}

export function incrementUsage(
  userId: string,
  featureType: 'aiGenerations' | 'productGenerations' | 'imageGenerations'
): UserRecord | null {
  const user = dbData.users[userId];
  if (!user) return null;

  checkAndResetUsage(user);
  user.usage[featureType] = (user.usage[featureType] || 0) + 1;
  dbData.users[userId] = user;
  saveDb();
  return user;
}

// Webhook Idempotency Helpers
export function isEventProcessed(eventId: string): boolean {
  return !!dbData.processedEvents[eventId];
}

export function markEventProcessed(eventId: string): void {
  dbData.processedEvents[eventId] = {
    eventId,
    processedAt: new Date().toISOString(),
  };
  saveDb();
}

// Shopify Connection Helpers
export function updateShopifyConnection(
  userId: string,
  connection: ShopifyConnectionData
): UserRecord | null {
  const user = dbData.users[userId];
  if (!user) return null;

  user.shopifyConnection = {
    ...user.shopifyConnection,
    ...connection,
  };

  dbData.users[userId] = user;
  saveDb();
  return user;
}

export function disconnectShopify(userId: string): UserRecord | null {
  const user = dbData.users[userId];
  if (!user) return null;

  if (user.shopifyConnection) {
    user.shopifyConnection.status = 'disconnected';
    delete user.shopifyConnection.accessToken;
  }

  dbData.users[userId] = user;
  saveDb();
  return user;
}

export function getUserByShopDomain(shopDomain: string): UserRecord | null {
  const normalized = shopDomain.toLowerCase().replace(/^https?:\/\//, '').replace(/\/$/, '').trim();
  const user = Object.values(dbData.users).find(
    (u) =>
      u.shopifyConnection &&
      u.shopifyConnection.shopDomain.toLowerCase().replace(/^https?:\/\//, '').replace(/\/$/, '').trim() === normalized
  );
  return user || null;
}
