import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Validation helpers
const BILL_CODE_REGEX = /^[a-zA-Z0-9]{6,32}$/;
const REF_NO_REGEX = /^[a-zA-Z0-9_-]{1,64}$/;
const ORDER_REF_REGEX = /^[a-zA-Z0-9_-]+_(?:basic|expert)_\d+$/;

function validateBillCode(billCode: unknown): billCode is string {
  return typeof billCode === 'string' && BILL_CODE_REGEX.test(billCode);
}

function validateRefNo(refNo: unknown): refNo is string {
  return typeof refNo === 'string' && REF_NO_REGEX.test(refNo);
}

function validateStatus(status: unknown): status is string {
  return typeof status === 'string' && ['1', '2', '3'].includes(status);
}

function validateOrderRef(orderRef: unknown): orderRef is string {
  return typeof orderRef === 'string' && ORDER_REF_REGEX.test(orderRef);
}

function parseOrderRef(orderRef: string): { userId: string; plan: string } | null {
  const parts = orderRef.split("_");
  if (parts.length < 3) return null;
  
  const userId = parts[0];
  const plan = parts[1];
  
  // Validate extracted values
  if (!userId || userId.length === 0 || userId.length > 255) return null;
  if (!['basic', 'expert'].includes(plan)) return null;
  
  return { userId, plan };
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  // Log request metadata for security auditing (no PII)
  const clientIP = req.headers.get("x-forwarded-for") || req.headers.get("cf-connecting-ip") || "unknown";
  const timestamp = new Date().toISOString();
  console.log(`[AUDIT] Callback received at ${timestamp} from IP: ${clientIP}`);

  try {
    // ToyyibPay sends callback as form data
    const formData = await req.formData();
    
    const billCode = formData.get("billcode");
    const refNo = formData.get("refno");
    const status = formData.get("status");
    const reason = formData.get("reason");
    const orderRef = formData.get("order_id") || formData.get("billExternalReferenceNo");

    // Validate all input fields
    if (!validateBillCode(billCode)) {
      console.log("[WARN] Invalid billCode format in callback");
      return new Response(
        JSON.stringify({ error: "Invalid request" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (!validateStatus(status)) {
      console.log("[WARN] Invalid status format in callback");
      return new Response(
        JSON.stringify({ error: "Invalid request" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log("[INFO] Payment callback received, status:", status);

    // Status: 1 = Success, 2 = Pending, 3 = Failed
    if (status === "1") {
      console.log("[INFO] Payment successful for reference:", billCode);

      // Validate and parse the external reference
      if (orderRef && validateOrderRef(orderRef)) {
        const parsed = parseOrderRef(orderRef);
        
        if (parsed) {
          console.log("[INFO] Subscription update pending for user with plan:", parsed.plan);
          
          // NOTE: This callback does NOT auto-grant subscriptions.
          // The frontend must call verify-payment to validate with ToyyibPay API
          // before updating the user's subscription in Firebase.
          // This is an important security design - callbacks can be forged,
          // but verify-payment checks directly with ToyyibPay.
          
          return new Response(
            JSON.stringify({ 
              success: true, 
              message: "Payment processed successfully"
            }),
            { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }
      }
      
      console.log("[WARN] Could not parse orderRef from callback");
    } else if (status === "2") {
      console.log("[INFO] Payment pending");
    } else {
      console.log("[INFO] Payment not completed, reason:", reason);
    }

    return new Response(
      JSON.stringify({ 
        success: status === "1", 
        status
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("[ERR_INTERNAL] Payment callback error:", error);
    return new Response(
      JSON.stringify({ error: "Service temporarily unavailable" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
