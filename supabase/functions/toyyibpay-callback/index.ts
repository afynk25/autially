import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Static bill codes mapped to plans - fetched from environment
// Format: TOYYIBPAY_BASIC_BILL_CODE = "abc123" -> bill "abc123" = basic plan
function getStaticBillMapping(): Record<string, 'basic' | 'expert'> {
  const basicBillCode = Deno.env.get("TOYYIBPAY_BASIC_BILL_CODE");
  const expertBillCode = Deno.env.get("TOYYIBPAY_EXPERT_BILL_CODE");
  
  const mapping: Record<string, 'basic' | 'expert'> = {};
  
  if (basicBillCode) {
    mapping[basicBillCode.toLowerCase()] = 'basic';
  }
  if (expertBillCode) {
    mapping[expertBillCode.toLowerCase()] = 'expert';
  }
  
  return mapping;
}

// Plan configuration
const PLAN_AMOUNTS: Record<number, 'basic' | 'expert'> = {
  1900: 'basic',  // RM19.00
  3900: 'expert', // RM39.00
};

const PLAN_CREDITS: Record<string, number> = {
  basic: 20,
  expert: 999, // Unlimited
};

// Firebase REST API helper
async function updateFirestoreProfile(
  userId: string, 
  plan: 'basic' | 'expert',
  transactionId: string
): Promise<boolean> {
  const serviceAccountJson = Deno.env.get("FIREBASE_SERVICE_ACCOUNT");
  if (!serviceAccountJson) {
    console.error("[CALLBACK] FIREBASE_SERVICE_ACCOUNT not configured");
    return false;
  }

  try {
    const serviceAccount = JSON.parse(serviceAccountJson);
    const projectId = serviceAccount.project_id;

    // Calculate subscription dates
    const now = new Date();
    const endDate = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000); // 30 days

    const maxCredits = PLAN_CREDITS[plan];

    // Prepare Firestore update payload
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

    // Use Firebase REST API with service account
    const accessToken = await getFirebaseAccessToken(serviceAccount);
    
    if (!accessToken) {
      console.error("[CALLBACK] Failed to get Firebase access token");
      return false;
    }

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
      console.error("[CALLBACK] Firestore update failed:", response.status, errorText);
      return false;
    }

    console.log(`[CALLBACK] SUCCESS: Profile updated for user ${userId} to plan ${plan}`);
    return true;
  } catch (error) {
    console.error("[CALLBACK] Error updating Firestore:", error);
    return false;
  }
}

// Get Firebase access token using service account
async function getFirebaseAccessToken(serviceAccount: {
  client_email: string;
  private_key: string;
  token_uri?: string;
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
    const orderRef = formData.get("order_id") as string || formData.get("billExternalReferenceNo") as string;
    const transactionId = formData.get("transaction_id") as string || refNo;
    const billEmail = formData.get("billEmail") as string || "";

    console.log(`[CALLBACK] Received: status=${status}, billCode=${billCode}, amount=${amount}, orderRef=${orderRef}, email=${billEmail}`);

    // Status: 1 = Success, 2 = Pending, 3 = Failed
    if (status === "1") {
      console.log(`[CALLBACK] Payment SUCCESSFUL for billCode: ${billCode}`);

      // Get static bill mapping
      const staticBillMapping = getStaticBillMapping();
      
      // Step 1: Determine plan from static bill code mapping
      let determinedPlan: 'basic' | 'expert' | null = null;
      
      if (billCode) {
        determinedPlan = staticBillMapping[billCode.toLowerCase()] || null;
        if (determinedPlan) {
          console.log(`[CALLBACK] Plan determined from static bill code: ${determinedPlan}`);
        }
      }
      
      // Step 2: Fallback - determine plan from amount
      if (!determinedPlan) {
        const amountCents = Math.round(parseFloat(amount || "0") * 100);
        determinedPlan = PLAN_AMOUNTS[amountCents] || null;
        if (determinedPlan) {
          console.log(`[CALLBACK] Plan determined from amount ${amountCents}: ${determinedPlan}`);
        }
      }

      if (!determinedPlan) {
        console.error(`[CALLBACK] ERROR: Could not determine plan from billCode=${billCode} or amount=${amount}`);
        return new Response(
          JSON.stringify({ success: false, error: "Could not determine plan" }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      // Step 3: Get user ID from order reference (format: userId or userId_plan_timestamp)
      let userId: string | null = null;
      
      if (orderRef) {
        // Try to parse as userId_plan_timestamp or just userId
        const parts = orderRef.split('_');
        userId = parts[0] || null;
      }

      if (!userId) {
        console.error("[CALLBACK] ERROR: No user ID in order reference:", orderRef);
        // For static bills, we can't auto-activate without user ID
        // The verify-payment endpoint will handle this as fallback
        return new Response(
          JSON.stringify({ 
            success: true, 
            warning: "Payment received but no user ID - requires manual verification",
            billCode,
            plan: determinedPlan,
          }),
          { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      console.log(`[CALLBACK] Upgrading user ${userId} to plan: ${determinedPlan}`);

      // AUTO-UPGRADE: Update user profile in Firestore
      const updateSuccess = await updateFirestoreProfile(userId, determinedPlan, transactionId || billCode);

      if (updateSuccess) {
        console.log(`[CALLBACK] SUCCESS: User ${userId} upgraded to ${determinedPlan}`);
        return new Response(
          JSON.stringify({ 
            success: true, 
            message: "Payment processed and account upgraded",
            userId,
            plan: determinedPlan,
          }),
          { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      } else {
        console.error(`[CALLBACK] ERROR: Failed to update profile for user ${userId}`);
        return new Response(
          JSON.stringify({ 
            success: true, 
            warning: "Payment received but profile update failed - requires manual verification",
            userId,
            plan: determinedPlan,
          }),
          { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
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
