import express from "express";
import path from "path";
import { GoogleGenAI } from "@google/genai";
import { createServer as createViteServer } from "vite";

import { authMiddleware, AuthenticatedRequest, createSessionToken } from "./server/auth.js";
import {
  createUser,
  getUserByEmail,
  getUserById,
  checkCanUseFeature,
  updateUser,
  updateShopifyConnection,
  disconnectShopify,
  getUserByShopDomain,
} from "./server/db.js";
import { SERVER_PLANS, getPlanLimits } from "./server/plans.js";
import {
  createCheckoutSession,
  createCustomerPortalSession,
  handleWebhookEvent,
  isStripeConfigured,
} from "./server/stripe.js";
import {
  isShopifyConfigured,
  shopifyGetShop,
  shopifyGetProducts,
  shopifyCreateProduct,
  shopifyUpdateProduct,
  shopifyDeleteProduct,
  shopifyUploadProductMedia,
  shopifyCheckConnection,
  verifyShopifyHmac,
  REQUIRED_SCOPES,
} from "./server/shopify.js";
import { enforceUsageLimit, trackUsageSuccess } from "./server/usage.js";

const app = express();
const PORT = 3000;

// 1. STRIPE WEBHOOK ROUTE (Must be mounted BEFORE express.json parser for raw body signature verification)
app.post("/api/stripe/webhook", express.raw({ type: "application/json" }), async (req, res) => {
  const sig = req.headers["stripe-signature"] as string;

  if (!sig) {
    return res.status(400).json({ error: "Missing stripe-signature header" });
  }

  try {
    const result = await handleWebhookEvent(req.body, sig);
    return res.status(200).json({ received: true, ...result });
  } catch (err: any) {
    console.error("[Stripe Webhook Error]:", err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }
});

// Standard JSON middleware for all other API endpoints
app.use(express.json({ limit: "10mb" }));

// Attach user authentication middleware
app.use(authMiddleware);

// Initialize Gemini Client safely
function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY environment variable is not configured. Please add GEMINI_API_KEY to your environment variables or AI Studio Secrets.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

// ----------------------------------------------------
// AUTHENTICATION & USER ENDPOINTS
// ----------------------------------------------------

app.post("/api/auth/register", (req, res) => {
  const { email, password, name } = req.body;
  if (!email || !password) {
    return res.status(400).json({ success: false, error: "Email and password are required." });
  }

  const existing = getUserByEmail(email);
  if (existing) {
    return res.status(400).json({ success: false, error: "An account with this email already exists." });
  }

  const user = createUser(email, name || "", password);
  const token = createSessionToken(user.id);

  return res.json({
    success: true,
    token,
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      plan: user.plan,
      subscriptionStatus: user.subscriptionStatus,
      usage: user.usage,
    },
  });
});

app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ success: false, error: "Email and password are required." });
  }

  const user = getUserByEmail(email);
  if (!user || user.passwordHash !== password) {
    return res.status(401).json({ success: false, error: "Invalid email or password." });
  }

  const token = createSessionToken(user.id);

  return res.json({
    success: true,
    token,
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      plan: user.plan,
      subscriptionStatus: user.subscriptionStatus,
      usage: user.usage,
    },
  });
});

app.get("/api/auth/me", (req: AuthenticatedRequest, res) => {
  const user = req.user;
  if (!user) {
    return res.status(401).json({ success: false, error: "Not authenticated" });
  }

  const limits = getPlanLimits(user.plan);

  return res.json({
    success: true,
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      plan: user.plan,
      subscriptionStatus: user.subscriptionStatus,
      stripeCustomerId: user.stripeCustomerId,
      stripeSubscriptionId: user.stripeSubscriptionId,
      currentPeriodStart: user.currentPeriodStart,
      currentPeriodEnd: user.currentPeriodEnd,
      cancelAtPeriodEnd: user.cancelAtPeriodEnd,
      usage: user.usage,
      limits,
    },
  });
});

// ----------------------------------------------------
// BILLING & STRIPE SUBSCRIPTION ENDPOINTS
// ----------------------------------------------------

app.get("/api/billing/status", (req: AuthenticatedRequest, res) => {
  const user = req.user;
  if (!user) {
    return res.status(401).json({ success: false, error: "User authentication required." });
  }

  const limits = getPlanLimits(user.plan);
  const stripeConfigured = isStripeConfigured();

  // Inspect missing price variables
  const missingPriceVars: string[] = [];
  if (!process.env.STRIPE_PRICE_STARTER) missingPriceVars.push("STRIPE_PRICE_STARTER");
  if (!process.env.STRIPE_PRICE_PRO) missingPriceVars.push("STRIPE_PRICE_PRO");
  if (!process.env.STRIPE_PRICE_BUSINESS) missingPriceVars.push("STRIPE_PRICE_BUSINESS");

  return res.json({
    success: true,
    plan: user.plan,
    subscriptionStatus: user.subscriptionStatus,
    currentPeriodStart: user.currentPeriodStart,
    currentPeriodEnd: user.currentPeriodEnd,
    cancelAtPeriodEnd: user.cancelAtPeriodEnd,
    usage: user.usage,
    limits,
    stripeConfigured,
    missingPriceVars,
  });
});

