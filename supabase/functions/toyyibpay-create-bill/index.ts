import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface BillRequest {
  plan: 'basic' | 'expert';
  userId: string;
  userName: string;
  userEmail: string;
  userPhone: string;
  returnUrl: string;
}

const PLAN_PRICES = {
  basic: 1900, // RM19.00 in cents
  expert: 3900, // RM39.00 in cents
};

const PLAN_NAMES = {
  basic: 'Mimi Basic - RM19/bulan',
  expert: 'Mimi Expert - RM39/bulan',
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { plan, userId, userName, userEmail, userPhone, returnUrl }: BillRequest = await req.json();

    // Validate input
    if (!plan || !userId || !userName || !userEmail) {
      return new Response(
        JSON.stringify({ error: "Missing required fields" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (!['basic', 'expert'].includes(plan)) {
      return new Response(
        JSON.stringify({ error: "Invalid plan selected" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const TOYYIBPAY_SECRET_KEY = Deno.env.get("TOYYIBPAY_SECRET_KEY");
    const TOYYIBPAY_CATEGORY_CODE = Deno.env.get("TOYYIBPAY_CATEGORY_CODE");

    if (!TOYYIBPAY_SECRET_KEY || !TOYYIBPAY_CATEGORY_CODE) {
      console.error("[ERR_CONFIG] Payment gateway configuration missing");
      return new Response(
        JSON.stringify({ error: "Payment service temporarily unavailable" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Prepare bill data for ToyyibPay
    const billData = new FormData();
    billData.append("userSecretKey", TOYYIBPAY_SECRET_KEY);
    billData.append("categoryCode", TOYYIBPAY_CATEGORY_CODE);
    billData.append("billName", PLAN_NAMES[plan]);
    billData.append("billDescription", `Langganan ${plan === 'basic' ? 'Mimi Basic' : 'Mimi Expert'} untuk AutiAlly`);
    billData.append("billPriceSetting", "1"); // Fixed price
    billData.append("billPayorInfo", "1"); // Required payer info
    billData.append("billAmount", String(PLAN_PRICES[plan])); // Amount in cents
    billData.append("billReturnUrl", returnUrl);
    billData.append("billCallbackUrl", `${Deno.env.get("SUPABASE_URL")}/functions/v1/toyyibpay-callback`);
    billData.append("billExternalReferenceNo", `${userId}_${plan}_${Date.now()}`);
    billData.append("billTo", userName);
    billData.append("billEmail", userEmail);
    billData.append("billPhone", userPhone || "0123456789");
    billData.append("billSplitPayment", "0");
    billData.append("billSplitPaymentArgs", "");
    billData.append("billPaymentChannel", "0"); // All channels
    billData.append("billContentEmail", `Terima kasih kerana melanggan ${PLAN_NAMES[plan]}. Kami menghargai kepercayaan anda.`);
    billData.append("billChargeToCustomer", "1"); // Charge fees to customer

    console.log("[INFO] Creating payment bill for plan:", plan);

    // Create bill via ToyyibPay API
    const response = await fetch("https://toyyibpay.com/index.php/api/createBill", {
      method: "POST",
      body: billData,
    });

    const result = await response.json();

    if (result && result[0] && result[0].BillCode) {
      const billCode = result[0].BillCode;
      const paymentUrl = `https://toyyibpay.com/${billCode}`;

      console.log("[INFO] Payment bill created successfully");

      return new Response(
        JSON.stringify({ 
          success: true, 
          billCode,
          paymentUrl,
        }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    } else {
      console.error("[ERR_PAYMENT] Failed to create payment bill");
      return new Response(
        JSON.stringify({ error: "Unable to process payment. Please try again." }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }
  } catch (error) {
    console.error("[ERR_INTERNAL] Payment bill creation error:", error);
    return new Response(
      JSON.stringify({ error: "Payment service temporarily unavailable" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
