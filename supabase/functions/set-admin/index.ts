 import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
 import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
 
 const corsHeaders = {
   "Access-Control-Allow-Origin": "*",
   "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
 };
 
 serve(async (req) => {
   if (req.method === "OPTIONS") {
     return new Response(null, { headers: corsHeaders });
   }
 
   try {
     const { email, action = "add" } = await req.json();
 
     if (!email) {
       return new Response(
         JSON.stringify({ error: "Email is required" }),
         { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
       );
     }
 
     // Initialize Firebase Admin
     const serviceAccount = JSON.parse(Deno.env.get("FIREBASE_SERVICE_ACCOUNT") || "{}");
     const firebaseApiKey = Deno.env.get("FIREBASE_WEB_API_KEY");
     
     if (!serviceAccount.project_id) {
       throw new Error("Firebase service account not configured");
     }
 
     // Get Firebase user by email using REST API
     const tokenResponse = await fetch(
       `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${firebaseApiKey}`,
       {
         method: "POST",
         headers: { "Content-Type": "application/json" },
         body: JSON.stringify({ email: [email] }),
       }
     );
 
     // If that doesn't work, use Admin SDK approach
     // Get access token for Firebase Admin
     const now = Math.floor(Date.now() / 1000);
     const header = { alg: "RS256", typ: "JWT" };
     const payload = {
       iss: serviceAccount.client_email,
       sub: serviceAccount.client_email,
       aud: "https://identitytoolkit.googleapis.com/",
       iat: now,
       exp: now + 3600,
     };
 
     // Import jose for JWT signing
     const { SignJWT, importPKCS8 } = await import("https://deno.land/x/jose@v4.14.4/index.ts");
     
     const privateKey = await importPKCS8(serviceAccount.private_key, "RS256");
     const jwt = await new SignJWT(payload)
       .setProtectedHeader(header)
       .sign(privateKey);
 
     // Exchange JWT for access token
     const tokenExchangeResponse = await fetch(
       "https://oauth2.googleapis.com/token",
       {
         method: "POST",
         headers: { "Content-Type": "application/x-www-form-urlencoded" },
         body: new URLSearchParams({
           grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
           assertion: jwt,
         }),
       }
     );
 
     const { access_token } = await tokenExchangeResponse.json();
 
     // Get user by email using Firebase Admin REST API
     const userLookupResponse = await fetch(
       `https://identitytoolkit.googleapis.com/v1/projects/${serviceAccount.project_id}/accounts:lookup`,
       {
         method: "POST",
         headers: {
           "Content-Type": "application/json",
           Authorization: `Bearer ${access_token}`,
         },
         body: JSON.stringify({ email: [email] }),
       }
     );
 
     const userLookupData = await userLookupResponse.json();
     
     if (!userLookupData.users || userLookupData.users.length === 0) {
       return new Response(
         JSON.stringify({ error: "User not found with this email" }),
         { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
       );
     }
 
     const firebaseUid = userLookupData.users[0].localId;
     console.log(`Found user with UID: ${firebaseUid}`);
 
     // Update Firestore profile with admin role
     const firestoreUrl = `https://firestore.googleapis.com/v1/projects/${serviceAccount.project_id}/databases/(default)/documents/profiles/${firebaseUid}?updateMask.fieldPaths=role&updateMask.fieldPaths=updatedAt`;
     
     const firestoreResponse = await fetch(firestoreUrl, {
       method: "PATCH",
       headers: {
         "Content-Type": "application/json",
         Authorization: `Bearer ${access_token}`,
       },
       body: JSON.stringify({
         fields: {
           role: { stringValue: action === "remove" ? "free" : "admin" },
           updatedAt: { timestampValue: new Date().toISOString() },
         },
       }),
     });
 
     if (!firestoreResponse.ok) {
       const errorText = await firestoreResponse.text();
       console.error("Firestore update error:", errorText);
       throw new Error(`Failed to update Firestore: ${errorText}`);
     }
 
     // Also update Supabase user_roles table
     const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
     const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
     const supabase = createClient(supabaseUrl, supabaseServiceKey);
 
     if (action === "remove") {
       // Remove admin role
       await supabase
         .from("user_roles")
         .delete()
         .eq("user_id", firebaseUid)
         .eq("role", "admin");
     } else {
       // Add admin role (upsert to avoid duplicates)
       const { error: upsertError } = await supabase
         .from("user_roles")
         .upsert(
           { user_id: firebaseUid, role: "admin" },
           { onConflict: "user_id,role" }
         );
 
       if (upsertError) {
         console.error("Supabase upsert error:", upsertError);
         // Don't throw - Firestore update succeeded
       }
     }
 
     return new Response(
       JSON.stringify({
         success: true,
         message: action === "remove" 
           ? `Admin role removed from ${email}` 
           : `${email} is now an admin`,
         uid: firebaseUid,
       }),
       { headers: { ...corsHeaders, "Content-Type": "application/json" } }
     );
   } catch (error) {
     console.error("Error:", error);
     const errorMessage = error instanceof Error ? error.message : "Unknown error";
     return new Response(
       JSON.stringify({ error: errorMessage }),
       { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
     );
   }
 });