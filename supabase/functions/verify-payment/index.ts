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
        JSON.stringify({ success: false, error: "Missing required parameters" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log("Verifying payment:", { billCode, userId, plan });

    // Verify payment status with ToyyibPay API
    const secretKey = Deno.env.get("TOYYIBPAY_SECRET_KEY");
    
    if (!secretKey) {
      console.error("TOYYIBPAY_SECRET_KEY not configured");
      return new Response(
        JSON.stringify({ success: false, error: "Payment verification not configured" }),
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
    console.log("ToyyibPay transactions:", transactions);

    // Check if there's a successful transaction
    const successfulTransaction = Array.isArray(transactions) 
      ? transactions.find((tx: any) => tx.billpaymentStatus === "1")
      : null;

    if (!successfulTransaction) {
      console.log("No successful transaction found for bill:", billCode);
      return new Response(
        JSON.stringify({ 
          success: false, 
          verified: false,
          message: "Payment not verified or still pending" 
        }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log("Payment verified successfully:", successfulTransaction);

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
    console.error("Error verifying payment:", error);
    return new Response(
      JSON.stringify({ success: false, error: error instanceof Error ? error.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
