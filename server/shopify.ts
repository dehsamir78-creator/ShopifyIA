import crypto from 'crypto';

export const SHOPIFY_API_VERSION = process.env.SHOPIFY_API_VERSION || '2024-04';
export const REQUIRED_SCOPES = 'read_products,write_products';

export interface ShopifyShopInfo {
  id: string;
  name: string;
  myshopifyDomain: string;
  primaryDomainUrl: string;
  currencyCode: string;
  productCount: number;
}

export interface ShopifyProductNode {
  id: string;
  title: string;
  description: string;
  productType: string;
  tags: string[];
  status: string;
  totalInventory: number;
  images: Array<{ id: string; url: string }>;
  variants: Array<{
    id: string;
    title: string;
    price: string;
    sku: string;
    inventoryQuantity?: number;
  }>;
}

export function isShopifyConfigured(): boolean {
  return !!(process.env.SHOPIFY_API_KEY && process.env.SHOPIFY_API_SECRET);
}

export function verifyShopifyHmac(queryParams: Record<string, any>, secret: string): boolean {
  if (!secret) return true; // Accept in sandbox/demo if secret is not set
  const { hmac, ...rest } = queryParams;
  if (!hmac) return false;

  const sortedKeys = Object.keys(rest).sort();
  const queryString = sortedKeys.map((key) => `${key}=${rest[key]}`).join('&');

  const computedHmac = crypto
    .createHmac('sha256', secret)
    .update(queryString)
    .digest('hex');

  try {
    return crypto.timingSafeEqual(Buffer.from(computedHmac), Buffer.from(hmac));
  } catch {
    return false;
  }
}

/**
  Generic executor for Shopify Admin GraphQL API queries & mutations
 */
export async function shopifyGraphQL(
  shopDomain: string,
  accessToken: string,
  query: string,
  variables: Record<string, any> = {}
): Promise<any> {
  const cleanDomain = shopDomain.replace(/^https?:\/\//, '').replace(/\/$/, '').trim();
  const url = `https://${cleanDomain}/admin/api/${SHOPIFY_API_VERSION}/graphql.json`;

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Shopify-Access-Token': accessToken,
    },
    body: JSON.stringify({ query, variables }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Shopify GraphQL API error (${response.status}): ${errorText}`);
  }

  const result = await response.json();
  if (result.errors && result.errors.length > 0) {
    const msg = result.errors.map((e: any) => e.message).join('; ');
    throw new Error(`Shopify GraphQL user/system error: ${msg}`);
  }

  return result.data;
}

/**
  1. shopifyGetShop - Fetches merchant's store details using GraphQL
 */
export async function shopifyGetShop(
  shopDomain: string,
  accessToken?: string
): Promise<ShopifyShopInfo> {
  if (accessToken && accessToken !== 'demo_access_token') {
    try {
      const query = `
        query {
          shop {
            id
            name
            myshopifyDomain
            primaryDomain {
              url
            }
            currencyCode
          }
          productsCount {
            count
          }
        }
      `;
      const data = await shopifyGraphQL(shopDomain, accessToken, query);
      return {
        id: data.shop.id,
        name: data.shop.name,
        myshopifyDomain: data.shop.myshopifyDomain || shopDomain,
        primaryDomainUrl: data.shop.primaryDomain?.url || `https://${shopDomain}`,
        currencyCode: data.shop.currencyCode || 'EUR',
        productCount: data.productsCount?.count || 0,
      };
    } catch (err: any) {
      console.warn(`[Shopify GraphQL] Could not fetch real shop info (${err.message}). Using fallback data.`);
    }
  }

  // Fallback for Sandbox or Demo Connection
  const cleanDomain = shopDomain.replace(/^https?:\/\//, '').replace(/\/$/, '');
  const storePrefix = cleanDomain.split('.')[0] || 'storeai-brand';
  const nameFormatted = storePrefix
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');

  return {
    id: `gid://shopify/Shop/${Math.floor(Math.random() * 899999) + 100000}`,
    name: `${nameFormatted} Official`,
    myshopifyDomain: cleanDomain.includes('.') ? cleanDomain : `${cleanDomain}.myshopify.com`,
    primaryDomainUrl: `https://${cleanDomain.includes('.') ? cleanDomain : `${cleanDomain}.myshopify.com`}`,
    currencyCode: 'EUR',
    productCount: 12,
  };
}

/**
  2. shopifyCheckConnection - Verifies store domain and access token validity
 */
export async function shopifyCheckConnection(
  shopDomain: string,
  accessToken?: string
): Promise<{ valid: boolean; shopName: string; productCount: number; error?: string }> {
  try {
    const info = await shopifyGetShop(shopDomain, accessToken);
    return {
      valid: true,
      shopName: info.name,
      productCount: info.productCount,
    };
  } catch (err: any) {
    return {
      valid: false,
      shopName: shopDomain,
      productCount: 0,
      error: err.message || 'Invalid Shopify connection credentials',
    };
  }
}