app.post("/api/stripe/create-checkout-session", async (req: AuthenticatedRequest, res) => {
  try {
    const user = req.user;
    if (!user) {
      return res.status(401).json({ success: false, error: "Please log in to subscribe to a plan." });
    }

    const { planKey } = req.body;
    if (!planKey) {
      return res.status(400).json({ success: false, error: "planKey is required." });
    }

    const host = req.get("host") || "localhost:3000";
    const protocol = req.protocol === "https" || req.headers["x-forwarded-proto"] === "https" ? "https" : "http";
    const originUrl = process.env.APP_URL || `${protocol}://${host}`;

    const checkoutUrl = await createCheckoutSession(user.id, planKey, originUrl);
    return res.json({ success: true, url: checkoutUrl });
  } catch (error: any) {
    console.error("[Stripe Checkout Session Error]:", error.message);
    return res.status(400).json({
      success: false,
      error: error.message || "Failed to create Stripe Checkout session.",
    });
  }
});

app.post("/api/stripe/create-portal-session", async (req: AuthenticatedRequest, res) => {
  try {
    const user = req.user;
    if (!user) {
      return res.status(401).json({ success: false, error: "Authentication required." });
    }

    const host = req.get("host") || "localhost:3000";
    const protocol = req.protocol === "https" || req.headers["x-forwarded-proto"] === "https" ? "https" : "http";
    const originUrl = process.env.APP_URL || `${protocol}://${host}`;

    const portalUrl = await createCustomerPortalSession(user.id, originUrl);
    return res.json({ success: true, url: portalUrl });
  } catch (error: any) {
    console.error("[Stripe Portal Session Error]:", error.message);
    return res.status(400).json({
      success: false,
      error: error.message || "Failed to create Stripe Customer Portal session.",
    });
  }
});

// ----------------------------------------------------
// SHOPIFY INTEGRATION & GRAPHQL ENDPOINTS
// ----------------------------------------------------

// 1. Get Shopify connection status for authenticated user
app.get("/api/shopify/status", (req: AuthenticatedRequest, res) => {
  const user = req.user;
  if (!user) {
    return res.status(401).json({ success: false, error: "User authentication required." });
  }

  const conn = user.shopifyConnection;
  const isConnected = conn?.status === "connected";

  return res.json({
    success: true,
    configured: isShopifyConfigured(),
    connected: isConnected,
    shopDomain: conn?.shopDomain || null,
    shopName: conn?.shopName || null,
    productCount: conn?.productCount || 0,
    connectedAt: conn?.connectedAt || null,
    lastSyncedAt: conn?.lastSyncedAt || null,
    scope: conn?.scope || REQUIRED_SCOPES,
  });
});

// 2. Generate Shopify OAuth URL
app.get("/api/shopify/auth/url", (req: AuthenticatedRequest, res) => {
  const user = req.user;
  if (!user) {
    return res.status(401).json({ success: false, error: "User authentication required." });
  }

  let shop = ((req.query.shop as string) || "").trim();
  if (!shop) {
    return res.status(400).json({ success: false, error: "Shop domain parameters required (e.g. example.myshopify.com)." });
  }

  // Clean domain format
  shop = shop.replace(/^https?:\/\//, "").replace(/\/$/, "");
  if (!shop.includes(".")) {
    shop = `${shop}.myshopify.com`;
  }

  const apiKey = process.env.SHOPIFY_API_KEY;
  if (!apiKey) {
    return res.json({
      success: false,
      isConfigured: false,
      shop,
      message: "Shopify integration requires configuration in AI Studio Secrets or environment settings.",
      requiredVars: ["SHOPIFY_API_KEY", "SHOPIFY_API_SECRET"],
    });
  }

  const host = req.get("host") || "localhost:3000";
  const protocol = req.protocol === "https" || req.headers["x-forwarded-proto"] === "https" ? "https" : "http";
  const baseUrl = process.env.APP_URL || `${protocol}://${host}`;
  const redirectUri = `${baseUrl}/api/shopify/auth/callback`;
  const state = Buffer.from(JSON.stringify({ userId: user.id, timestamp: Date.now() })).toString("base64");

  const authUrl = `https://${shop}/admin/oauth/authorize?client_id=${apiKey}&scope=${REQUIRED_SCOPES}&redirect_uri=${encodeURIComponent(redirectUri)}&state=${state}`;

  return res.json({
    success: true,
    isConfigured: true,
    authUrl,
    shop,
  });
});

// 3. Shopify OAuth Callback Handler
app.get("/api/shopify/auth/callback", async (req, res) => {
  const { code, shop, state } = req.query as Record<string, string>;

  if (!code || !shop) {
    return res.status(400).send("Missing code or shop query parameters from Shopify callback.");
  }

  const cleanShop = shop.replace(/^https?:\/\//, "").replace(/\/$/, "");

  let userId: string | null = null;
  if (state) {
    try {
      const decoded = JSON.parse(Buffer.from(state, "base64").toString("utf-8"));
      userId = decoded.userId;
    } catch (e) {
      console.warn("[Shopify OAuth] Could not parse state token");
    }
  }

  // Verify HMAC if secret is present
  const secret = process.env.SHOPIFY_API_SECRET;
  if (secret && !verifyShopifyHmac(req.query, secret)) {
    return res.status(400).send("HMAC validation failed for Shopify authorization.");
  }

  let accessToken = "demo_access_token";

  // Exchange authorization code for access token if API keys are configured
  if (process.env.SHOPIFY_API_KEY && process.env.SHOPIFY_API_SECRET) {
    try {
      const tokenUrl = `https://${cleanShop}/admin/oauth/access_token`;
      const tokenRes = await fetch(tokenUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          client_id: process.env.SHOPIFY_API_KEY,
          client_secret: process.env.SHOPIFY_API_SECRET,
          code,
        }),
      });

      if (tokenRes.ok) {
        const tokenData = await tokenRes.json();
        accessToken = tokenData.access_token || accessToken;
      } else {
        console.warn("[Shopify OAuth] Access token exchange returned non-ok status:", tokenRes.status);
      }
    } catch (err: any) {
      console.error("[Shopify OAuth] Error exchanging access token:", err.message);
    }
  }

  // Fetch shop details via GraphQL
  const shopInfo = await shopifyGetShop(cleanShop, accessToken);

  if (userId) {
    updateShopifyConnection(userId, {
      shopDomain: cleanShop,
      accessToken,
      status: "connected",
      connectedAt: new Date().toISOString(),
      shopName: shopInfo.name,
      productCount: shopInfo.productCount,
      scope: REQUIRED_SCOPES,
    });
  }

  // Send message to parent window and close popup
  return res.send(`
    <!DOCTYPE html>
    <html>
      <head><title>Shopify Authorization Successful</title></head>
      <body style="background: #09090b; color: #fff; font-family: sans-serif; display: flex; align-items: center; justify-content: center; height: 100vh; margin: 0;">
        <div style="text-align: center; padding: 24px; border: 1px solid rgba(255,255,255,0.1); border-radius: 20px; background: #18181b;">
          <h2 style="color: #10b981; margin-bottom: 8px;">Shopify Connected ✓</h2>
          <p style="color: #a1a1aa; font-size: 14px;">Store <strong>${cleanShop}</strong> authorized successfully.</p>
          <p style="color: #71717a; font-size: 12px; margin-top: 16px;">This window will close automatically...</p>
        </div>
        <script>
          try {
            if (window.opener) {
              window.opener.postMessage({
                type: 'SHOPIFY_AUTH_SUCCESS',
                shop: '${cleanShop}'
              }, '*');
              setTimeout(function() { window.close(); }, 1200);
            } else {
              window.location.href = '/';
            }
          } catch(e) {
            window.close();
          }
        </script>
      </body>
    </html>
  `);
});

