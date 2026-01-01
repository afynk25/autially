import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { billCode, userId, plan } = await req.json();

    if (!billCode || !userId || !plan) {
      return new Response(
        JSON.stringify({ success: false, error: "Missing required information" }),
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
      ? transactions.find((tx: any) => tx.billpaymentStatus === "1")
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
