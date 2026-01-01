import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Expected prices in cents for each plan (used to validate payment amounts)
const EXPECTED_PLAN_PRICES: Record<string, number> = {
  basic: 1900, // RM19.00
  expert: 3900, // RM39.00
};

// Validation helpers
const BILL_CODE_REGEX = /^[a-zA-Z0-9]{6,32}$/;
const USER_ID_REGEX = /^[a-zA-Z0-9_-]{1,255}$/;

function validateBillCode(billCode: string): boolean {
  return typeof billCode === 'string' && BILL_CODE_REGEX.test(billCode);
}

function validateUserId(userId: string): boolean {
  return typeof userId === 'string' && USER_ID_REGEX.test(userId);
}

function validatePlan(plan: string): plan is 'basic' | 'expert' {
  return plan === 'basic' || plan === 'expert';
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const body = await req.json();
    const { billCode, userId, plan } = body;

    // Validate required fields exist
    if (!billCode || !userId || !plan) {
      return new Response(
        JSON.stringify({ success: false, error: "Missing required information" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Validate billCode format
    if (!validateBillCode(billCode)) {
      console.log("[WARN] Invalid billCode format rejected");
      return new Response(
        JSON.stringify({ success: false, error: "Invalid request format" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Validate userId format
    if (!validateUserId(userId)) {
      console.log("[WARN] Invalid userId format rejected");
      return new Response(
        JSON.stringify({ success: false, error: "Invalid request format" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Validate plan is valid enum
    if (!validatePlan(plan)) {
      return new Response(
        JSON.stringify({ success: false, error: "Invalid plan specified" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log("[INFO] Verifying payment for bill");

    // Verify payment status with ToyyibPay API
    const secretKey = Deno.env.get("TOYYIBPAY_SECRET_KEY");
    
    if (!secretKey) {
      console.error("[ERR_CONFIG] Payment verification configuration missing");
      return new Response(
        JSON.stringify({ success: false, error: "Verification service temporarily unavailable" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Call ToyyibPay API to get bill transactions
    const formData = new FormData();
    formData.append("billCode", billCode);

    const verifyResponse = await fetch(
      "https://toyyibpay.com/index.php/api/getBillTransactions",
      {
        method: "POST",
        body: formData,
      }
    );

    const transactions = await verifyResponse.json();

    // Check if there's a successful transaction
    const successfulTransaction = Array.isArray(transactions) 
      ? transactions.find((tx: { billpaymentStatus?: string }) => tx.billpaymentStatus === "1")
      : null;

    if (!successfulTransaction) {
      console.log("[INFO] Payment verification pending");
      return new Response(
        JSON.stringify({ 
          success: false, 
          verified: false,
          message: "Payment not verified or still pending" 
        }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Validate payment amount matches expected plan price
    const paidAmount = parseFloat(successfulTransaction.billpaymentAmount || "0") * 100; // Convert to cents
    const expectedAmount = EXPECTED_PLAN_PRICES[plan];
    
    if (Math.abs(paidAmount - expectedAmount) > 1) { // Allow 1 cent tolerance for rounding
      console.error("[WARN] Payment amount mismatch - expected:", expectedAmount, "got:", paidAmount);
      return new Response(
        JSON.stringify({ 
          success: false, 
          verified: false,
          message: "Payment verification failed" 
        }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log("[INFO] Payment verified successfully");

    // Return success - Frontend will update Firebase
    return new Response(
      JSON.stringify({
        success: true,
        verified: true,
        plan,
        userId,
        transactionId: successfulTransaction.billpaymentInvoiceNo,
        amount: successfulTransaction.billpaymentAmount,
        paidAt: successfulTransaction.billpaymentDate,
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("[ERR_INTERNAL] Payment verification error:", error);
    return new Response(
      JSON.stringify({ success: false, error: "Verification service temporarily unavailable" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
