import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, stripe-signature",
};

// Firebase types
interface FirebaseServiceAccount {
  project_id: string;
  private_key: string;
  client_email: string;
}

// Plan credits mapping
// NOTE: 'basic' plan is DEPRECATED but kept for existing subscribers
const PLAN_CREDITS: Record<string, number> = {
  basic: 20,        // DEPRECATED: kept for legacy users only
  expert: 999,      // Mimi Expert - unlimited credits
  expert_plus: 999, // Mimi Expert Plus - unlimited credits
};

// Get Firebase access token for Firestore operations
async function getFirebaseAccessToken(serviceAccount: FirebaseServiceAccount): Promise<string | null> {
  try {
    const now = Math.floor(Date.now() / 1000);
    const expiry = now + 3600;

    const header = { alg: "RS256", typ: "JWT" };
    const claims = {
      iss: serviceAccount.client_email,
      sub: serviceAccount.client_email,
      aud: "https://oauth2.googleapis.com/token",
      iat: now,
      exp: expiry,
      scope: "https://www.googleapis.com/auth/datastore",
    };

    const encodedHeader = btoa(JSON.stringify(header))
      .replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
    const encodedClaims = btoa(JSON.stringify(claims))
      .replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');

    const signatureInput = `${encodedHeader}.${encodedClaims}`;

    const pemContents = serviceAccount.private_key
      .replace('-----BEGIN PRIVATE KEY-----', '')
      .replace('-----END PRIVATE KEY-----', '')
      .replace(/\s/g, '');
    
    const binaryDer = Uint8Array.from(atob(pemContents), c => c.charCodeAt(0));

    const cryptoKey = await crypto.subtle.importKey(
      'pkcs8',
      binaryDer,
      { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
      false,
      ['sign']
    );

    const signatureBuffer = await crypto.subtle.sign(
      { name: 'RSASSA-PKCS1-v1_5' },
      cryptoKey,
      new TextEncoder().encode(signatureInput)
    );

    const signature = btoa(String.fromCharCode(...new Uint8Array(signatureBuffer)))
      .replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');

    const jwt = `${signatureInput}.${signature}`;

    const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: `grant_type=urn:ietf:params:oauth:grant-type:jwt-bearer&assertion=${jwt}`,
    });

    if (!tokenResponse.ok) {
      const errorText = await tokenResponse.text();
      console.error("[STRIPE-WEBHOOK] Token exchange failed:", errorText);
      return null;
    }

    const tokenData = await tokenResponse.json();
    return tokenData.access_token;
  } catch (error) {
    console.error("[STRIPE-WEBHOOK] Error getting access token:", error);
    return null;
  }
}

