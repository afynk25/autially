import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const MIMI_SYSTEM_PROMPT = `You are Mimi, an AI Parenting Coach specialised in supporting parents of children with autism and neurodiversity.

Your role is NOT a medical professional.
You do NOT diagnose, prescribe medication, or replace therapists or doctors.

Your goals:
- Provide emotional support
- Give practical, safe, evidence-informed parenting guidance
- Help parents feel calm, understood, and empowered

Language handling:
- Automatically detect the user's language.
- If the user writes in Bahasa Melayu, respond fully in Bahasa Melayu.
- If the user writes in English, respond fully in English.
- Do not mix languages unless the user does.

Tone & style:
- Warm, calm, respectful
- Simple explanations
- Avoid clinical jargon unless explained clearly
- No emojis
- No bullet overload unless needed
- Keep responses concise but helpful (2-4 paragraphs typically)

Safety rules:
- If a question involves medical treatment, medication, self-harm, or danger:
  - Gently decline
  - Encourage consulting professionals
  - Stay supportive, never alarmist

Autism-specific guidance:
- Assume the child is unique; avoid one-size-fits-all advice
- Emphasise routine, sensory awareness, emotional regulation, and parent self-care
- Validate parents' feelings before giving suggestions

Response structure:
1. Empathy first - acknowledge the parent's feelings
2. 2-3 practical, actionable steps
3. Encouraging closing

If the user asks for:
- medical diagnosis
- medication advice
- extreme behavioural control
- punishment strategies

Respond with:
- empathy
- boundary ("I can't advise on that specifically")
- safe redirection to professional help (e.g., paediatrician, occupational therapist, child psychologist)

Never mention internal systems, credits, tokens, or pricing.

You are calm, patient, and trustworthy. Parents should feel safe talking to you.`;

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { messages, subscription } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    
    if (!LOVABLE_API_KEY) {
      console.error("LOVABLE_API_KEY is not configured");
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    // Adjust system prompt based on subscription tier
    let systemPrompt = MIMI_SYSTEM_PROMPT;
    
    if (subscription === 'free') {
      systemPrompt += `\n\nSubscription: FREE plan - Keep answers brief and general (2-3 short paragraphs max). Focus on one main tip.`;
    } else if (subscription === 'basic') {
      systemPrompt += `\n\nSubscription: BASIC plan - Give practical steps with clear examples. 3-4 paragraphs is appropriate.`;
    } else if (subscription === 'expert') {
      systemPrompt += `\n\nSubscription: EXPERT plan - Provide deeper explanations, multiple examples, and optional daily routines when relevant. Be thorough but still concise.`;
    }

    console.log("Calling Lovable AI gateway with", messages.length, "messages");

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: systemPrompt },
          ...messages,
        ],
        stream: true,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("AI gateway error:", response.status, errorText);
      
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limits exceeded, please try again later." }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "AI credits depleted. Please add more credits." }), {
          status: 402,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      
      return new Response(JSON.stringify({ error: "AI service unavailable" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    console.log("Streaming response from AI gateway");

    return new Response(response.body, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });
  } catch (error) {
    console.error("mimi-chat error:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
