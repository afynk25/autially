import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Static bill codes mapped to plans - fetched from environment
// NOTE: 'basic' is deprecated but kept for existing subscribers
function getStaticBillMapping(): Record<string, 'basic' | 'expert' | 'expert_plus'> {
  const basicBillCode = Deno.env.get("TOYYIBPAY_BASIC_BILL_CODE");
  const expertBillCode = Deno.env.get("TOYYIBPAY_EXPERT_BILL_CODE");
  const expertPlusBillCode = Deno.env.get("TOYYIBPAY_EXPERT_PLUS_BILL_CODE");
  
  const mapping: Record<string, 'basic' | 'expert' | 'expert_plus'> = {};
  
  if (basicBillCode) {
    mapping[basicBillCode.toLowerCase()] = 'basic';
  }
  if (expertBillCode) {
    mapping[expertBillCode.toLowerCase()] = 'expert';
  }
  if (expertPlusBillCode) {
    mapping[expertPlusBillCode.toLowerCase()] = 'expert_plus';
  }
  
  return mapping;
}

// Plan configuration
const PLAN_CREDITS: Record<string, number> = {
  basic: 20,
  expert: 999,       // Unlimited
  expert_plus: 999,  // Unlimited
};

// Get Firebase access token using service account
async function getFirebaseAccessToken(serviceAccount: {
  client_email: string;
  private_key: string;
}): Promise<string | null> {
  try {
    const now = Math.floor(Date.now() / 1000);
    const expiry = now + 3600; // 1 hour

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

    const privateKeyPem = serviceAccount.private_key;
    const pemContents = privateKeyPem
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
      console.error("[CALLBACK] Token exchange failed:", errorText);
      return null;
    }

    const tokenData = await tokenResponse.json();
    return tokenData.access_token;
  } catch (error) {
    console.error("[CALLBACK] Error getting access token:", error);
    return null;
  }
}

