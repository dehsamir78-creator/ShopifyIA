import Stripe from 'stripe';
import {
  getUserById,
  getUserByStripeCustomerId,
  getUserByStripeSubscriptionId,
  updateUser,
  isEventProcessed,
  markEventProcessed,
} from './db.js';
import { SERVER_PLANS } from './plans.js';

let stripeClient: Stripe | null = null;

export function getStripe(): Stripe {
  if (!stripeClient) {
    const key = process.env.STRIPE_SECRET_KEY;
    if (!key) {
      throw new Error(
        'Stripe secret key is not configured. Please set the STRIPE_SECRET_KEY environment variable.'
      );
    }
    stripeClient = new Stripe(key);
  }
  return stripeClient;
}

export function isStripeConfigured(): boolean {
  return !!process.env.STRIPE_SECRET_KEY;
}

export async function getOrCreateStripeCustomer(
  userId: string,
  userEmail: string,
  userName: string
): Promise<string> {
  const stripe = getStripe();
  const user = getUserById(userId);

  if (user?.stripeCustomerId) {
    return user.stripeCustomerId;
  }

  const customer = await stripe.customers.create({
    email: userEmail,
    name: userName,
    metadata: {
      userId,
    },
  });

  updateUser(userId, { stripeCustomerId: customer.id });
  return customer.id;
}

export async function createCheckoutSession(
  userId: string,
  planKey: string,
  originUrl: string
): Promise<string> {
  const stripe = getStripe();
  const normalizedPlan = planKey.toLowerCase();
  const planConfig = SERVER_PLANS[normalizedPlan];

  if (!planConfig || normalizedPlan === 'free') {
    throw new Error(`Invalid plan selected: ${planKey}`);
  }

  const priceEnvVar = planConfig.envPriceKey;
  const priceId = process.env[priceEnvVar];

  if (!priceId) {
    throw new Error(
      `Stripe price configuration missing. Please configure the ${priceEnvVar} environment variable with a valid Stripe Price ID.`
    );
  }

  const user = getUserById(userId);
  if (!user) {
    throw new Error(`User not found: ${userId}`);
  }

  const customerId = await getOrCreateStripeCustomer(userId, user.email, user.name);

  const session = await stripe.checkout.sessions.create({
    customer: customerId,
    mode: 'subscription',
    payment_method_types: ['card'],
    line_items: [
      {
        price: priceId,
        quantity: 1,
      },
    ],
    success_url: `${originUrl}/billing/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${originUrl}/billing/cancel`,
    client_reference_id: userId,
    metadata: {
      userId,
      plan: normalizedPlan,
    },
    subscription_data: {
      metadata: {
        userId,
        plan: normalizedPlan,
      },
    },
  });

  if (!session.url) {
    throw new Error('Failed to create Stripe Checkout session URL.');
  }

  return session.url;
}

export async function createCustomerPortalSession(
  userId: string,
  originUrl: string
): Promise<string> {
  const stripe = getStripe();
  const user = getUserById(userId);

  if (!user || !user.stripeCustomerId) {
    throw new Error('No Stripe customer profile found for this user.');
  }

  const portalSession = await stripe.billingPortal.sessions.create({
    customer: user.stripeCustomerId,
    return_url: `${originUrl}/settings/billing`,
  });

  return portalSession.url;
}