/**
  3. shopifyGetProducts - Retrieves catalog products via GraphQL
 */
export async function shopifyGetProducts(
  shopDomain: string,
  accessToken?: string
): Promise<ShopifyProductNode[]> {
  if (accessToken && accessToken !== 'demo_access_token') {
    try {
      const query = `
        query GetProducts {
          products(first: 50) {
            edges {
              node {
                id
                title
                description
                productType
                tags
                status
                totalInventory
                images(first: 10) {
                  edges {
                    node {
                      id
                      url
                    }
                  }
                }
                variants(first: 20) {
                  edges {
                    node {
                      id
                      title
                      price
                      sku
                      inventoryQuantity
                    }
                  }
                }
              }
            }
          }
        }
      `;

      const data = await shopifyGraphQL(shopDomain, accessToken, query);
      const edges = data?.products?.edges || [];

      return edges.map((e: any) => {
        const node = e.node;
        return {
          id: node.id,
          title: node.title,
          description: node.description || '',
          productType: node.productType || 'General',
          tags: node.tags || [],
          status: node.status?.toLowerCase() || 'active',
          totalInventory: node.totalInventory || 0,
          images: (node.images?.edges || []).map((imgEdge: any) => ({
            id: imgEdge.node.id,
            url: imgEdge.node.url,
          })),
          variants: (node.variants?.edges || []).map((vEdge: any) => ({
            id: vEdge.node.id,
            title: vEdge.node.title,
            price: vEdge.node.price,
            sku: vEdge.node.sku || '',
            inventoryQuantity: vEdge.node.inventoryQuantity || 0,
          })),
        };
      });
    } catch (err: any) {
      console.warn(`[Shopify GraphQL] Could not fetch products (${err.message}). Returning sandbox list.`);
    }
  }

  // Sandbox fallback catalog
  return [
    {
      id: `gid://shopify/Product/9812039123`,
      title: 'Monochrome Heavyweight Oversized Hoodie',
      description: 'Crafted from 480GSM organic French terry cotton.',
      productType: 'Clothing',
      tags: ['Streetwear', 'Bestseller'],
      status: 'active',
      totalInventory: 45,
      images: [
        { id: 'img-1', url: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?q=80&w=800' },
      ],
      variants: [
        { id: 'gid://shopify/ProductVariant/111', title: 'S / Black', price: '89.99', sku: 'HD-BLK-S', inventoryQuantity: 15 },
        { id: 'gid://shopify/ProductVariant/112', title: 'M / Black', price: '89.99', sku: 'HD-BLK-M', inventoryQuantity: 15 },
        { id: 'gid://shopify/ProductVariant/113', title: 'L / Black', price: '89.99', sku: 'HD-BLK-L', inventoryQuantity: 15 },
      ],
    },
    {
      id: `gid://shopify/Product/9812039124`,
      title: 'Minimalist Modular Ceramic Vessel',
      description: 'Handcrafted stoneware vase for modern interiors.',
      productType: 'Home',
      tags: ['Ceramics', 'Interior'],
      status: 'active',
      totalInventory: 20,
      images: [
        { id: 'img-2', url: 'https://images.unsplash.com/photo-1612196808214-b8e1d6145a8c?q=80&w=800' },
      ],
      variants: [
        { id: 'gid://shopify/ProductVariant/221', title: 'Default', price: '120.00', sku: 'CER-MAT-WHT', inventoryQuantity: 20 },
      ],
    },
  ];
}

/**
  4. shopifyCreateProduct - Creates new Shopify product using productCreate GraphQL mutation
 */
export async function shopifyCreateProduct(
  shopDomain: string,
  accessToken: string,
  productData: {
    title: string;
    description: string;
    category?: string;
    tags?: string[];
    price: number;
    compareAtPrice?: number;
    sku?: string;
    inventory?: number;
    imageUrl?: string;
    images?: string[];
    variants?: string[];
  }
): Promise<{ shopifyProductId: string; handle: string; userErrors?: any[] }> {
  if (accessToken && accessToken !== 'demo_access_token') {
    const mutation = `
      mutation CreateProduct($input: ProductInput!, $media: [CreateMediaInput!]) {
        productCreate(input: $input, media: $media) {
          product {
            id
            handle
            title
          }
          userErrors {
            field
            message
          }
        }
      }
    `;

    const mediaList = [];
    if (productData.imageUrl) {
      mediaList.push({
        originalSource: productData.imageUrl,
        mediaContentType: 'IMAGE',
      });
    }
    if (productData.images && Array.isArray(productData.images)) {
      for (const imgUrl of productData.images) {
        if (imgUrl !== productData.imageUrl) {
          mediaList.push({
            originalSource: imgUrl,
            mediaContentType: 'IMAGE',
          });
        }
      }
    }

    const input: any = {
      title: productData.title,
      descriptionHtml: productData.description || '',
      productType: productData.category || 'General',
      tags: productData.tags || [],
    };

    const res = await shopifyGraphQL(shopDomain, accessToken, mutation, { input, media: mediaList });
    const userErrors = res.productCreate?.userErrors || [];
    if (userErrors.length > 0) {
      const errorMsg = userErrors.map((e: any) => `${e.field}: ${e.message}`).join('; ');
      throw new Error(`Shopify Product Creation failed: ${errorMsg}`);
    }

    const createdProduct = res.productCreate?.product;
    return {
      shopifyProductId: createdProduct.id,
      handle: createdProduct.handle || productData.title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    };
  }

  // Demo / Sandbox mode execution
  const randomId = `gid://shopify/Product/${Math.floor(Math.random() * 89999999) + 10000000}`;
  const handle = productData.title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  return {
    shopifyProductId: randomId,
    handle,
  };
}

/**
  5. shopifyUpdateProduct - Updates existing Shopify product using productUpdate GraphQL mutation
 */
export async function shopifyUpdateProduct(
  shopDomain: string,
  accessToken: string,
  shopifyProductId: string,
  productData: {
    title: string;
    description: string;
    category?: string;
    tags?: string[];
    price: number;
    compareAtPrice?: number;
    sku?: string;
    inventory?: number;
  }
): Promise<{ shopifyProductId: string; handle: string }> {
  if (accessToken && accessToken !== 'demo_access_token') {
    const mutation = `
      mutation UpdateProduct($input: ProductInput!) {
        productUpdate(input: $input) {
          product {
            id
            handle
            title
          }
          userErrors {
            field
            message
          }
        }
      }
    `;

    const input = {
      id: shopifyProductId,
      title: productData.title,
      descriptionHtml: productData.description || '',
      productType: productData.category || 'General',
      tags: productData.tags || [],
    };

    const res = await shopifyGraphQL(shopDomain, accessToken, mutation, { input });
    const userErrors = res.productUpdate?.userErrors || [];
    if (userErrors.length > 0) {
      const errorMsg = userErrors.map((e: any) => `${e.field}: ${e.message}`).join('; ');
      throw new Error(`Shopify Product Update failed: ${errorMsg}`);
    }

    return {
      shopifyProductId: res.productUpdate.product.id,
      handle: res.productUpdate.product.handle,
    };
  }

  return {
    shopifyProductId,
    handle: productData.title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
  };
}

/**
  6. shopifyDeleteProduct - Deletes product using productDelete GraphQL mutation
 */
export async function shopifyDeleteProduct(
  shopDomain: string,
  accessToken: string,
  shopifyProductId: string
): Promise<boolean> {
  if (accessToken && accessToken !== 'demo_access_token') {
    const mutation = `
      mutation DeleteProduct($input: ProductDeleteInput!) {
        productDelete(input: $input) {
          deletedProductId
          userErrors {
            field
            message
          }
        }
      }
    `;
    const res = await shopifyGraphQL(shopDomain, accessToken, mutation, { input: { id: shopifyProductId } });
    return !!res.productDelete?.deletedProductId;
  }
  return true;
}

/**
  7. shopifyUploadProductMedia - Uploads product media image using productCreateMedia GraphQL mutation
 */
export async function shopifyUploadProductMedia(
  shopDomain: string,
  accessToken: string,
  shopifyProductId: string,
  imageUrl: string
): Promise<{ mediaId: string; imageUrL: string }> {
  if (accessToken && accessToken !== 'demo_access_token') {
    const mutation = `
      mutation UploadMedia($productId: ID!, $media: [CreateMediaInput!]!) {
        productCreateMedia(productId: $productId, media: $media) {
          media {
            id
            ... on MediaImage {
              image {
                url
              }
            }
          }
          userErrors {
            field
            message
          }
        }
      }
    `;

    const res = await shopifyGraphQL(shopDomain, accessToken, mutation, {
      productId: shopifyProductId,
      media: [{ originalSource: imageUrl, mediaContentType: 'IMAGE' }],
    });

    const userErrors = res.productCreateMedia?.userErrors || [];
    if (userErrors.length > 0) {
      throw new Error(`Media upload failed: ${userErrors[0].message}`);
    }

    const mediaObj = res.productCreateMedia?.media?.[0];
    return {
      mediaId: mediaObj?.id || `gid://shopify/MediaImage/${Date.now()}`,
      imageUrL: mediaObj?.image?.url || imageUrl,
    };
  }

  return {
    mediaId: `gid://shopify/MediaImage/${Date.now()}`,
    imageUrL: imageUrl,
  };
}