// Find pending payment by billCode from Firestore
async function findPendingPaymentByBillCode(
  billCode: string,
  projectId: string,
  accessToken: string
): Promise<{ userId: string; plan: 'basic' | 'expert' | 'expert_plus' } | null> {
  try {
    // Query pending_payments collection for matching billCode
    const queryUrl = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents:runQuery`;
    
    const queryBody = {
      structuredQuery: {
        from: [{ collectionId: "pending_payments" }],
        where: {
          fieldFilter: {
            field: { fieldPath: "billCode" },
            op: "EQUAL",
            value: { stringValue: billCode }
          }
        },
        limit: 10
      }
    };

    const response = await fetch(queryUrl, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(queryBody),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("[CALLBACK] Query failed:", response.status, errorText);
      return null;
    }

    const results = await response.json();
    
    // Find a pending payment (status = "pending")
    for (const result of results) {
      if (result.document) {
        const fields = result.document.fields;
        const status = fields.status?.stringValue;
        
        if (status === "pending") {
          const userId = fields.userId?.stringValue;
          const plan = fields.plan?.stringValue as 'basic' | 'expert' | 'expert_plus';
          
          if (userId && (plan === 'basic' || plan === 'expert' || plan === 'expert_plus')) {
            console.log(`[CALLBACK] Found pending payment: userId=${userId}, plan=${plan}`);
            return { userId, plan };
          }
        }
      }
    }

    console.log("[CALLBACK] No pending payment found for billCode:", billCode);
    return null;
  } catch (error) {
    console.error("[CALLBACK] Error finding pending payment:", error);
    return null;
  }
}

// Update pending payment status to completed
async function markPaymentCompleted(
  userId: string,
  projectId: string,
  accessToken: string,
  transactionId: string
): Promise<boolean> {
  try {
    const now = new Date().toISOString();
    const firestoreUrl = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/pending_payments/${userId}?updateMask.fieldPaths=status&updateMask.fieldPaths=completedAt&updateMask.fieldPaths=transactionId&updateMask.fieldPaths=updatedAt`;

    const updateData = {
      fields: {
        status: { stringValue: "completed" },
        completedAt: { timestampValue: now },
        transactionId: { stringValue: transactionId },
        updatedAt: { timestampValue: now },
      }
    };

    const response = await fetch(firestoreUrl, {
      method: "PATCH",
      headers: {
        "Authorization": `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(updateData),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("[CALLBACK] Failed to mark payment completed:", response.status, errorText);
      return false;
    }

    console.log(`[CALLBACK] Marked payment completed for userId=${userId}`);
    return true;
  } catch (error) {
    console.error("[CALLBACK] Error marking payment completed:", error);
    return false;
  }
}

// Update Firestore profile with subscription
async function updateFirestoreProfile(
  userId: string, 
  plan: 'basic' | 'expert' | 'expert_plus',
  transactionId: string,
  projectId: string,
  accessToken: string
): Promise<boolean> {
  try {
    const now = new Date();
    const endDate = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000); // 30 days
    const maxCredits = PLAN_CREDITS[plan];

    const updateData = {
      fields: {
        subscription: { stringValue: plan },
        subscriptionStartDate: { timestampValue: now.toISOString() },
        subscriptionEndDate: { timestampValue: endDate.toISOString() },
        dailyCredits: { integerValue: maxCredits.toString() },
        maxDailyCredits: { integerValue: maxCredits.toString() },
        lastCreditReset: { timestampValue: now.toISOString() },
        lastPaymentTransactionId: { stringValue: transactionId },
        lastPaymentDate: { timestampValue: now.toISOString() },
        updatedAt: { timestampValue: now.toISOString() },
      }
    };

    const firestoreUrl = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/profiles/${userId}?updateMask.fieldPaths=subscription&updateMask.fieldPaths=subscriptionStartDate&updateMask.fieldPaths=subscriptionEndDate&updateMask.fieldPaths=dailyCredits&updateMask.fieldPaths=maxDailyCredits&updateMask.fieldPaths=lastCreditReset&updateMask.fieldPaths=lastPaymentTransactionId&updateMask.fieldPaths=lastPaymentDate&updateMask.fieldPaths=updatedAt`;

    const response = await fetch(firestoreUrl, {
      method: "PATCH",
      headers: {
        "Authorization": `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(updateData),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("[CALLBACK] Firestore profile update failed:", response.status, errorText);
      return false;
    }

    console.log(`[CALLBACK] SUCCESS: Profile updated for user ${userId} to plan ${plan}`);
    return true;
  } catch (error) {
    console.error("[CALLBACK] Error updating Firestore profile:", error);
    return false;
  }
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const timestamp = new Date().toISOString();
  const clientIP = req.headers.get("x-forwarded-for") || req.headers.get("cf-connecting-ip") || "unknown";
  
  console.log(`[${timestamp}] [CALLBACK] Payment callback received from IP: ${clientIP}`);

  try {
    // ToyyibPay sends callback as form data
    const formData = await req.formData();
    
    const billCode = formData.get("billcode") as string;
    const refNo = formData.get("refno") as string;
    const status = formData.get("status") as string;
    const reason = formData.get("reason") as string;
    const amount = formData.get("amount") as string;
    const transactionId = formData.get("transaction_id") as string || refNo;

    console.log(`[CALLBACK] Received: status=${status}, billCode=${billCode}, amount=${amount}, refNo=${refNo}`);

    // Status: 1 = Success, 2 = Pending, 3 = Failed
    if (status === "1") {
      console.log(`[CALLBACK] Payment SUCCESSFUL for billCode: ${billCode}`);

      // Get Firebase service account
      const serviceAccountJson = Deno.env.get("FIREBASE_SERVICE_ACCOUNT");
      if (!serviceAccountJson) {
        console.error("[CALLBACK] FIREBASE_SERVICE_ACCOUNT not configured");
        return new Response(
          JSON.stringify({ success: false, error: "Server configuration error" }),
          { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      const serviceAccount = JSON.parse(serviceAccountJson);
      const projectId = serviceAccount.project_id;

      // Get access token for Firestore operations
      const accessToken = await getFirebaseAccessToken(serviceAccount);
      if (!accessToken) {
        console.error("[CALLBACK] Failed to get Firebase access token");
        return new Response(
          JSON.stringify({ success: false, error: "Authentication error" }),
          { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      // STEP 1: Find pending payment by billCode to get userId and plan
      const pendingPayment = await findPendingPaymentByBillCode(billCode, projectId, accessToken);

      if (!pendingPayment) {
        // Fallback: Try to determine plan from static bill mapping
        const staticBillMapping = getStaticBillMapping();
        const determinedPlan = staticBillMapping[billCode.toLowerCase()];
        
        if (determinedPlan) {
          console.log(`[CALLBACK] No pending payment found, but bill matches plan: ${determinedPlan}`);
          // Can't auto-activate without userId - verify-payment will handle it
          return new Response(
            JSON.stringify({ 
              success: true, 
              warning: "Payment received but no pending record - requires user verification",
              billCode,
              plan: determinedPlan,
            }),
            { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }

        console.error("[CALLBACK] ERROR: Could not find pending payment or determine plan");
        return new Response(
          JSON.stringify({ success: false, error: "Could not identify payment" }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      const { userId, plan } = pendingPayment;

      console.log(`[CALLBACK] Activating subscription for userId=${userId}, plan=${plan}`);

      // STEP 2: Update user profile with subscription (IDEMPOTENT - safe if called multiple times)
      const profileUpdated = await updateFirestoreProfile(userId, plan, transactionId, projectId, accessToken);

      if (!profileUpdated) {
        console.error(`[CALLBACK] ERROR: Failed to update profile for user ${userId}`);
        return new Response(
          JSON.stringify({ 
            success: true, 
            warning: "Payment received but profile update failed - requires retry",
            userId,
            plan,
          }),
          { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      // STEP 3: Mark pending payment as completed (prevents duplicate activation)
      await markPaymentCompleted(userId, projectId, accessToken, transactionId);

      console.log(`[CALLBACK] SUCCESS: User ${userId} upgraded to ${plan}`);
      return new Response(
        JSON.stringify({ 
          success: true, 
          message: "Payment processed and account upgraded",
          userId,
          plan,
        }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );

    } else if (status === "2") {
      console.log(`[CALLBACK] Payment PENDING for billCode: ${billCode}`);
      return new Response(
        JSON.stringify({ success: true, status: "pending" }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    } else {
      console.log(`[CALLBACK] Payment FAILED for billCode: ${billCode}, reason: ${reason}`);
      return new Response(
        JSON.stringify({ success: false, status: "failed", reason }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }
  } catch (error) {
    console.error("[CALLBACK] ERROR:", error);
    return new Response(
      JSON.stringify({ error: "Callback processing error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