// 4. Manual / Sandbox / Developer Connect Route
app.post("/api/shopify/connect-manual", async (req: AuthenticatedRequest, res) => {
  const user = req.user;
  if (!user) {
    return res.status(401).json({ success: false, error: "User authentication required." });
  }

  const { shopDomain } = req.body;
  if (!shopDomain) {
    return res.status(400).json({ success: false, error: "Shop domain is required." });
  }

  let cleanShop = shopDomain.replace(/^https?:\/\//, "").replace(/\/$/, "").trim();
  if (!cleanShop.includes(".")) {
    cleanShop = `${cleanShop}.myshopify.com`;
  }

  const shopInfo = await shopifyGetShop(cleanShop, "demo_access_token");

  updateShopifyConnection(user.id, {
    shopDomain: cleanShop,
    accessToken: "demo_access_token",
    status: "connected",
    connectedAt: new Date().toISOString(),
    shopName: shopInfo.name,
    productCount: shopInfo.productCount,
    lastSyncedAt: new Date().toISOString(),
    scope: REQUIRED_SCOPES,
  });

  return res.json({
    success: true,
    connection: {
      shopDomain: cleanShop,
      shopName: shopInfo.name,
      productCount: shopInfo.productCount,
      connectedAt: new Date().toISOString(),
      status: "connected",
    },
  });
});

// 5. Disconnect Shopify Connection
app.post("/api/shopify/disconnect", (req: AuthenticatedRequest, res) => {
  const user = req.user;
  if (!user) {
    return res.status(401).json({ success: false, error: "User authentication required." });
  }

  disconnectShopify(user.id);

  return res.json({
    success: true,
    message: "Shopify store disconnected successfully. Generated products and store data remain safe.",
  });
});

// 6. Get Connected Shop Info
app.get("/api/shopify/shop-info", async (req: AuthenticatedRequest, res) => {
  const user = req.user;
  if (!user) {
    return res.status(401).json({ success: false, error: "User authentication required." });
  }

  const conn = user.shopifyConnection;
  if (!conn || conn.status !== "connected") {
    return res.status(400).json({ success: false, error: "No active Shopify store connected." });
  }

  try {
    const shopInfo = await shopifyGetShop(conn.shopDomain, conn.accessToken);
    return res.json({ success: true, shopInfo });
  } catch (err: any) {
    return res.status(500).json({ success: false, error: err.message || "Failed to fetch shop information." });
  }
});

// 7. Get / Import Catalog Products from Shopify
app.post("/api/shopify/import-products", async (req: AuthenticatedRequest, res) => {
  const user = req.user;
  if (!user) {
    return res.status(401).json({ success: false, error: "User authentication required." });
  }

  const conn = user.shopifyConnection;
  if (!conn || conn.status !== "connected") {
    return res.status(400).json({ success: false, error: "Shopify store must be connected before importing products." });
  }

  try {
    const products = await shopifyGetProducts(conn.shopDomain, conn.accessToken);
    return res.json({
      success: true,
      productsCount: products.length,
      products,
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, error: err.message || "Failed to import products from Shopify." });
  }
});

// 8. PUBLISH PRODUCTS TO SHOPIFY
app.post("/api/shopify/publish-products", async (req: AuthenticatedRequest, res) => {
  const user = req.user;
  if (!user) {
    return res.status(401).json({ success: false, error: "User authentication required." });
  }

  // Verify plan server-side
  if (user.plan === "free") {
    return res.status(403).json({
      success: false,
      code: "PLAN_REQUIRED",
      error: "Shopify publishing is available on your current plan after upgrading. Please upgrade to STARTER, PRO, or BUSINESS plan.",
    });
  }

  const conn = user.shopifyConnection;
  if (!conn || conn.status !== "connected") {
    return res.status(400).json({
      success: false,
      code: "NOT_CONNECTED",
      error: "Please connect your Shopify store before publishing.",
    });
  }

  const { products } = req.body;
  if (!Array.isArray(products) || products.length === 0) {
    return res.status(400).json({ success: false, error: "No products provided for publication." });
  }

  const results: Array<{
    id: string;
    name: string;
    status: "PUBLISHED" | "UPDATED" | "ERROR";
    shopifyProductId?: string;
    error?: string;
  }> = [];

  let publishedCount = 0;
  let updatedCount = 0;
  let failedCount = 0;

  for (const prod of products) {
    try {
      if (prod.shopify_product_id) {
        // UPDATE existing product
        const updated = await shopifyUpdateProduct(
          conn.shopDomain,
          conn.accessToken || "demo_access_token",
          prod.shopify_product_id,
          {
            title: prod.name,
            description: prod.description || "",
            category: prod.category || "General",
            tags: prod.tags || [],
            price: Number(prod.price) || 0,
            compareAtPrice: prod.compareAtPrice ? Number(prod.compareAtPrice) : undefined,
            sku: prod.sku,
            inventory: prod.inventory,
          }
        );
        updatedCount++;
        results.push({
          id: prod.id,
          name: prod.name,
          status: "UPDATED",
          shopifyProductId: updated.shopifyProductId,
        });
      } else {
        // CREATE new product
        const created = await shopifyCreateProduct(
          conn.shopDomain,
          conn.accessToken || "demo_access_token",
          {
            title: prod.name,
            description: prod.description || "",
            category: prod.category || "General",
            tags: prod.tags || [],
            price: Number(prod.price) || 0,
            compareAtPrice: prod.compareAtPrice ? Number(prod.compareAtPrice) : undefined,
            sku: prod.sku,
            inventory: prod.inventory,
            imageUrl: prod.image,
            images: prod.images || (prod.image ? [prod.image] : []),
          }
        );
        publishedCount++;
        results.push({
          id: prod.id,
          name: prod.name,
          status: "PUBLISHED",
          shopifyProductId: created.shopifyProductId,
        });
      }
    } catch (err: any) {
      failedCount++;
      results.push({
        id: prod.id,
        name: prod.name,
        status: "ERROR",
        error: err.message || "Failed to publish product to Shopify.",
      });
    }
  }

  // Update last synced date for user
  updateShopifyConnection(user.id, {
    ...conn,
    lastSyncedAt: new Date().toISOString(),
  });

  return res.json({
    success: true,
    publishedCount,
    updatedCount,
    failedCount,
    totalProcessed: products.length,
    results,
    shopDomain: conn.shopDomain,
  });
});

// 9. SHOPIFY UNINSTALLED & WEBHOOK HANDLERS
app.post("/api/shopify/webhooks/app-uninstalled", (req, res) => {
  const shopDomain = req.headers["x-shopify-shop-domain"] as string;
  if (shopDomain) {
    const user = getUserByShopDomain(shopDomain);
    if (user) {
      disconnectShopify(user.id);
      console.log(`[Shopify Webhook] Marked shop ${shopDomain} as disconnected for user ${user.id}`);
    }
  }
  return res.status(200).send("Webhook received");
});

// Category & keyword based high quality Unsplash product photography helper
function getProductImageUrl(category?: string, name?: string, imagePrompt?: string, existingImage?: string): string {
  if (existingImage && existingImage.startsWith("http") && !existingImage.includes("placeholder")) {
    return existingImage;
  }

  const query = `${name || ""} ${category || ""} ${imagePrompt || ""}`.toLowerCase();

  if (query.includes("watch") || query.includes("timepiece") || query.includes("chronograph")) {
    return "https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=800&auto=format&fit=crop";
  }
  if (query.includes("shoe") || query.includes("sneaker") || query.includes("boot") || query.includes("footwear")) {
    return "https://images.unsplash.com/photo-1542291026-7eec264c27ff?q=80&w=800&auto=format&fit=crop";
  }
  if (query.includes("headphone") || query.includes("audio") || query.includes("speaker") || query.includes("earbud")) {
    return "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=800&auto=format&fit=crop";
  }
  if (query.includes("hoodie") || query.includes("jacket") || query.includes("shirt") || query.includes("apparel") || query.includes("clothing") || query.includes("streetwear")) {
    return "https://images.unsplash.com/photo-1551028719-00167b16eac5?q=80&w=800&auto=format&fit=crop";
  }
  if (query.includes("beauty") || query.includes("skin") || query.includes("serum") || query.includes("lotion") || query.includes("cosmetic")) {
    return "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?q=80&w=800&auto=format&fit=crop";
  }
  if (query.includes("ring") || query.includes("jewelry") || query.includes("necklace") || query.includes("gold") || query.includes("diamond")) {
    return "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?q=80&w=800&auto=format&fit=crop";
  }
  if (query.includes("coffee") || query.includes("drink") || query.includes("tea") || query.includes("beverage")) {
    return "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?q=80&w=800&auto=format&fit=crop";
  }
  if (query.includes("camera") || query.includes("tech") || query.includes("phone") || query.includes("gadget")) {
    return "https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?q=80&w=800&auto=format&fit=crop";
  }

  return "https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=800&auto=format&fit=crop";
}

// Normalizer ensuring valid and complete StoreConfig structure
function normalizeStoreConfig(raw: any, defaultStoreName: string = "StoreAI Brand"): any {
  const storeName = raw.store?.name || defaultStoreName;

  const store = {
    name: storeName,
    description: raw.store?.description || `High performance e-commerce store for ${storeName}.`,
    industry: raw.store?.industry || "Retail",
    targetAudience: raw.store?.targetAudience || "Modern consumers",
  };

  const brand = {
    style: raw.brand?.style || "Modern",
    primaryColor: raw.brand?.primaryColor || "#10B981",
    secondaryColor: raw.brand?.secondaryColor || "#1E293B",
    backgroundColor: raw.brand?.backgroundColor || "#09090B",
    textColor: raw.brand?.textColor || "#FAFAFA",
    fontStyle: raw.brand?.fontStyle || "Inter",
    borderRadius: raw.brand?.borderRadius || "md",
    buttonStyle: raw.brand?.buttonStyle || "solid",
  };

  const navigation = Array.isArray(raw.navigation) && raw.navigation.length > 0
    ? raw.navigation
    : [
        { label: "Shop", href: "#products" },
        { label: "About Us", href: "#about" },
        { label: "Reviews", href: "#reviews" },
        { label: "FAQ", href: "#faq" },
      ];

  const hero = {
    title: raw.hero?.title || "Engineered For Distinction.",
    subtitle: raw.hero?.subtitle || "Discover tailored craftsmanship built without compromise.",
    buttonText: raw.hero?.buttonText || "Shop Collection",
    secondaryButtonText: raw.hero?.secondaryButtonText || "Our Story",
    badge: raw.hero?.badge || "New Season Drop",
    backgroundImage: raw.hero?.backgroundImage || "https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=1200&auto=format&fit=crop",
  };

  const sections = Array.isArray(raw.sections) && raw.sections.length > 0
    ? raw.sections
    : [
        {
          id: "features",
          type: "features",
          title: "Crafted Without Compromise",
          subtitle: "Every detail engineered for performance and precision.",
          items: [
            { title: "Precision Design", description: "Meticulously crafted with premium materials.", icon: "Sparkles" },
            { title: "Insured Express Delivery", description: "Complimentary global shipping on all orders.", icon: "Truck" },
            { title: "5-Year Guarantee", description: "Full comprehensive warranty coverage included.", icon: "ShieldCheck" },
          ],
        },
        {
          id: "about",
          type: "about",
          title: "Our Heritage & Passion",
          content: `${storeName} was founded with a singular purpose: to deliver unparalleled quality directly to discerning purists worldwide.`,
        },
      ];

  const products = Array.isArray(raw.products)
    ? raw.products.map((p: any, idx: number) => {
        const priceNum = typeof p.price === "number" ? p.price : (parseFloat(p.price) || 89.99);
        const compareAt = typeof p.compareAtPrice === "number" ? p.compareAtPrice : (p.compareAtPrice ? parseFloat(p.compareAtPrice) : undefined);
        const sizes = Array.isArray(p.sizes) ? p.sizes : ["S", "M", "L", "XL"];
        const colors = Array.isArray(p.colors) ? p.colors : ["Black", "White"];
        const variants = Array.isArray(p.variants) && p.variants.length > 0 
          ? p.variants 
          : sizes.flatMap((s: string) => colors.map((c: string) => `${s} / ${c}`));

        const defaultImgUrl = getProductImageUrl(p.category, p.name, p.imagePrompt, p.image);
        const existingProductImages = Array.isArray(p.productImages) && p.productImages.length > 0
          ? p.productImages
          : [
              {
                id: `img-init-${idx + 1}`,
                url: p.image || defaultImgUrl,
                prompt: p.imagePrompt || `Professional studio photography of ${p.name}`,
                type: 'studio',
                createdAt: new Date().toISOString(),
                isMain: true,
              }
            ];

        const mainImgObj = existingProductImages.find((img: any) => img.isMain) || existingProductImages[0];
        const mainImgUrl = mainImgObj ? mainImgObj.url : (p.image || defaultImgUrl);
        const imgUrls = existingProductImages.map((img: any) => img.url);

        return {
          id: p.id || `prod-${Date.now()}-${idx + 1}`,
          name: p.name || `Product ${idx + 1}`,
          description: p.description || "Designed with premium quality materials.",
          price: priceNum,
          compareAtPrice: compareAt,
          category: p.category || "Signature Series",
          image: mainImgUrl,
          images: imgUrls,
          productImages: existingProductImages,
          badge: p.badge || (idx === 0 ? "Best Seller" : undefined),
          variants: variants,
          sizes: sizes,
          colors: colors,
          materials: Array.isArray(p.materials) ? p.materials : ["Cotton"],
          tags: Array.isArray(p.tags) ? p.tags : ["New"],
          sku: p.sku || `SKU-${idx + 101}`,
          inventory: typeof p.inventory === "number" ? p.inventory : (parseInt(p.inventory) || 30),
          gender: p.gender || "Unisex",
          status: p.status || "active",
          imagePrompt: p.imagePrompt || `Professional studio photo of ${p.name}`,
          isFeatured: p.isFeatured ?? true,
          inStock: p.inStock ?? true,
        };
      })
    : [];

  const testimonials = Array.isArray(raw.testimonials)
    ? raw.testimonials.map((t: any, idx: number) => ({
        id: t.id || `test-${idx + 1}`,
        author: t.author || "Verified Collector",
        role: t.role || "Verified Buyer",
        quote: t.quote || "Exceptional quality, fast delivery, and incredible craftsmanship.",
        rating: typeof t.rating === "number" ? t.rating : 5,
      }))
    : [];

  const faq = Array.isArray(raw.faq)
    ? raw.faq.map((item: any) => ({
        question: item.question || "What is the shipping timeframe?",
        answer: item.answer || "All orders ship via insured express shipping within 24 hours.",
      }))
    : [];

  const footerAbout = raw.footer?.about || raw.footer?.description || `High-performance e-commerce brand powered by StoreAI.`;

  const footer = {
    about: footerAbout,
    description: footerAbout,
    newsletterTitle: raw.footer?.newsletterTitle || "Join the Inner Circle",
    newsletterSubtitle: raw.footer?.newsletterSubtitle || "Subscribe for private drop notifications and 15% off.",
    copyright: raw.footer?.copyright || `© ${new Date().getFullYear()} ${storeName}. Powered by StoreAI.`,
    links: Array.isArray(raw.footer?.links) && raw.footer.links.length > 0
      ? raw.footer.links
      : [
          { label: "Privacy Policy", href: "#" },
          { label: "Terms of Service", href: "#" },
          { label: "Shipping Policy", href: "#" },
        ],
  };

  return {
    store,
    brand,
    navigation,
    hero,
    sections,
    products,
    testimonials,
    faq,
    footer,
  };
}

// Health Check API
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// AI Store Generation Endpoint
app.post("/api/generate-store", enforceUsageLimit("aiGenerations"), async (req: AuthenticatedRequest, res) => {
  try {
    const onboarding = req.body;
    console.log("[StoreAI Server] Generating store for:", onboarding.storeName || "New Store");

    const ai = getGeminiClient();

    const prompt = `
You are StoreAI, an elite e-commerce brand architect.
Your task is to generate a full, realistic, highly detailed e-commerce store configuration in valid JSON based on the user's requirements.

USER STORE REQUIREMENTS:
- Store Name: ${onboarding.storeName || "Auto-detected Brand"}
- Business Type / Selling: ${onboarding.whatYouSell || onboarding.businessType || "Custom goods"}
- Target Audience: ${onboarding.targetAudience || "Modern consumers"}
- Brand Style: ${onboarding.brandStyle || "Modern"}
- Primary Color Theme: ${onboarding.primaryColor || onboarding.colors || "#10B981"}
- Requested Products Count: ${onboarding.numberOfProducts || 4}
- Product Source: ${onboarding.productSource || "Generate products with AI"}
- Pages Required: ${JSON.stringify(onboarding.pagesRequired || onboarding.requestedPages || ["Home", "Shop", "About", "FAQ"])}
- Free-text Description / Notes: ${onboarding.description || "N/A"}

REQUIRED JSON STRUCTURE:
You MUST output JSON strictly matching this structure:
{
  "store": {
    "name": "${onboarding.storeName || 'Aura Atelier'}",
    "description": "Engaging brand bio",
    "industry": "E.g. Apparel, Luxury, Tech, Beauty, Home",
    "targetAudience": "${onboarding.targetAudience || 'Modern consumers'}"
  },
  "brand": {
    "style": "${onboarding.brandStyle || 'Modern'}",
    "primaryColor": "${onboarding.primaryColor || '#10B981'}",
    "secondaryColor": "#1E293B",
    "backgroundColor": "#09090B",
    "textColor": "#FAFAFA",
    "fontStyle": "Inter"
  },
  "navigation": [
    { "label": "Shop", "href": "#products" },
    { "label": "About Us", "href": "#about" },
    { "label": "Reviews", "href": "#reviews" },
    { "label": "FAQ", "href": "#faq" }
  ],
  "hero": {
    "title": "Catchy headline matching brand style",
    "subtitle": "Compelling value proposition",
    "buttonText": "Shop Collection"
  },
  "sections": [
    {
      "id": "features",
      "type": "features",
      "title": "Why Choose Us",
      "subtitle": "Uncompromising quality",
      "items": [
        { "title": "Feature 1", "description": "Description 1", "icon": "Sparkles" }
      ]
    }
  ],
  "products": [
    {
      "name": "Product Name",
      "description": "Detailed product description",
      "price": 89.99,
      "category": "Category Name",
      "imagePrompt": "Product description for image selection"
    }
  ],
  "testimonials": [
    {
      "author": "Customer Name",
      "role": "Verified Buyer",
      "quote": "Glowing review quote",
      "rating": 5
    }
  ],
  "faq": [
    { "question": "Question text?", "answer": "Detailed answer." }
  ],
  "footer": {
    "description": "Short brand footer summary",
    "links": [
      { "label": "Privacy Policy", "href": "#" }
    ]
  }
}

INSTRUCTIONS:
- Generate exactly ${onboarding.numberOfProducts || 4} distinct, realistic products tailored to what the store sells.
- Return ONLY valid JSON.
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        temperature: 0.7,
      },
    });

    let jsonText = response.text || "{}";
    jsonText = jsonText.replace(/^```json\s*/i, "").replace(/```$/, "").trim();

    const rawParsed = JSON.parse(jsonText);
    const storeConfig = normalizeStoreConfig(rawParsed, onboarding.storeName || "StoreAI Brand");

    trackUsageSuccess(req, "aiGenerations");
    return res.json({ success: true, storeConfig });
  } catch (error: any) {
    console.error("[StoreAI Server] Error generating store:", error);
    return res.status(500).json({
      success: false,
      error: error.message || "Failed to generate store configuration via Gemini.",
    });
  }
});

// AI Store Modification Endpoint (Supports /api/modify-store and /api/edit-store)
async function handleStoreModification(req: AuthenticatedRequest, res: express.Response) {
  try {
    const { currentStoreConfig, userMessage } = req.body;

    if (!currentStoreConfig || !userMessage) {
      return res.status(400).json({ success: false, error: "Missing currentStoreConfig or userMessage" });
    }

    console.log("[StoreAI Server] Modifying store with prompt:", userMessage);

    const ai = getGeminiClient();

    const prompt = `
You are StoreAI Engine, an AI e-commerce store architect.
The user wants to modify their e-commerce store layout and configuration.

CURRENT STORE CONFIGURATION:
${JSON.stringify(currentStoreConfig, null, 2)}

USER MODIFICATION REQUEST:
"${userMessage}"

INSTRUCTIONS FOR MODIFICATION:
1. Interpret the user request intelligently:
   - "Change colors to black and gold": Set brand.backgroundColor to "#0A0A0A" or "#000000", brand.primaryColor to "#D4AF37", brand.secondaryColor to "#1F1F1F", brand.textColor to "#FAFAFA".
   - "Make it more premium": Upgrade copy, change fontStyle to "Playfair Display" or "Montserrat", refine colors, add badges like "Bespoke" or "Limited Release".
   - "Add 6 products" / "Create 5 more products": Generate new high quality products matching the store category and append them to existing products.
   - "Increase all prices by 10%": Multiply every product's price by 1.10.
   - "Change all beige products to black": Change color entries, names, or descriptions containing "beige" to "black".
   - "Add XL to every clothing product": Add "XL" to sizes array for clothing items.
   - "Make the descriptions more premium": Elevate product description copy.
   - "Remove all products from the jewelry category": Filter out products with category "Jewelry".
   - "Create a professional image for this product" / "Show this hoodie on a model" / "Create a back view" / "Create a luxury lifestyle photo": Add/update product image prompts and images array for relevant products.
   - "Remove the FAQ": Set faq array to [].
   - "Add testimonials": Generate a set of realistic 5-star customer testimonials.
   - "Change hero title": Update hero.title to match user desire.
   - "Make it more minimalist": Set fontStyle to "Inter", simplify copy, set borderRadius to "sm".
2. Keep all unchanged elements intact. Maintain full product fields (id, name, description, price, compareAtPrice, category, sizes, colors, materials, tags, sku, inventory, gender, status, imagePrompt, productImages).
3. Return ONLY a valid JSON object with EXACTLY two top-level keys:
{
  "explanation": "A concise 1-2 sentence description of what changed.",
  "updatedStoreConfig": { ... full updated StoreConfig JSON ... }
}
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        temperature: 0.5,
      },
    });

    let jsonText = response.text || "{}";
    jsonText = jsonText.replace(/^```json\s*/i, "").replace(/```$/, "").trim();

    const result = JSON.parse(jsonText);
    const updatedNormalized = normalizeStoreConfig(
      result.updatedStoreConfig || currentStoreConfig,
      currentStoreConfig.store?.name || "StoreAI Brand"
    );

    trackUsageSuccess(req, "aiGenerations");

    return res.json({
      success: true,
      explanation: result.explanation || "Updated store layout according to your request.",
      updatedStoreConfig: updatedNormalized,
    });
  } catch (error: any) {
    console.error("[StoreAI Server] Error modifying store:", error);
    return res.status(500).json({
      success: false,
      error: error.message || "Failed to process store modification request.",
    });
  }
}

