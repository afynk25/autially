import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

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

    console.log("ToyyibPay callback received:", {
      billCode,
      refNo,
      status,
      reason,
      orderRef,
    });

    // Status: 1 = Success, 2 = Pending, 3 = Failed
    if (status === "1") {
      console.log("Payment successful for bill:", billCode);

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
        // Note: Since we're using Firebase for user profiles, 
        // we'll log this for now. In a full implementation,
        // you would update the user's subscription in Firebase or Supabase.
        console.log("Updating subscription for user:", userId, "to plan:", plan);

        // For now, we'll create a record in a payments table if it exists
        // This can be expanded later to update the user's subscription
        
        return new Response(
          JSON.stringify({ 
            success: true, 
            message: "Payment processed successfully",
            userId,
            plan,
          }),
          { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
    } else if (status === "2") {
      console.log("Payment pending for bill:", billCode);
    } else {
      console.log("Payment failed for bill:", billCode, "Reason:", reason);
    }

    return new Response(
      JSON.stringify({ 
        success: status === "1", 
        status,
        billCode,
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Error processing ToyyibPay callback:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
