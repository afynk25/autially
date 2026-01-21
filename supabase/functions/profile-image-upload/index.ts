import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Validation constants
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED_MIME_TYPES = ["image/jpeg", "image/png", "image/gif", "image/webp"];
const MAX_FILENAME_LENGTH = 255;

// Base64URL decode helper
function base64UrlDecode(str: string): Uint8Array {
  const base64 = str.replace(/-/g, "+").replace(/_/g, "/");
  const padding = "=".repeat((4 - (base64.length % 4)) % 4);
  const binary = atob(base64 + padding);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

// Firebase token verification
interface FirebaseTokenPayload {
  sub: string;
  email?: string;
  aud: string;
  iss: string;
  exp: number;
  iat: number;
}

async function verifyFirebaseToken(idToken: string): Promise<FirebaseTokenPayload | null> {
  try {
    const parts = idToken.split(".");
    if (parts.length !== 3) {
      console.log("Invalid token format");
      return null;
    }

    const payloadJson = new TextDecoder().decode(base64UrlDecode(parts[1]));
    const payload = JSON.parse(payloadJson) as FirebaseTokenPayload;

    // Verify expiration
    const now = Math.floor(Date.now() / 1000);
    if (payload.exp < now) {
      console.log("Token expired");
      return null;
    }

    // Verify issuer
    const firebaseProjectId = Deno.env.get("FIREBASE_PROJECT_ID") || "autially-3df84";
    if (payload.iss !== `https://securetoken.google.com/${firebaseProjectId}`) {
      console.log("Invalid issuer");
      return null;
    }

    // Verify audience
    if (payload.aud !== firebaseProjectId) {
      console.log("Invalid audience");
      return null;
    }

    return payload;
  } catch (error) {
    console.error("Token verification error:", error);
    return null;
  }
}

// Validate file type from content
function validateFileContent(buffer: ArrayBuffer): { valid: boolean; detectedType: string | null } {
  const bytes = new Uint8Array(buffer.slice(0, 12));
  
  // Check for JPEG (FF D8 FF)
  if (bytes[0] === 0xFF && bytes[1] === 0xD8 && bytes[2] === 0xFF) {
    return { valid: true, detectedType: "image/jpeg" };
  }
  
  // Check for PNG (89 50 4E 47 0D 0A 1A 0A)
  if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4E && bytes[3] === 0x47) {
    return { valid: true, detectedType: "image/png" };
  }
  
  // Check for GIF (47 49 46 38)
  if (bytes[0] === 0x47 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x38) {
    return { valid: true, detectedType: "image/gif" };
  }
  
  // Check for WebP (52 49 46 46 ... 57 45 42 50)
  if (bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 &&
      bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50) {
    return { valid: true, detectedType: "image/webp" };
  }
  
  return { valid: false, detectedType: null };
}

Deno.serve(async (req) => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Only allow POST
    if (req.method !== "POST") {
      return new Response(JSON.stringify({ error: "Method not allowed" }), {
        status: 405,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Extract and verify Firebase token
    const authHeader = req.headers.get("Authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ error: "Missing authorization header" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const idToken = authHeader.replace("Bearer ", "");
    const tokenPayload = await verifyFirebaseToken(idToken);

    if (!tokenPayload) {
      return new Response(JSON.stringify({ error: "Invalid or expired token" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const userId = tokenPayload.sub;
    console.log(`Authenticated user: ${userId}`);

    // Parse multipart form data
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const type = formData.get("type") as string | null;

    // Validate required fields
    if (!file) {
      return new Response(JSON.stringify({ error: "No file provided" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (!type || !["parent", "child"].includes(type)) {
      return new Response(JSON.stringify({ error: "Invalid type. Must be 'parent' or 'child'" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Validate file size
    if (file.size > MAX_FILE_SIZE) {
      return new Response(JSON.stringify({ error: "File size exceeds 5MB limit" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Validate MIME type
    if (!ALLOWED_MIME_TYPES.includes(file.type)) {
      return new Response(JSON.stringify({ error: "Invalid file type. Only JPEG, PNG, GIF, and WebP are allowed" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Read file content and validate magic bytes
    const arrayBuffer = await file.arrayBuffer();
    const contentValidation = validateFileContent(arrayBuffer);

    if (!contentValidation.valid) {
      return new Response(JSON.stringify({ error: "File content does not match a valid image format" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Create secure filename (only allow the user to upload to their own folder)
    const timestamp = Date.now();
    const extension = contentValidation.detectedType === "image/jpeg" ? "jpg" :
                      contentValidation.detectedType === "image/png" ? "png" :
                      contentValidation.detectedType === "image/gif" ? "gif" : "webp";
    const filename = `${userId}/${type}_${timestamp}.${extension}`;

    if (filename.length > MAX_FILENAME_LENGTH) {
      return new Response(JSON.stringify({ error: "Filename too long" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    console.log(`Uploading file: ${filename}, size: ${file.size}, type: ${contentValidation.detectedType}`);

    // Create Supabase client with service role key (bypasses RLS)
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

    if (!supabaseUrl || !supabaseServiceKey) {
      console.error("Missing Supabase configuration");
      return new Response(JSON.stringify({ error: "Server configuration error" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Upload to storage using service role
    const { data, error } = await supabase.storage
      .from("profile-images")
      .upload(filename, arrayBuffer, {
        contentType: contentValidation.detectedType!,
        cacheControl: "3600",
        upsert: true,
      });

    if (error) {
      console.error("Storage upload error:", error);
      return new Response(JSON.stringify({ error: "Failed to upload image" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Get public URL
    const { data: publicUrlData } = supabase.storage
      .from("profile-images")
      .getPublicUrl(data.path);

    console.log(`Upload successful: ${publicUrlData.publicUrl}`);

    return new Response(
      JSON.stringify({
        success: true,
        publicUrl: publicUrlData.publicUrl,
        path: data.path,
      }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    console.error("Unexpected error:", error);
    return new Response(JSON.stringify({ error: "Internal server error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
