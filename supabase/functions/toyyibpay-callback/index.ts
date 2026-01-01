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
    // ToyyibPay sends callback as form data
    const formData = await req.formData();
    
    const billCode = formData.get("billcode") as string;
    const refNo = formData.get("refno") as string;
    const status = formData.get("status") as string;
    const reason = formData.get("reason") as string;
    const orderRef = formData.get("order_id") as string || formData.get("billExternalReferenceNo") as string;

    console.log("[INFO] Payment callback received, status:", status);

    // Status: 1 = Success, 2 = Pending, 3 = Failed
    if (status === "1") {
      console.log("[INFO] Payment successful for reference:", billCode);

      // Parse the external reference to get userId and plan
      // Format: userId_plan_timestamp
      let userId: string | null = null;
      let plan: string | null = null;

      if (orderRef) {
        const parts = orderRef.split("_");
        if (parts.length >= 2) {
          userId = parts[0];
          plan = parts[1];
        }
      }

      if (userId && plan) {
        console.log("[INFO] Subscription update pending for user");
        
        return new Response(
          JSON.stringify({ 
            success: true, 
            message: "Payment processed successfully"
          }),
          { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
    } else if (status === "2") {
      console.log("[INFO] Payment pending");
    } else {
      console.log("[INFO] Payment not completed");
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