app.post("/api/modify-store", enforceUsageLimit("aiGenerations"), handleStoreModification);
app.post("/api/edit-store", enforceUsageLimit("aiGenerations"), handleStoreModification);

// Dedicated AI Product Generation Endpoint
app.post("/api/generate-products", enforceUsageLimit("productGenerations"), async (req: AuthenticatedRequest, res) => {
  try {
    const { count = 6, category = "Clothing", instructions = "", storeName = "StoreAI Brand" } = req.body;
    console.log(`[StoreAI Server] Generating ${count} products for category "${category}" with instructions: "${instructions}"`);

    const ai = getGeminiClient();

    const prompt = `
You are StoreAI Product Architect.
Generate exactly ${count} original fictional e-commerce products in valid JSON for a brand named "${storeName}".
Focus Category: ${category}
User Custom Instructions: "${instructions || "High quality products matching modern aesthetic."}"

REQUIRED RETURN JSON SCHEMA:
{
  "products": [
    {
      "name": "Oversized Essential Hoodie",
      "description": "Heavyweight 480gsm organic French terry cotton with relaxed drop-shoulder fit.",
      "price": 89.99,
      "compareAtPrice": 120.00,
      "category": "${category}",
      "tags": ["Streetwear", "Minimalist"],
      "materials": ["Organic Cotton"],
      "gender": "Women",
      "sizes": ["XS", "S", "M", "L", "XL"],
      "colors": ["Black", "Beige", "Charcoal"],
      "inventory": 50,
      "sku": "SWR-001",
      "status": "active",
      "imagePrompt": "Professional studio product photography of a premium oversized beige women's hoodie, front view, clean white background, realistic fashion photography."
    }
  ]
}

STRICT CONSTRAINTS:
1. Return strictly valid JSON with top-level key "products".
2. Never invent real trademarked brands.
3. Every product MUST include a detailed "imagePrompt" describing professional studio photography.
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        temperature: 0.7,
      },
    });

    let jsonText = response.text || "{}";
    jsonText = jsonText.replace(/^```json\s*/i, "").replace(/```$/, "").trim();

    const parsed = JSON.parse(jsonText);
    const rawProducts = Array.isArray(parsed.products) ? parsed.products : [];

    const products = rawProducts.map((p: any, idx: number) => {
      const priceNum = typeof p.price === "number" ? p.price : (parseFloat(p.price) || 89.99);
      const compareAt = typeof p.compareAtPrice === "number" ? p.compareAtPrice : (p.compareAtPrice ? parseFloat(p.compareAtPrice) : undefined);
      const sizes = Array.isArray(p.sizes) ? p.sizes : ["S", "M", "L", "XL"];
      const colors = Array.isArray(p.colors) ? p.colors : ["Black", "White"];
      const imagePromptStr = p.imagePrompt || `Professional studio photo of ${p.name}`;
      const imgUrl = getProductImageUrl(p.category || category, p.name, imagePromptStr, p.image);

      return {
        id: `prod-ai-${Date.now()}-${idx + 1}`,
        name: p.name || `Product ${idx + 1}`,
        description: p.description || "Created with AI precision and fine materials.",
        price: priceNum,
        compareAtPrice: compareAt,
        category: p.category || category,
        image: imgUrl,
        images: [imgUrl],
        badge: idx === 0 ? "New Drop" : undefined,
        variants: sizes.flatMap((s: string) => colors.map((c: string) => `${s} / ${c}`)),
        sizes: sizes,
        colors: colors,
        materials: Array.isArray(p.materials) ? p.materials : ["Premium Blend"],
        tags: Array.isArray(p.tags) ? p.tags : ["Featured"],
        sku: p.sku || `SKU-${Date.now().toString().slice(-4)}-${idx + 1}`,
        inventory: typeof p.inventory === "number" ? p.inventory : 45,
        gender: p.gender || "Unisex",
        status: p.status || "active",
        imagePrompt: imagePromptStr,
        isFeatured: true,
        inStock: true,
      };
    });

    trackUsageSuccess(req, "productGenerations");
    return res.json({ success: true, products });
  } catch (error: any) {
    console.error("[StoreAI Server] Error generating products:", error);
    return res.status(500).json({
      success: false,
      error: error.message || "Failed to generate products via AI.",
    });
  }
});

// Dedicated AI Product Image Generation Endpoint
app.post("/api/generate-product-image", enforceUsageLimit("imageGenerations"), async (req: AuthenticatedRequest, res) => {
  try {
    const { product, imageType = "studio", background = "White studio", customBackground = "", userInstructions = "" } = req.body;

    if (!product || !product.name) {
      return res.status(400).json({ success: false, error: "Product information is required." });
    }

    console.log(`[StoreAI Server] Image request for product "${product.name}" (${imageType}, ${background})`);

    const ai = getGeminiClient();

    // IMAGE PROMPT ENGINE: Build professional image prompt
    const genderStr = product.gender ? `for ${product.gender}` : "unisex";
    const colorsStr = Array.isArray(product.colors) && product.colors.length > 0 ? product.colors.join(", ") : "as designed";
    const materialsStr = Array.isArray(product.materials) && product.materials.length > 0 ? product.materials.join(", ") : "premium material";
    const bgStr = background === "Custom" ? customBackground : background;

    const generatedPrompt = `Professional commercial fashion photography of a fictional ${genderStr} ${product.name}, ${product.category} category. Color: ${colorsStr}. Material: ${materialsStr}. Description & style: ${product.description || "minimalist apparel"}. Image type: ${imageType}. Background setting: ${bgStr}. ${userInstructions ? `User instructions: ${userInstructions}.` : ""} High-end e-commerce photography, soft studio lighting, sharp realistic product details, 8k resolution.`;

    console.log(`[StoreAI Image Prompt Engine Generated]: "${generatedPrompt}"`);

    let generatedImageUrl: string | null = null;
    const modelUsed = "gemini-3.1-flash-lite-image";

    try {
      const response = await ai.models.generateContent({
        model: modelUsed,
        contents: generatedPrompt,
        config: {
          imageConfig: {
            aspectRatio: "1:1",
          },
        },
      });

      const candidates = response.candidates;
      if (candidates && candidates[0]?.content?.parts) {
        for (const part of candidates[0].content.parts) {
          if (part.inlineData && part.inlineData.data) {
            const mimeType = part.inlineData.mimeType || "image/png";
            generatedImageUrl = `data:${mimeType};base64,${part.inlineData.data}`;
            break;
          }
        }
      }
    } catch (genErr: any) {
      console.warn(`[StoreAI Server] Image model (${modelUsed}) notice:`, genErr.message || genErr);
    }

    if (generatedImageUrl) {
      const newImage = {
        id: `img-${Date.now()}`,
        url: generatedImageUrl,
        prompt: generatedPrompt,
        type: imageType,
        createdAt: new Date().toISOString(),
        isMain: false,
      };

      trackUsageSuccess(req, "imageGenerations");

      return res.json({
        success: true,
        image: newImage,
        promptUsed: generatedPrompt,
        modelUsed,
      });
    } else {
      // Per instructions: Do NOT fake successful generation and do NOT create fake URLs if unavailable.
      return res.status(400).json({
        success: false,
        error: "Image generation is not currently configured in this environment. To enable real-time AI product rendering, configure an active Gemini API key with paid image model capabilities (gemini-3.1-flash-lite-image or gemini-3.1-flash-image).",
        promptUsed: generatedPrompt,
        modelRequired: "gemini-3.1-flash-lite-image or gemini-3.1-flash-image",
      });
    }
  } catch (error: any) {
    console.error("[StoreAI Server] Error generating product image:", error);
    return res.status(500).json({
      success: false,
      error: error.message || "Failed to generate product image.",
    });
  }
});

// Vite & Static file serving
async function setupServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[StoreAI] Server running on http://0.0.0.0:${PORT}`);
  });
}

setupServer();

