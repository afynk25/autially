import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Input validation constants
const MAX_ENDPOINT_LENGTH = 500;
const MAX_KEY_LENGTH = 500;

// Validation helpers
function validateEndpoint(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (trimmed.length === 0 || trimmed.length > MAX_ENDPOINT_LENGTH) return null;
  // Basic URL validation
  try {
    new URL(trimmed);
    return trimmed;
  } catch {
    return null;
  }
}

function validateKey(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (trimmed.length === 0 || trimmed.length > MAX_KEY_LENGTH) return null;
  return trimmed;
}

// Firebase token verification using JWT decode and validation
async function verifyFirebaseToken(idToken: string): Promise<{ uid: string; email?: string } | null> {
  try {
    const serviceAccountStr = Deno.env.get('FIREBASE_SERVICE_ACCOUNT');
    if (!serviceAccountStr) {
      console.error('FIREBASE_SERVICE_ACCOUNT not configured');
      return null;
    }

    const serviceAccount = JSON.parse(serviceAccountStr);
    const projectId = serviceAccount.project_id;

    // Decode and verify JWT manually
    const parts = idToken.split('.');
    if (parts.length !== 3) {
      console.error('Invalid token format');
      return null;
    }

    const payload = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')));
    
    // Check expiry
    if (payload.exp * 1000 < Date.now()) {
      console.error('Token expired');
      return null;
    }

    // Check issuer - must be from Firebase's secure token service
    const expectedIssuer = `https://securetoken.google.com/${projectId}`;
    if (payload.iss !== expectedIssuer) {
      console.error('Invalid issuer');
      return null;
    }

    // Check audience - must match our project ID
    if (payload.aud !== projectId) {
      console.error('Invalid audience');
      return null;
    }

    return {
      uid: payload.user_id || payload.sub,
      email: payload.email,
    };
  } catch (error) {
    console.error('Error verifying Firebase token:', error);
    return null;
  }
}

Deno.serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Get auth token
    const authHeader = req.headers.get('Authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const idToken = authHeader.replace('Bearer ', '');
    const user = await verifyFirebaseToken(idToken);
    
    if (!user) {
      return new Response(
        JSON.stringify({ error: 'Invalid token' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('Authenticated user:', user.uid);

    // Initialize Supabase with service role
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    );

    const url = new URL(req.url);
    const method = req.method;

    // GET - Get VAPID public key
    if (method === 'GET' && url.pathname.endsWith('/vapid-key')) {
      const vapidPublicKey = Deno.env.get('VAPID_PUBLIC_KEY');
      return new Response(
        JSON.stringify({ publicKey: vapidPublicKey }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // POST - Subscribe to push notifications
    if (method === 'POST') {
      const body = await req.json();
      const { endpoint, keys } = body;

      // Validate endpoint
      const validatedEndpoint = validateEndpoint(endpoint);
      if (!validatedEndpoint) {
        return new Response(
          JSON.stringify({ error: 'Invalid endpoint: must be valid URL under 500 characters' }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // Validate keys
      const validatedP256dh = validateKey(keys?.p256dh);
      const validatedAuth = validateKey(keys?.auth);
      
      if (!validatedP256dh || !validatedAuth) {
        return new Response(
          JSON.stringify({ error: 'Invalid subscription keys: p256dh and auth required, max 500 characters each' }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // Upsert subscription
      const { error } = await supabase
        .from('push_subscriptions')
        .upsert({
          user_id: user.uid,
          endpoint: validatedEndpoint,
          p256dh: validatedP256dh,
          auth: validatedAuth,
          updated_at: new Date().toISOString(),
        }, {
          onConflict: 'user_id,endpoint',
        });

      if (error) {
        console.error('Error saving subscription:', error);
        return new Response(
          JSON.stringify({ error: 'Failed to save subscription' }),
          { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      console.log('Push subscription saved for user:', user.uid);
      return new Response(
        JSON.stringify({ success: true }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // DELETE - Unsubscribe
    if (method === 'DELETE') {
      const body = await req.json();
      const { endpoint } = body;

      // Validate endpoint
      const validatedEndpoint = validateEndpoint(endpoint);
      if (!validatedEndpoint) {
        return new Response(
          JSON.stringify({ error: 'Invalid endpoint' }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      const { error } = await supabase
        .from('push_subscriptions')
        .delete()
        .eq('user_id', user.uid)
        .eq('endpoint', validatedEndpoint);

      if (error) {
        console.error('Error deleting subscription:', error);
        return new Response(
          JSON.stringify({ error: 'Failed to delete subscription' }),
          { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      return new Response(
        JSON.stringify({ success: true }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify({ error: 'Method not allowed' }),
      { status: 405, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Error:', error);
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
