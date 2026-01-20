import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Initialize Firebase Admin for token verification
async function verifyFirebaseToken(idToken: string): Promise<{ uid: string; email?: string } | null> {
  try {
    const serviceAccountJson = Deno.env.get('FIREBASE_SERVICE_ACCOUNT');
    if (!serviceAccountJson) {
      console.error('FIREBASE_SERVICE_ACCOUNT not configured');
      return null;
    }

    const serviceAccount = JSON.parse(serviceAccountJson);
    const projectId = serviceAccount.project_id;

    // Verify the token by calling Firebase's token verification endpoint
    // We'll use the public keys to verify the JWT
    const response = await fetch(
      `https://www.googleapis.com/identitytoolkit/v3/relyingparty/getAccountInfo?key=${Deno.env.get('FIREBASE_WEB_API_KEY') || 'AIzaSyDsLwkKmk7HbqEKM5o-J3he0N6mz0eBZfA'}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
      }
    );

    if (!response.ok) {
      console.error('Firebase token verification failed:', await response.text());
      return null;
    }

    const data = await response.json();
    if (data.users && data.users.length > 0) {
      return {
        uid: data.users[0].localId,
        email: data.users[0].email,
      };
    }

    return null;
  } catch (error) {
    console.error('Error verifying Firebase token:', error);
    return null;
  }
}

// Get user's subscription plan from Firestore via REST API
async function getUserPlan(userId: string): Promise<string> {
  try {
    const serviceAccountJson = Deno.env.get('FIREBASE_SERVICE_ACCOUNT');
    if (!serviceAccountJson) {
      console.log('No service account, defaulting to free plan');
      return 'free';
    }

    const serviceAccount = JSON.parse(serviceAccountJson);
    const projectId = serviceAccount.project_id;

    // Get access token for Firestore REST API
    const accessToken = await getFirebaseAccessToken(serviceAccount);
    if (!accessToken) {
      console.log('Could not get access token, defaulting to free plan');
      return 'free';
    }

    // Fetch user document from Firestore
    const response = await fetch(
      `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/users/${userId}`,
      {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
      }
    );

    if (!response.ok) {
      console.log('User document not found, defaulting to free plan');
      return 'free';
    }

    const doc = await response.json();
    
    // Check subscription field
    const subscriptionField = doc.fields?.subscription?.stringValue;
    if (subscriptionField && ['expert', 'expert_plus'].includes(subscriptionField)) {
      return subscriptionField;
    }

    return 'free';
  } catch (error) {
    console.error('Error getting user plan:', error);
    return 'free';
  }
}

// Get Firebase access token using service account
async function getFirebaseAccessToken(serviceAccount: any): Promise<string | null> {
  try {
    const now = Math.floor(Date.now() / 1000);
    const exp = now + 3600;

    // Create JWT header and claims
    const header = { alg: 'RS256', typ: 'JWT' };
    const claims = {
      iss: serviceAccount.client_email,
      scope: 'https://www.googleapis.com/auth/datastore',
      aud: 'https://oauth2.googleapis.com/token',
      iat: now,
      exp: exp,
    };

    // Encode header and claims
    const encoder = new TextEncoder();
    const headerB64 = btoa(JSON.stringify(header)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
    const claimsB64 = btoa(JSON.stringify(claims)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
    const signatureInput = `${headerB64}.${claimsB64}`;

    // Import the private key and sign
    const privateKeyPem = serviceAccount.private_key;
    const pemContents = privateKeyPem
      .replace('-----BEGIN PRIVATE KEY-----', '')
      .replace('-----END PRIVATE KEY-----', '')
      .replace(/\s/g, '');
    
    const binaryKey = Uint8Array.from(atob(pemContents), c => c.charCodeAt(0));
    
    const cryptoKey = await crypto.subtle.importKey(
      'pkcs8',
      binaryKey,
      { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
      false,
      ['sign']
    );

    const signature = await crypto.subtle.sign(
      'RSASSA-PKCS1-v1_5',
      cryptoKey,
      encoder.encode(signatureInput)
    );

    const signatureB64 = btoa(String.fromCharCode(...new Uint8Array(signature)))
      .replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');

    const jwt = `${signatureInput}.${signatureB64}`;

    // Exchange JWT for access token
    const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: `grant_type=urn:ietf:params:oauth:grant-type:jwt-bearer&assertion=${jwt}`,
    });

    if (!tokenResponse.ok) {
      console.error('Token exchange failed:', await tokenResponse.text());
      return null;
    }

    const tokenData = await tokenResponse.json();
    return tokenData.access_token;
  } catch (error) {
    console.error('Error getting access token:', error);
    return null;
  }
}

const FREE_REMINDER_LIMIT = 3;

Deno.serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Extract Firebase ID token from Authorization header
    const authHeader = req.headers.get('Authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return new Response(
        JSON.stringify({ error: 'Missing or invalid authorization header' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const idToken = authHeader.replace('Bearer ', '');
    const firebaseUser = await verifyFirebaseToken(idToken);

    if (!firebaseUser) {
      return new Response(
        JSON.stringify({ error: 'Invalid or expired token' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const userId = firebaseUser.uid;
    console.log(`Authenticated user: ${userId}`);

    // Initialize Supabase client with service role
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const url = new URL(req.url);
    const method = req.method;
    const pathParts = url.pathname.split('/').filter(Boolean);
    const reminderId = pathParts.length > 2 ? pathParts[2] : null;

    // Handle different operations
    switch (method) {
      case 'GET': {
        // List reminders for user
        const { data, error } = await supabase
          .from('reminders')
          .select('*')
          .eq('user_id', userId)
          .order('event_date', { ascending: true })
          .order('event_time', { ascending: true });

        if (error) {
          console.error('Error fetching reminders:', error);
          return new Response(
            JSON.stringify({ error: 'Failed to fetch reminders' }),
            { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        return new Response(
          JSON.stringify({ data }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      case 'POST': {
        // Create reminder - check plan limits first
        const userPlan = await getUserPlan(userId);
        console.log(`User ${userId} has plan: ${userPlan}`);

        // Check current reminder count for free users
        if (userPlan === 'free') {
          const { count, error: countError } = await supabase
            .from('reminders')
            .select('*', { count: 'exact', head: true })
            .eq('user_id', userId);

          if (countError) {
            console.error('Error counting reminders:', countError);
            return new Response(
              JSON.stringify({ error: 'Failed to check reminder limit' }),
              { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            );
          }

          if ((count || 0) >= FREE_REMINDER_LIMIT) {
            return new Response(
              JSON.stringify({ 
                error: 'LIMIT_REACHED',
                message: 'Pelan percuma terhad kepada 3 reminder 🤍',
                message_en: 'Free plan limited to 3 reminders 🤍'
              }),
              { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            );
          }
        }

        const body = await req.json();
        
        const reminderData = {
          user_id: userId, // Always set from authenticated user
          title: body.title?.trim(),
          event_type: body.event_type,
          event_date: body.event_date,
          event_time: body.event_time,
          location: body.location?.trim() || null,
          notes: body.notes?.trim() || null,
          repeat_days: body.repeat_days || null,
          child_id: body.child_id || null,
          reminder_enabled: body.reminder_enabled ?? true,
          timezone: body.timezone || 'Asia/Kuala_Lumpur',
        };

        const { data, error } = await supabase
          .from('reminders')
          .insert(reminderData)
          .select()
          .single();

        if (error) {
          console.error('Error creating reminder:', error);
          return new Response(
            JSON.stringify({ error: 'Failed to create reminder' }),
            { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        return new Response(
          JSON.stringify({ data }),
          { status: 201, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      case 'PUT':
      case 'PATCH': {
        if (!reminderId) {
          return new Response(
            JSON.stringify({ error: 'Reminder ID required' }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        const body = await req.json();
        
        // First verify ownership
        const { data: existing, error: checkError } = await supabase
          .from('reminders')
          .select('id')
          .eq('id', reminderId)
          .eq('user_id', userId)
          .single();

        if (checkError || !existing) {
          return new Response(
            JSON.stringify({ error: 'Reminder not found or access denied' }),
            { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        const updates: Record<string, any> = {};
        if (body.title !== undefined) updates.title = body.title?.trim();
        if (body.event_type !== undefined) updates.event_type = body.event_type;
        if (body.event_date !== undefined) updates.event_date = body.event_date;
        if (body.event_time !== undefined) updates.event_time = body.event_time;
        if (body.location !== undefined) updates.location = body.location?.trim() || null;
        if (body.notes !== undefined) updates.notes = body.notes?.trim() || null;
        if (body.repeat_days !== undefined) updates.repeat_days = body.repeat_days;
        if (body.child_id !== undefined) updates.child_id = body.child_id || null;
        if (body.reminder_enabled !== undefined) updates.reminder_enabled = body.reminder_enabled;

        const { data, error } = await supabase
          .from('reminders')
          .update(updates)
          .eq('id', reminderId)
          .eq('user_id', userId)
          .select()
          .single();

        if (error) {
          console.error('Error updating reminder:', error);
          return new Response(
            JSON.stringify({ error: 'Failed to update reminder' }),
            { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        return new Response(
          JSON.stringify({ data }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      case 'DELETE': {
        if (!reminderId) {
          return new Response(
            JSON.stringify({ error: 'Reminder ID required' }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        // Verify ownership and delete
        const { error } = await supabase
          .from('reminders')
          .delete()
          .eq('id', reminderId)
          .eq('user_id', userId);

        if (error) {
          console.error('Error deleting reminder:', error);
          return new Response(
            JSON.stringify({ error: 'Failed to delete reminder' }),
            { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        return new Response(
          JSON.stringify({ success: true }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      default:
        return new Response(
          JSON.stringify({ error: 'Method not allowed' }),
          { status: 405, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
    }
  } catch (error) {
    console.error('Unexpected error:', error);
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