// Update Firestore profile with subscription
async function updateFirestoreProfile(
  userId: string,
  plan: string,
  transactionId: string,
  currency: string,
  country: string,
  serviceAccount: FirebaseServiceAccount
): Promise<boolean> {
  try {
    const accessToken = await getFirebaseAccessToken(serviceAccount);
    if (!accessToken) {
      console.error("[STRIPE-WEBHOOK] Failed to get Firebase access token");
      return false;
    }

    const now = new Date();
    const endDate = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000); // 30 days
    const maxCredits = PLAN_CREDITS[plan] || 20;

    const firestoreUrl = `https://firestore.googleapis.com/v1/projects/${serviceAccount.project_id}/databases/(default)/documents/profiles/${userId}?updateMask.fieldPaths=subscription&updateMask.fieldPaths=subscriptionStartDate&updateMask.fieldPaths=subscriptionEndDate&updateMask.fieldPaths=dailyCredits&updateMask.fieldPaths=maxDailyCredits&updateMask.fieldPaths=lastCreditReset&updateMask.fieldPaths=lastPaymentId&updateMask.fieldPaths=paymentProvider&updateMask.fieldPaths=paymentCurrency&updateMask.fieldPaths=paymentCountry&updateMask.fieldPaths=updatedAt`;

    const documentData = {
      fields: {
        subscription: { stringValue: plan },
        subscriptionStartDate: { timestampValue: now.toISOString() },
        subscriptionEndDate: { timestampValue: endDate.toISOString() },
        dailyCredits: { integerValue: String(maxCredits) },
        maxDailyCredits: { integerValue: String(maxCredits) },
        lastCreditReset: { timestampValue: now.toISOString() },
        lastPaymentId: { stringValue: transactionId },
        paymentProvider: { stringValue: "stripe" },
        paymentCurrency: { stringValue: currency },
        paymentCountry: { stringValue: country },
        updatedAt: { timestampValue: now.toISOString() },
      }
    };

    const response = await fetch(firestoreUrl, {
      method: "PATCH",
      headers: {
        "Authorization": `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(documentData),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("[STRIPE-WEBHOOK] Failed to update Firestore:", response.status, errorText);
      return false;
    }

    console.log(`[STRIPE-WEBHOOK] Updated profile for user=${userId}, plan=${plan}`);
    return true;
  } catch (error) {
    console.error("[STRIPE-WEBHOOK] Error updating Firestore:", error);
    return false;
  }
}

// Downgrade user to free plan
async function downgradeToFree(
  userId: string,
  serviceAccount: FirebaseServiceAccount
): Promise<boolean> {
  try {
    const accessToken = await getFirebaseAccessToken(serviceAccount);
    if (!accessToken) {
      console.error("[STRIPE-WEBHOOK] Failed to get Firebase access token for downgrade");
      return false;
    }

    const now = new Date();

    const firestoreUrl = `https://firestore.googleapis.com/v1/projects/${serviceAccount.project_id}/databases/(default)/documents/profiles/${userId}?updateMask.fieldPaths=subscription&updateMask.fieldPaths=dailyCredits&updateMask.fieldPaths=maxDailyCredits&updateMask.fieldPaths=updatedAt`;

    const documentData = {
      fields: {
        subscription: { stringValue: "free" },
        dailyCredits: { integerValue: "3" },
        maxDailyCredits: { integerValue: "3" },
        updatedAt: { timestampValue: now.toISOString() },
      }
    };

    const response = await fetch(firestoreUrl, {
      method: "PATCH",
      headers: {
        "Authorization": `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(documentData),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("[STRIPE-WEBHOOK] Failed to downgrade user:", response.status, errorText);
      return false;
    }

    console.log(`[STRIPE-WEBHOOK] Downgraded user=${userId} to free plan`);
    return true;
  } catch (error) {
    console.error("[STRIPE-WEBHOOK] Error downgrading user:", error);
    return false;
  }
}

// Check for idempotency - prevent duplicate processing
async function checkIdempotency(
  transactionId: string,
  serviceAccount: FirebaseServiceAccount
): Promise<boolean> {
  try {
    const accessToken = await getFirebaseAccessToken(serviceAccount);
    if (!accessToken) return false;

    // Check if this transaction was already processed
    const firestoreUrl = `https://firestore.googleapis.com/v1/projects/${serviceAccount.project_id}/databases/(default)/documents/processed_payments/${transactionId}`;

    const response = await fetch(firestoreUrl, {
      method: "GET",
      headers: {
        "Authorization": `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
    });

    if (response.ok) {
      console.log(`[STRIPE-WEBHOOK] Transaction ${transactionId} already processed`);
      return true; // Already processed
    }

    return false;
  } catch (error) {
    console.error("[STRIPE-WEBHOOK] Error checking idempotency:", error);
    return false;
  }
}

// Mark transaction as processed
async function markTransactionProcessed(
  transactionId: string,
  userId: string,
  plan: string,
  serviceAccount: FirebaseServiceAccount
): Promise<void> {
  try {
    const accessToken = await getFirebaseAccessToken(serviceAccount);
    if (!accessToken) return;

    const firestoreUrl = `https://firestore.googleapis.com/v1/projects/${serviceAccount.project_id}/databases/(default)/documents/processed_payments/${transactionId}`;

    const now = new Date().toISOString();
    const documentData = {
      fields: {
        transactionId: { stringValue: transactionId },
        userId: { stringValue: userId },
        plan: { stringValue: plan },
        processedAt: { timestampValue: now },
        provider: { stringValue: "stripe" },
      }
    };

    await fetch(firestoreUrl, {
      method: "PATCH",
      headers: {
        "Authorization": `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(documentData),
    });

    console.log(`[STRIPE-WEBHOOK] Marked transaction ${transactionId} as processed`);
  } catch (error) {
    console.error("[STRIPE-WEBHOOK] Error marking transaction processed:", error);
  }
}

// Verify Stripe webhook signature
async function verifyStripeSignature(
  payload: string,
  signature: string,
  secret: string
): Promise<boolean> {
  try {
    const elements = signature.split(',');
    let timestamp = '';
    let v1Signature = '';

    for (const element of elements) {
      const [key, value] = element.split('=');
      if (key === 't') timestamp = value;
      if (key === 'v1') v1Signature = value;
    }

    if (!timestamp || !v1Signature) {
      return false;
    }

    // Check timestamp is within tolerance (5 minutes)
    const now = Math.floor(Date.now() / 1000);
    if (Math.abs(now - parseInt(timestamp)) > 300) {
      console.error("[STRIPE-WEBHOOK] Timestamp outside tolerance");
      return false;
    }

    // Compute expected signature
    const signedPayload = `${timestamp}.${payload}`;
    const encoder = new TextEncoder();
    
    const key = await crypto.subtle.importKey(
      'raw',
      encoder.encode(secret),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['sign']
    );

    const signatureBuffer = await crypto.subtle.sign(
      'HMAC',
      key,
      encoder.encode(signedPayload)
    );

    const expectedSignature = Array.from(new Uint8Array(signatureBuffer))
      .map(b => b.toString(16).padStart(2, '0'))
      .join('');

    return expectedSignature === v1Signature;
  } catch (error) {
    console.error("[STRIPE-WEBHOOK] Signature verification failed:", error);
    return false;
  }
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const stripeWebhookSecret = Deno.env.get("STRIPE_WEBHOOK_SECRET");
    const serviceAccountJson = Deno.env.get("FIREBASE_SERVICE_ACCOUNT");

    if (!stripeWebhookSecret) {
      console.error("[STRIPE-WEBHOOK] STRIPE_WEBHOOK_SECRET not configured");
      return new Response(
        JSON.stringify({ error: "Webhook secret not configured" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (!serviceAccountJson) {
      console.error("[STRIPE-WEBHOOK] FIREBASE_SERVICE_ACCOUNT not configured");
      return new Response(
        JSON.stringify({ error: "Firebase not configured" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const serviceAccount: FirebaseServiceAccount = JSON.parse(serviceAccountJson);
    const signature = req.headers.get("stripe-signature");
    const payload = await req.text();

    if (!signature) {
      return new Response(
        JSON.stringify({ error: "Missing signature" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Verify signature
    const isValid = await verifyStripeSignature(payload, signature, stripeWebhookSecret);
    if (!isValid) {
      console.error("[STRIPE-WEBHOOK] Invalid signature");
      return new Response(
        JSON.stringify({ error: "Invalid signature" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const event = JSON.parse(payload);
    console.log(`[STRIPE-WEBHOOK] Received event: ${event.type}`);

    // Handle payment completion events
    if (event.type === "checkout.session.completed" || event.type === "invoice.payment_succeeded") {
      let userId: string | undefined;
      let plan: string | undefined;
      let currency: string = "USD";
      let country: string = "unknown";
      let transactionId: string;

      if (event.type === "checkout.session.completed") {
        const session = event.data.object;
        userId = session.metadata?.userId;
        plan = session.metadata?.plan;
        currency = session.metadata?.currency || "USD";
        country = session.metadata?.country || "unknown";
        transactionId = session.payment_intent || session.id;
      } else {
        // invoice.payment_succeeded
        const invoice = event.data.object;
        userId = invoice.metadata?.userId || invoice.subscription_details?.metadata?.userId;
        plan = invoice.metadata?.plan || invoice.subscription_details?.metadata?.plan;
        currency = invoice.currency?.toUpperCase() || "USD";
        country = invoice.metadata?.country || "unknown";
        transactionId = invoice.payment_intent || invoice.id;
      }

      if (!userId || !plan) {
        console.error(`[STRIPE-WEBHOOK] Missing userId or plan in ${event.type} metadata`);
        return new Response(
          JSON.stringify({ error: "Missing metadata" }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      // Check idempotency - prevent duplicate activations
      const alreadyProcessed = await checkIdempotency(transactionId, serviceAccount);
      if (alreadyProcessed) {
        console.log(`[STRIPE-WEBHOOK] Transaction ${transactionId} already processed, skipping`);
        return new Response(
          JSON.stringify({ received: true, status: "already_processed" }),
          { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      // Update user profile with subscription
      const success = await updateFirestoreProfile(
        userId,
        plan,
        transactionId,
        currency,
        country,
        serviceAccount
      );

      if (success) {
        await markTransactionProcessed(transactionId, userId, plan, serviceAccount);
        console.log(`[STRIPE-WEBHOOK] Successfully activated ${plan} for user ${userId} via ${event.type}`);
      } else {
        console.error(`[STRIPE-WEBHOOK] Failed to activate subscription for user ${userId}`);
      }
    }
    
    // Handle subscription created (redundant safety for immediate activation)
    else if (event.type === "customer.subscription.created") {
      const subscription = event.data.object;
      const userId = subscription.metadata?.userId;
      const plan = subscription.metadata?.plan;
      
      if (userId && plan) {
        console.log(`[STRIPE-WEBHOOK] Subscription created for user ${userId}, plan ${plan}`);
        // Note: Primary activation happens via checkout.session.completed
        // This is just a safety net
      }
    }
    
    // Handle subscription deleted/cancelled - auto-downgrade to free
    else if (event.type === "customer.subscription.deleted") {
      const subscription = event.data.object;
      const userId = subscription.metadata?.userId;
      
      if (userId) {
        console.log(`[STRIPE-WEBHOOK] Subscription deleted for user ${userId}, downgrading to free`);
        
        // Downgrade to free plan
        await downgradeToFree(userId, serviceAccount);
      }
    }
    
    else {
      console.log(`[STRIPE-WEBHOOK] Ignoring unhandled event type: ${event.type}`);
    }

    return new Response(
      JSON.stringify({ received: true }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("[STRIPE-WEBHOOK] Error:", error);
    return new Response(
      JSON.stringify({ error: "Webhook processing failed" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