export async function handleWebhookEvent(
  rawBody: Buffer | string,
  signature: string
): Promise<{ success: boolean; eventType: string; duplicate?: boolean }> {
  const stripe = getStripe();
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!webhookSecret) {
    throw new Error(
      'Stripe webhook secret is missing. Please set the STRIPE_WEBHOOK_SECRET environment variable.'
    );
  }

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);
  } catch (err: any) {
    console.error('[Stripe Webhook] Signature verification failed:', err.message);
    throw new Error(`Webhook Signature Verification Failed: ${err.message}`);
  }

  if (isEventProcessed(event.id)) {
    console.log(`[Stripe Webhook] Idempotency notice: Event ${event.id} already processed.`);
    return { success: true, eventType: event.type, duplicate: true };
  }

  console.log(`[Stripe Webhook Processing]: ${event.type} (${event.id})`);

  switch (event.type) {
    case 'checkout.session.completed': {
      const session = event.data.object as Stripe.Checkout.Session;
      const userId = session.metadata?.userId || session.client_reference_id;
      const plan = session.metadata?.plan as any;

      if (userId && plan) {
        const subId = typeof session.subscription === 'string' ? session.subscription : session.subscription?.id;
        
        updateUser(userId, {
          stripeCustomerId: typeof session.customer === 'string' ? session.customer : session.customer?.id,
          stripeSubscriptionId: subId || undefined,
          plan: plan || 'free',
          subscriptionStatus: 'active',
          currentPeriodStart: new Date().toISOString(),
        });
        console.log(`[Stripe Webhook] Activated subscription for user ${userId} on ${plan} plan.`);
      }
      break;
    }

    case 'customer.subscription.created':
    case 'customer.subscription.updated': {
      const subscription = event.data.object as Stripe.Subscription;
      const subId = subscription.id;
      const customerId = typeof subscription.customer === 'string' ? subscription.customer : subscription.customer.id;

      let user = getUserByStripeSubscriptionId(subId) || getUserByStripeCustomerId(customerId);
      const userIdFromMeta = subscription.metadata?.userId;

      if (!user && userIdFromMeta) {
        user = getUserById(userIdFromMeta);
      }

      if (user) {
        let planKey: any = subscription.metadata?.plan || user.plan || 'free';

        // Check subscription item price ID against server plan configuration if metadata is missing
        if (!subscription.metadata?.plan && subscription.items.data.length > 0) {
          const priceId = subscription.items.data[0].price.id;
          if (priceId === process.env.STRIPE_PRICE_STARTER) planKey = 'starter';
          else if (priceId === process.env.STRIPE_PRICE_PRO) planKey = 'pro';
          else if (priceId === process.env.STRIPE_PRICE_BUSINESS) planKey = 'business';
        }

        const subAny = subscription as any;
        const currentPeriodStart = subAny.current_period_start ? new Date(subAny.current_period_start * 1000).toISOString() : new Date().toISOString();
        const currentPeriodEnd = subAny.current_period_end ? new Date(subAny.current_period_end * 1000).toISOString() : new Date().toISOString();

        updateUser(user.id, {
          stripeCustomerId: customerId,
          stripeSubscriptionId: subId,
          plan: planKey,
          subscriptionStatus: subscription.status as any,
          currentPeriodStart,
          currentPeriodEnd,
          cancelAtPeriodEnd: subscription.cancel_at_period_end,
        });
        console.log(`[Stripe Webhook] Updated user ${user.id} subscription status: ${subscription.status}`);
      }
      break;
    }

    case 'customer.subscription.deleted': {
      const subscription = event.data.object as Stripe.Subscription;
      const subId = subscription.id;
      const customerId = typeof subscription.customer === 'string' ? subscription.customer : subscription.customer.id;

      const user = getUserByStripeSubscriptionId(subId) || getUserByStripeCustomerId(customerId);
      if (user) {
        updateUser(user.id, {
          plan: 'free',
          subscriptionStatus: 'canceled',
          cancelAtPeriodEnd: false,
        });
        console.log(`[Stripe Webhook] Canceled subscription for user ${user.id}. Returned to FREE plan.`);
      }
      break;
    }

    case 'invoice.paid': {
      const invoice = event.data.object as Stripe.Invoice;
      const customerId = typeof invoice.customer === 'string' ? invoice.customer : invoice.customer?.id;
      if (customerId) {
        const user = getUserByStripeCustomerId(customerId);
        if (user) {
          updateUser(user.id, { subscriptionStatus: 'active' });
        }
      }
      break;
    }

    case 'invoice.payment_failed': {
      const invoice = event.data.object as Stripe.Invoice;
      const customerId = typeof invoice.customer === 'string' ? invoice.customer : invoice.customer?.id;
      if (customerId) {
        const user = getUserByStripeCustomerId(customerId);
        if (user) {
          updateUser(user.id, { subscriptionStatus: 'past_due' });
          console.warn(`[Stripe Webhook] Payment failed for user ${user.id}. Status set to past_due.`);
        }
      }
      break;
    }

    default:
      console.log(`[Stripe Webhook] Unhandled event type: ${event.type}`);
  }

  markEventProcessed(event.id);
  return { success: true, eventType: event.type };
}
