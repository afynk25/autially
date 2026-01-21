import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Input validation constants
const MAX_TITLE_LENGTH = 200;
const MAX_NOTES_LENGTH = 2000;
const MAX_LOCATION_LENGTH = 500;
const MAX_TIMEZONE_LENGTH = 100;
const MAX_CHILD_ID_LENGTH = 200;
const VALID_EVENT_TYPES = ['routine', 'appointment'];
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const TIME_REGEX = /^\d{2}:\d{2}(:\d{2})?$/;

// Validation helpers
function validateString(value: unknown, maxLength: number): string | null {
  if (value === undefined || value === null) return null;
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (trimmed.length === 0) return null;
  if (trimmed.length > maxLength) return null;
  return trimmed;
}

function validateRequiredString(value: unknown, maxLength: number): string | false {
  const result = validateString(value, maxLength);
  if (result === null) return false;
  return result;
}

function validateEventType(value: unknown): string | false {
  if (typeof value !== 'string') return false;
  if (!VALID_EVENT_TYPES.includes(value)) return false;
  return value;
}

function validateDate(value: unknown): string | false {
  if (typeof value !== 'string') return false;
  if (!DATE_REGEX.test(value)) return false;
  // Basic date validation
  const date = new Date(value);
  if (isNaN(date.getTime())) return false;
  return value;
}

function validateTime(value: unknown): string | false {
  if (typeof value !== 'string') return false;
  if (!TIME_REGEX.test(value)) return false;
  return value;
}

function validateRepeatDays(value: unknown): number[] | null {
  if (value === undefined || value === null) return null;
  if (!Array.isArray(value)) return null;
  if (value.length > 7) return null;
  for (const day of value) {
    if (typeof day !== 'number' || day < 0 || day > 6 || !Number.isInteger(day)) {
      return null;
    }
  }
  return value;
}

// Initialize Firebase Admin for token verification
async function verifyFirebaseToken(idToken: string): Promise<{ uid: string; email?: string } | null> {
  try {
    const serviceAccountJson = Deno.env.get('FIREBASE_SERVICE_ACCOUNT');
    if (!serviceAccountJson) {
      console.error('FIREBASE_SERVICE_ACCOUNT not configured');
      return null;
    }

    const serviceAccount = JSON.parse(serviceAccountJson);

    // Get Firebase Web API Key from environment (required, no fallback)
    const apiKey = Deno.env.get('FIREBASE_WEB_API_KEY');
    if (!apiKey) {
      console.error('FIREBASE_WEB_API_KEY not configured');
      return null;
    }

    // Verify the token by calling Firebase's token verification endpoint
    const response = await fetch(
      `https://www.googleapis.com/identitytoolkit/v3/relyingparty/getAccountInfo?key=${apiKey}`,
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
        
        // Validate required fields
        const title = validateRequiredString(body.title, MAX_TITLE_LENGTH);
        if (!title) {
          return new Response(
            JSON.stringify({ error: 'Invalid title: must be 1-200 characters' }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        const eventType = validateEventType(body.event_type);
        if (!eventType) {
          return new Response(
            JSON.stringify({ error: 'Invalid event_type: must be "routine" or "appointment"' }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        const eventDate = validateDate(body.event_date);
        if (!eventDate) {
          return new Response(
            JSON.stringify({ error: 'Invalid event_date: must be YYYY-MM-DD format' }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        const eventTime = validateTime(body.event_time);
        if (!eventTime) {
          return new Response(
            JSON.stringify({ error: 'Invalid event_time: must be HH:MM format' }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        // Validate optional fields
        const location = validateString(body.location, MAX_LOCATION_LENGTH);
        const notes = validateString(body.notes, MAX_NOTES_LENGTH);
        const repeatDays = validateRepeatDays(body.repeat_days);
        const childId = validateString(body.child_id, MAX_CHILD_ID_LENGTH);
        const timezone = validateString(body.timezone, MAX_TIMEZONE_LENGTH) || 'Asia/Kuala_Lumpur';
        const reminderEnabled = typeof body.reminder_enabled === 'boolean' ? body.reminder_enabled : true;

        const reminderData = {
          user_id: userId, // Always set from authenticated user
          title,
          event_type: eventType,
          event_date: eventDate,
          event_time: eventTime,
          location,
          notes,
          repeat_days: repeatDays,
          child_id: childId,
          reminder_enabled: reminderEnabled,
          timezone,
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
        
        // Validate and apply updates
        if (body.title !== undefined) {
          const title = validateRequiredString(body.title, MAX_TITLE_LENGTH);
          if (!title) {
            return new Response(
              JSON.stringify({ error: 'Invalid title: must be 1-200 characters' }),
              { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            );
          }
          updates.title = title;
        }
        
        if (body.event_type !== undefined) {
          const eventType = validateEventType(body.event_type);
          if (!eventType) {
            return new Response(
              JSON.stringify({ error: 'Invalid event_type: must be "routine" or "appointment"' }),
              { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            );
          }
          updates.event_type = eventType;
        }
        
        if (body.event_date !== undefined) {
          const eventDate = validateDate(body.event_date);
          if (!eventDate) {
            return new Response(
              JSON.stringify({ error: 'Invalid event_date: must be YYYY-MM-DD format' }),
              { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            );
          }
          updates.event_date = eventDate;
        }
        
        if (body.event_time !== undefined) {
          const eventTime = validateTime(body.event_time);
          if (!eventTime) {
            return new Response(
              JSON.stringify({ error: 'Invalid event_time: must be HH:MM format' }),
              { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            );
          }
          updates.event_time = eventTime;
        }
        
        if (body.location !== undefined) {
          updates.location = validateString(body.location, MAX_LOCATION_LENGTH);
        }
        
        if (body.notes !== undefined) {
          updates.notes = validateString(body.notes, MAX_NOTES_LENGTH);
        }
        
        if (body.repeat_days !== undefined) {
          const repeatDays = validateRepeatDays(body.repeat_days);
          if (body.repeat_days !== null && repeatDays === null) {
            return new Response(
              JSON.stringify({ error: 'Invalid repeat_days: must be array of 0-6' }),
              { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            );
          }
          updates.repeat_days = repeatDays;
        }
        
        if (body.child_id !== undefined) {
          updates.child_id = validateString(body.child_id, MAX_CHILD_ID_LENGTH);
        }
        
        if (body.reminder_enabled !== undefined) {
          if (typeof body.reminder_enabled !== 'boolean') {
            return new Response(
              JSON.stringify({ error: 'Invalid reminder_enabled: must be boolean' }),
              { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            );
          }
          updates.reminder_enabled = body.reminder_enabled;
        }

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
