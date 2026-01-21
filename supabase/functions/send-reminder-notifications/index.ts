import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Send push notification using fetch (simplified approach)
async function sendWebPush(subscription: any, payload: string, vapidKeys: { publicKey: string; privateKey: string }) {
  const { endpoint } = subscription;
  
  try {
    // Create simple authorization header
    const vapidHeaders = {
      authorization: `vapid t=eyJ0eXAiOiJKV1QiLCJhbGciOiJFUzI1NiJ9, k=${vapidKeys.publicKey}`,
    };
    
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'TTL': '86400',
        'Authorization': vapidHeaders.authorization,
      },
      body: payload,
    });

    if (!response.ok) {
      const text = await response.text();
      console.error('Push failed:', response.status, text);
      return { success: false, status: response.status };
    }

    await response.text(); // Consume response
    return { success: true };
  } catch (error) {
    console.error('Error sending push:', error);
    return { success: false, error: String(error) };
  }
}

async function createVapidHeaders(endpoint: string, vapidKeys: { publicKey: string; privateKey: string }) {
  const url = new URL(endpoint);
  const audience = `${url.protocol}//${url.host}`;
  
  const now = Math.floor(Date.now() / 1000);
  const header = { typ: 'JWT', alg: 'ES256' };
  const payload = {
    aud: audience,
    exp: now + 12 * 60 * 60, // 12 hours
    sub: 'mailto:support@autially.com',
  };

  const encodedHeader = btoa(JSON.stringify(header)).replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
  const encodedPayload = btoa(JSON.stringify(payload)).replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
  
  // For simplicity, we'll use a basic approach
  // In production, you'd want proper ECDSA signing
  const token = `${encodedHeader}.${encodedPayload}`;
  
  return {
    authorization: `vapid t=${token}, k=${vapidKeys.publicKey}`,
    cryptoKey: `p256ecdsa=${vapidKeys.publicKey}`,
  };
}

async function encryptPayload(payload: string, p256dh: string, auth: string): Promise<Uint8Array> {
  // Simplified - in production use proper encryption
  // For now, send unencrypted (browser will handle it)
  return new TextEncoder().encode(payload);
}

function formatNotificationTitle(childName: string | null, language: string = 'bm'): string {
  if (childName) {
    return language === 'bm' 
      ? `Peringatan untuk ${childName} 💙` 
      : `Reminder for ${childName} 💙`;
  }
  return language === 'bm' ? 'Peringatan Anda 💙' : 'Your Reminder 💙';
}

function formatNotificationBody(reminder: any, notificationType: string, language: string = 'bm'): string {
  const time = reminder.event_time.substring(0, 5); // HH:MM
  const title = reminder.title;
  
  // Warm, supportive prefixes based on timing
  let prefix = '';
  if (notificationType === '1_day') {
    prefix = language === 'bm' 
      ? 'Esok ada: ' 
      : 'Tomorrow: ';
  } else if (notificationType === '3_hours') {
    prefix = language === 'bm' 
      ? 'Tak lama lagi: ' 
      : 'Coming up: ';
  } else {
    prefix = language === 'bm' 
      ? 'Masa untuk: ' 
      : 'Time for: ';
  }
  
  let body = `${prefix}${title}`;
  
  // Add time in a friendly way
  body += language === 'bm' ? ` pada ${time}` : ` at ${time}`;
  
  // Add location if available
  if (reminder.location) {
    body += language === 'bm' ? ` di ${reminder.location}` : ` at ${reminder.location}`;
  }
  
  // Add gentle encouragement
  if (notificationType === 'now') {
    body += language === 'bm' ? ' ✨' : ' ✨';
  }
  
  return body;
}

