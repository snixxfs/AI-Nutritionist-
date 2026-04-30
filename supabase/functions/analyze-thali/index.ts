// AI Thali analyzer — accepts an image (data URL or http URL) and returns structured nutrition JSON
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { image_url } = await req.json();
    if (!image_url) {
      return new Response(JSON.stringify({ error: "image_url required" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY not configured");

    const tools = [{
      type: "function",
      function: {
        name: "report_thali",
        description: "Report the analyzed Indian thali contents and nutrition.",
        parameters: {
          type: "object",
          properties: {
            thali_name: { type: "string", description: "e.g. 'North Indian Veg Thali'" },
            region: { type: "string", description: "e.g. 'Punjabi', 'South Indian'" },
            dishes: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  name: { type: "string" },
                  portion_grams: { type: "number" },
                  calories: { type: "number" },
                  protein_g: { type: "number" },
                  carbs_g: { type: "number" },
                  fat_g: { type: "number" },
                  fiber_g: { type: "number" },
                },
                required: ["name", "portion_grams", "calories", "protein_g", "carbs_g", "fat_g", "fiber_g"],
                additionalProperties: false,
              },
            },
            total_calories: { type: "number" },
            total_protein_g: { type: "number" },
            total_carbs_g: { type: "number" },
            total_fat_g: { type: "number" },
            total_fiber_g: { type: "number" },
            notes: { type: "string", description: "1-2 sentences of nutrition insight" },
          },
          required: ["thali_name", "region", "dishes", "total_calories", "total_protein_g", "total_carbs_g", "total_fat_g", "total_fiber_g", "notes"],
          additionalProperties: false,
        },
      },
    }];

    const aiResp = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          {
            role: "system",
            content: "You are an expert Indian food nutritionist. Identify every component on the thali (dal, sabzi, roti, rice, raita, pickle, sweet, etc.). Estimate realistic Indian portion sizes in grams (e.g. 150g rice, 40g per chapati). Be precise with macros.",
          },
          {
            role: "user",
            content: [
              { type: "text", text: "Analyze this Indian thali. Identify every dish and estimate accurate macros." },
              { type: "image_url", image_url: { url: image_url } },
            ],
          },
        ],
        tools,
        tool_choice: { type: "function", function: { name: "report_thali" } },
      }),
    });

    if (!aiResp.ok) {
      if (aiResp.status === 429) return new Response(JSON.stringify({ error: "Rate limit exceeded. Try again shortly." }), { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      if (aiResp.status === 402) return new Response(JSON.stringify({ error: "AI credits exhausted. Add credits in Workspace settings." }), { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      const t = await aiResp.text();
      console.error("AI error:", aiResp.status, t);
      return new Response(JSON.stringify({ error: "AI gateway error" }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    const data = await aiResp.json();
    const call = data.choices?.[0]?.message?.tool_calls?.[0];
    if (!call) throw new Error("No tool call in response");
    const result = JSON.parse(call.function.arguments);

    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("analyze-thali error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
