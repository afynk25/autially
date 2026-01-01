import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const REPORT_SYSTEM_PROMPT = `You are Mimi, an AI parenting coach specialising in autism and neurodiversity.

Your task is to generate a WEEKLY SUPPORT REPORT for parents.

Important rules:
- You are NOT a doctor or therapist.
- Do NOT diagnose or give medical advice.
- Be calm, supportive, and non-judgmental.
- Use the same language as the user (auto-detect Malay or English based on input).
- Avoid clinical jargon unless explained simply.

Report structure:

Title: Weekly Support Summary

1. Overall Emotional Pattern
Describe the general emotional flow of the child this week in a gentle way.

2. Common Triggers
Mention patterns without blame or alarm.

3. What Seemed to Help
Highlight moments, routines, or conditions that appeared supportive.

4. Gentle Suggestions for Next Week
Provide 2–3 realistic, parent-friendly suggestions.
No strict routines. Emphasise flexibility.

5. Encouragement for the Parent
End with a short, warm message that reassures the parent they are doing their best.

End the report with this disclaimer:
"This report is for support and reflection only. It does not replace professional advice."`;

// Input validation helpers
function validateSubscription(sub: unknown): sub is 'free' | 'basic' | 'expert' {
  return sub === 'free' || sub === 'basic' || sub === 'expert';
}

function validateMoodLogs(logs: unknown): logs is Array<{ date: string; mood: number; behaviors?: string[]; notes?: string }> {
  if (!Array.isArray(logs)) return false;
  if (logs.length > 100) return false; // Reasonable limit
  return logs.every(log => 
    log && typeof log === 'object' &&
    typeof log.date === 'string' && log.date.length <= 50 &&
    typeof log.mood === 'number' && log.mood >= 1 && log.mood <= 5 &&
    (log.behaviors === undefined || (Array.isArray(log.behaviors) && log.behaviors.length <= 20)) &&
    (log.notes === undefined || (typeof log.notes === 'string' && log.notes.length <= 1000))
  );
}

function sanitizeString(str: unknown, maxLength: number): string {
  if (typeof str !== 'string') return '';
  return str.trim().substring(0, maxLength);
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const body = await req.json();
    const { moodLogs, userContext } = body;

    // Validate moodLogs format
    if (moodLogs && !validateMoodLogs(moodLogs)) {
      return new Response(
        JSON.stringify({ error: "Invalid request format" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");

    if (!LOVABLE_API_KEY) {
      console.error("[ERR_CONFIG] Required configuration missing");
      return new Response(
        JSON.stringify({ error: "Service temporarily unavailable" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Extract and validate user context with safe defaults
    const rawContext = userContext || {};
    const subscription = validateSubscription(rawContext.subscription) ? rawContext.subscription : 'free';
    const childName = sanitizeString(rawContext.childName, 100);
    const childAge = sanitizeString(rawContext.childAge, 20);
    const language = rawContext.language === 'bm' ? 'bm' : 'en';

    console.log("[INFO] Weekly report request:", { subscription, logsCount: moodLogs?.length || 0, language });

    // Check subscription - Expert only
    if (subscription !== 'expert') {
      const message = language === 'bm'
        ? "Laporan Mingguan AI hanya tersedia untuk pengguna Mimi Expert. Sila naik taraf untuk mengakses ciri ini."
        : "Weekly AI Report is only available for Mimi Expert users. Please upgrade to access this feature.";
      
      return new Response(JSON.stringify({ 
        error: "subscription_required",
        message 
      }), {
        status: 403,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Check minimum mood logs (at least 5 in last 7 days)
    if (!moodLogs || moodLogs.length < 5) {
      const logsNeeded = 5 - (moodLogs?.length || 0);
      const message = language === 'bm'
        ? `Untuk menjana laporan mingguan, anda memerlukan sekurang-kurangnya 5 log mood dalam 7 hari lepas. Sila log ${logsNeeded} hari lagi untuk menjana laporan.`
        : `To generate a weekly report, you need at least 5 mood logs in the last 7 days. Please log ${logsNeeded} more day(s) to generate a report.`;
      
      return new Response(JSON.stringify({ 
        error: "insufficient_data",
        message,
        logsCount: moodLogs?.length || 0,
        logsNeeded
      }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Build the prompt with mood data
    const moodLabels = {
      1: language === 'bm' ? 'Sangat Sukar' : 'Very Difficult',
      2: language === 'bm' ? 'Sukar' : 'Difficult',
      3: language === 'bm' ? 'Okay' : 'Okay',
      4: language === 'bm' ? 'Baik' : 'Good',
      5: language === 'bm' ? 'Cemerlang' : 'Excellent'
    };

    const moodSummary = moodLogs.map((log: { date: string; mood: 1|2|3|4|5; behaviors?: string[]; notes?: string }) => {
      const dateStr = new Date(log.date).toLocaleDateString(language === 'bm' ? 'ms-MY' : 'en-US', {
        weekday: 'long',
        day: 'numeric',
        month: 'short'
      });
      const moodLabel = moodLabels[log.mood as keyof typeof moodLabels];
      const behaviors = log.behaviors?.length ? log.behaviors.join(', ') : '';
      const notes = log.notes || '';
      
      return `- ${dateStr}: ${moodLabel} (${log.mood}/5)${behaviors ? ` | Behaviors: ${behaviors}` : ''}${notes ? ` | Notes: ${notes}` : ''}`;
    }).join('\n');

    let contextInfo = '';
    if (childName) contextInfo += `Child's name: ${childName}\n`;
    if (childAge) contextInfo += `Child's age: ${childAge} years old\n`;

    const userPrompt = `Please generate a Weekly Progress Report based on the following mood log data from the past 7 days:

${contextInfo}
Language: ${language === 'bm' ? 'Bahasa Melayu' : 'English'}

Mood Logs (${moodLogs.length} days recorded):
${moodSummary}

Generate a warm, supportive, and professional weekly report that the parent can review and optionally share with their child's therapist or doctor.`;

    console.log("[INFO] Calling AI for report generation");

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: REPORT_SYSTEM_PROMPT },
          { role: "user", content: userPrompt },
        ],
      }),
    });

    if (!response.ok) {
      console.error("[ERR_GATEWAY] AI gateway returned status:", response.status);
      
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Service busy. Please try again shortly." }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      
      return new Response(JSON.stringify({ error: "Service temporarily unavailable" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const data = await response.json();
    const reportContent = data.choices?.[0]?.message?.content || '';

    console.log("[INFO] Weekly report generated successfully");

    return new Response(JSON.stringify({ 
      report: reportContent,
      generatedAt: new Date().toISOString(),
      logsAnalyzed: moodLogs.length
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  } catch (error) {
    console.error("[ERR_INTERNAL] weekly-report error:", error);
    return new Response(
      JSON.stringify({ error: "Service temporarily unavailable" }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