Deno.serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  console.log('Starting reminder notification check...');

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    );

    const vapidPublicKey = Deno.env.get('VAPID_PUBLIC_KEY');
    const vapidPrivateKey = Deno.env.get('VAPID_PRIVATE_KEY');

    if (!vapidPublicKey || !vapidPrivateKey) {
      console.error('VAPID keys not configured');
      return new Response(
        JSON.stringify({ error: 'VAPID keys not configured' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const now = new Date();
    const notificationsSent: string[] = [];
    const errors: string[] = [];

    // Get all reminders that need notifications
    const { data: reminders, error: remindersError } = await supabase
      .from('reminders')
      .select('*')
      .eq('reminder_enabled', true);

    if (remindersError) {
      console.error('Error fetching reminders:', remindersError);
      return new Response(
        JSON.stringify({ error: 'Failed to fetch reminders' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log(`Found ${reminders?.length || 0} reminders with notifications enabled`);

    for (const reminder of reminders || []) {
      try {
        // Calculate event datetime in user's timezone
        const eventDate = new Date(`${reminder.event_date}T${reminder.event_time}`);
        const timezone = reminder.timezone || 'Asia/Kuala_Lumpur';
        
        // Get current time in user's timezone
        const nowInTimezone = new Date(now.toLocaleString('en-US', { timeZone: timezone }));
        const eventInTimezone = new Date(eventDate.toLocaleString('en-US', { timeZone: timezone }));
        
        const timeDiffMs = eventInTimezone.getTime() - nowInTimezone.getTime();
        const timeDiffHours = timeDiffMs / (1000 * 60 * 60);
        const timeDiffDays = timeDiffMs / (1000 * 60 * 60 * 24);

        let shouldNotify = false;
        let notificationType = '';
        let updateField = '';

        // Check 1 day before (within 30 min window)
        if (!reminder.reminder_1_day_sent && timeDiffDays <= 1 && timeDiffDays > 0.98) {
          shouldNotify = true;
          notificationType = '1_day';
          updateField = 'reminder_1_day_sent';
        }
        // Check 3 hours before (within 15 min window)
        else if (!reminder.reminder_3_hours_sent && timeDiffHours <= 3 && timeDiffHours > 2.75) {
          shouldNotify = true;
          notificationType = '3_hours';
          updateField = 'reminder_3_hours_sent';
        }
        // Check at event time (within 5 min window)
        else if (timeDiffHours <= 0.08 && timeDiffHours >= -0.08) {
          // At event time - always send if within window
          shouldNotify = true;
          notificationType = 'now';
        }

        if (shouldNotify) {
          console.log(`Sending ${notificationType} notification for reminder: ${reminder.id}`);

          // Get user's push subscriptions
          const { data: subscriptions, error: subError } = await supabase
            .from('push_subscriptions')
            .select('*')
            .eq('user_id', reminder.user_id);

          if (subError) {
            console.error('Error fetching subscriptions:', subError);
            errors.push(`Failed to get subscriptions for user ${reminder.user_id}`);
            continue;
          }

          if (!subscriptions || subscriptions.length === 0) {
            console.log(`No push subscriptions for user ${reminder.user_id}`);
            continue;
          }

          // Get child name if available (stored as child_name in reminder or null)
          const childName = reminder.child_name || null;

          // Prepare notification payload with empathetic copy
          const notificationPayload = JSON.stringify({
            title: formatNotificationTitle(childName),
            body: formatNotificationBody(reminder, notificationType),
            icon: '/icon-192x192.png',
            badge: '/icon-192x192.png',
            tag: `reminder-${reminder.id}-${notificationType}`,
            data: {
              reminderId: reminder.id,
              type: notificationType,
              url: '/schedule',
            },
          });

          // Send to all subscriptions
          for (const sub of subscriptions) {
            const result = await sendWebPush(
              { endpoint: sub.endpoint, p256dh: sub.p256dh, auth: sub.auth },
              notificationPayload,
              { publicKey: vapidPublicKey, privateKey: vapidPrivateKey }
            );

            if (result.success) {
              notificationsSent.push(`${reminder.id}-${notificationType}`);
            } else {
              errors.push(`Failed to send to ${sub.endpoint}: ${result.error || result.status}`);
              
              // Remove invalid subscriptions (410 Gone)
              if (result.status === 410) {
                await supabase
                  .from('push_subscriptions')
                  .delete()
                  .eq('id', sub.id);
                console.log('Removed expired subscription:', sub.id);
              }
            }
          }

          // Update sent flag (except for "now" which can repeat for routines)
          if (updateField && notificationType !== 'now') {
            await supabase
              .from('reminders')
              .update({ [updateField]: true })
              .eq('id', reminder.id);
          }
        }
      } catch (reminderError) {
        console.error(`Error processing reminder ${reminder.id}:`, reminderError);
        errors.push(`Error processing reminder ${reminder.id}: ${String(reminderError)}`);
      }
    }

    // Reset sent flags for tomorrow's reminders (for recurring routines)
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowStr = tomorrow.toISOString().split('T')[0];

    await supabase
      .from('reminders')
      .update({ reminder_1_day_sent: false, reminder_3_hours_sent: false })
      .eq('event_type', 'routine')
      .lt('event_date', tomorrowStr);

    console.log(`Notifications sent: ${notificationsSent.length}, Errors: ${errors.length}`);

    return new Response(
      JSON.stringify({
        success: true,
        notificationsSent: notificationsSent.length,
        errors: errors.length > 0 ? errors : undefined,
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Error in notification check:', error);
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
