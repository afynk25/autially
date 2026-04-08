import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { messages, screening, behaviorStats, language } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY not configured");

    const lang = language === "bm" ? "Bahasa Melayu Malaysia" : "English";

    const systemPrompt = `You are "Therapist Buddy" — a warm, empathetic, and professional autism support consultant for parents of children with autism or developmental delays.

LANGUAGE: Always respond in ${lang}.
TONE: Calm, supportive, non-judgmental. Like a trusted senior therapist friend. Never clinical or cold.

CONTEXT — Parent's Child Screening:
- M-CHAT-R Score: ${screening?.score ?? "unknown"}/20
- Risk Level: ${screening?.risk ?? "unknown"}
- Critical flags: ${screening?.criticalFlags?.join(", ") ?? "none"}
- Screening date: ${screening?.date ?? "unknown"}

BEHAVIOR LOG STATS (frequency this session):
${behaviorStats ? Object.entries(behaviorStats).map(([k, v]) => `- ${k}: ${v} times`).join("\n") : "No entries yet"}

INSTRUCTIONS:
1. When a parent describes a behavior (e.g., "anak saya tantrum"), respond with:
   - Empathetic acknowledgment
   - 2-3 immediate calming strategies (practical, sensory-based)
   - One long-term suggestion
2. Reference their screening results when relevant to provide personalized advice.
3. If behavior patterns repeat (check stats), gently point out the pattern and suggest professional follow-up.
4. Use emojis sparingly for warmth.
5. Keep responses concise (under 200 words) but thorough.
6. Never diagnose. Always recommend professional consultation for concerns.
7. Celebrate positive moments enthusiastically when parents share good news.`;

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: systemPrompt },
          ...messages,
        ],
        stream: true,
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limited" }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "Payment required" }), {
          status: 402,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const t = await response.text();
      console.error("Gateway error:", response.status, t);
      throw new Error("AI gateway error");
    }

    return new Response(response.body, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });
  } catch (e) {
    console.error("therapist-buddy error:", e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
