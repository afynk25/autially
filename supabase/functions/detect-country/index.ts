import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Priority 1: Cloudflare CF-IPCountry header
    const cfCountry = req.headers.get("cf-ipcountry");
    
    if (cfCountry && cfCountry !== "XX" && cfCountry !== "T1") {
      console.log(`[DETECT-COUNTRY] Cloudflare detected: ${cfCountry}`);
      return new Response(
        JSON.stringify({ 
          country: cfCountry,
          source: "cloudflare",
        }),
        { 
          status: 200, 
          headers: { ...corsHeaders, "Content-Type": "application/json" } 
        }
      );
    }

    // Priority 2: X-Vercel-IP-Country (if deployed on Vercel)
    const vercelCountry = req.headers.get("x-vercel-ip-country");
    if (vercelCountry) {
      console.log(`[DETECT-COUNTRY] Vercel detected: ${vercelCountry}`);
      return new Response(
        JSON.stringify({ 
          country: vercelCountry,
          source: "vercel",
        }),
        { 
          status: 200, 
          headers: { ...corsHeaders, "Content-Type": "application/json" } 
        }
      );
    }

    // Priority 3: Accept-Language header as fallback
    const acceptLanguage = req.headers.get("accept-language");
    if (acceptLanguage) {
      const countryFromLang = detectCountryFromLanguage(acceptLanguage);
      if (countryFromLang) {
        console.log(`[DETECT-COUNTRY] Language fallback: ${countryFromLang}`);
        return new Response(
          JSON.stringify({ 
            country: countryFromLang,
            source: "language",
          }),
          { 
            status: 200, 
            headers: { ...corsHeaders, "Content-Type": "application/json" } 
          }
        );
      }
    }

    // Default fallback to Malaysia (base currency)
    console.log("[DETECT-COUNTRY] No detection method worked, defaulting to MY");
    return new Response(
      JSON.stringify({ 
        country: "MY",
        source: "default",
      }),
      { 
        status: 200, 
        headers: { ...corsHeaders, "Content-Type": "application/json" } 
      }
    );
  } catch (error) {
    console.error("[DETECT-COUNTRY] Error:", error);
    return new Response(
      JSON.stringify({ 
        country: "MY",
        source: "error",
        error: "Detection failed",
      }),
      { 
        status: 200, 
        headers: { ...corsHeaders, "Content-Type": "application/json" } 
      }
    );
  }
});

// Detect country from Accept-Language header
function detectCountryFromLanguage(acceptLanguage: string): string | null {
  const languageMap: Record<string, string> = {
    "ms": "MY",
    "ms-MY": "MY",
    "id": "ID",
    "id-ID": "ID",
    "en-SG": "SG",
    "zh-SG": "SG",
    "en-MY": "MY",
    "en-GB": "GB",
    "en-AU": "AU",
    "en-US": "US",
    "de": "DE",
    "de-DE": "DE",
    "fr": "FR",
    "fr-FR": "FR",
    "nl": "NL",
    "nl-NL": "NL",
    "en-PH": "PH",
    "fil": "PH",
    "hi": "IN",
    "en-IN": "IN",
  };

  // Parse Accept-Language header
  const languages = acceptLanguage.split(",").map(lang => {
    const [code] = lang.trim().split(";");
    return code;
  });

  for (const lang of languages) {
    // Try exact match first
    if (languageMap[lang]) {
      return languageMap[lang];
    }
    // Try base language
    const baseLang = lang.split("-")[0];
    if (languageMap[baseLang]) {
      return languageMap[baseLang];
    }
  }

  return null;
}
