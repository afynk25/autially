import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const VERSION = "v1.1.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  console.log(`[${VERSION}] set-admin function called`);
  
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { email, action = "add" } = await req.json();
    console.log(`[${VERSION}] Processing request for email: ${email}, action: ${action}`);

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

    console.log(`[${VERSION}] Firebase project: ${serviceAccount.project_id}`);

    // Get access token for Firebase Admin using proper OAuth2 scope
    const now = Math.floor(Date.now() / 1000);
    const header = { alg: "RS256", typ: "JWT" };
    const payload = {
      iss: serviceAccount.client_email,
      sub: serviceAccount.client_email,
      aud: "https://oauth2.googleapis.com/token",
      iat: now,
      exp: now + 3600,
      scope: "https://www.googleapis.com/auth/firebase https://www.googleapis.com/auth/datastore https://www.googleapis.com/auth/identitytoolkit",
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

    const tokenData = await tokenExchangeResponse.json();
    const access_token = tokenData.access_token;
    
    if (!access_token) {
      console.error(`[${VERSION}] Token exchange failed:`, tokenData);
      throw new Error("Failed to get Firebase access token");
    }

    console.log(`[${VERSION}] Got Firebase access token`);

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
    console.log(`[${VERSION}] User lookup response:`, JSON.stringify(userLookupData));
    
    if (!userLookupData.users || userLookupData.users.length === 0) {
      // Try alternative: lookup in Firestore profiles by querying all documents
      console.log(`[${VERSION}] User not found in Firebase Auth, checking Firestore profiles...`);
      
      // Query Firestore for profile with matching parent.email
      const queryUrl = `https://firestore.googleapis.com/v1/projects/${serviceAccount.project_id}/databases/(default)/documents:runQuery`;
      
      const queryResponse = await fetch(queryUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${access_token}`,
        },
        body: JSON.stringify({
          structuredQuery: {
            from: [{ collectionId: "profiles" }],
            where: {
              fieldFilter: {
                field: { fieldPath: "parent.email" },
                op: "EQUAL",
                value: { stringValue: email },
              },
            },
            limit: 1,
          },
        }),
      });

      const queryData = await queryResponse.json();
      console.log(`[${VERSION}] Firestore query response:`, JSON.stringify(queryData));

      if (!queryData[0]?.document) {
        return new Response(
          JSON.stringify({ 
            error: "User not found with this email",
            hint: "Make sure you're logged in and have created a profile. Check if you used Google Sign-In with a different email.",
            _version: VERSION,
          }),
          { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      // Extract user ID from document path
      const docPath = queryData[0].document.name;
      const firebaseUid = docPath.split('/').pop();
      console.log(`[${VERSION}] Found user via Firestore query with UID: ${firebaseUid}`);

      // Continue with this UID
      return await updateUserToAdmin(firebaseUid, email, action, serviceAccount, access_token, corsHeaders);
    }

    const firebaseUid = userLookupData.users[0].localId;
    console.log(`[${VERSION}] Found user with UID: ${firebaseUid}`);

    return await updateUserToAdmin(firebaseUid, email, action, serviceAccount, access_token, corsHeaders);

  } catch (error) {
    console.error(`[${VERSION}] Error:`, error);
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    return new Response(
      JSON.stringify({ error: errorMessage, _version: VERSION }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});

async function updateUserToAdmin(
  firebaseUid: string,
  email: string,
  action: string,
  serviceAccount: any,
  access_token: string,
  corsHeaders: Record<string, string>
) {
  console.log(`[${VERSION}] Updating user ${firebaseUid} to admin`);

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
    console.error(`[${VERSION}] Firestore update error:`, errorText);
    throw new Error(`Failed to update Firestore: ${errorText}`);
  }

  console.log(`[${VERSION}] Firestore profile updated successfully`);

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
    console.log(`[${VERSION}] Removed admin role from Supabase`);
  } else {
    // Add admin role (upsert to avoid duplicates)
    const { error: upsertError } = await supabase
      .from("user_roles")
      .upsert(
        { user_id: firebaseUid, role: "admin" },
        { onConflict: "user_id,role" }
      );

    if (upsertError) {
      console.error(`[${VERSION}] Supabase upsert error:`, upsertError);
      // Don't throw - Firestore update succeeded
    } else {
      console.log(`[${VERSION}] Added admin role to Supabase`);
    }
  }

  return new Response(
    JSON.stringify({
      success: true,
      message: action === "remove" 
        ? `Admin role removed from ${email}` 
        : `${email} is now an admin`,
      uid: firebaseUid,
      _version: VERSION,
    }),
    { headers: { ...corsHeaders, "Content-Type": "application/json" } }
  );
}