// Generate a 7-day Indian meal plan based on profile + dish catalog
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  try {
    const { profile, dishes } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY not configured");

    const tools = [{
      type: "function",
      function: {
        name: "report_meal_plan",
        description: "Return a 7-day Indian meal plan.",
        parameters: {
          type: "object",
          properties: {
            days: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  day: { type: "string" },
                  meals: {
                    type: "array",
                    items: {
                      type: "object",
                      properties: {
                        type: { type: "string", description: "Breakfast | Lunch | Snack | Dinner" },
                        dish: { type: "string" },
                        portion: { type: "string" },
                        calories: { type: "number" },
                      },
                      required: ["type", "dish", "portion", "calories"],
                      additionalProperties: false,
                    },
                  },
                  total_calories: { type: "number" },
                },
                required: ["day", "meals", "total_calories"],
                additionalProperties: false,
              },
            },
          },
          required: ["days"],
          additionalProperties: false,
        },
      },
    }];

    const dishList = (dishes ?? []).slice(0, 40).map((d: any) =>
      `${d.name} (${d.region}, ${d.dietary}, ${d.calories}cal)`).join("; ");

    const resp = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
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
            content: `You are an Indian dietitian. Build a 7-day meal plan (Breakfast, Lunch, Snack, Dinner per day) using authentic Indian dishes. Match the user's target calories ±10%, dietary preference, and goal. Vary regions and ingredients. Prefer dishes from the supplied catalog when possible: ${dishList}.`,
          },
          {
            role: "user",
            content: `Profile: ${JSON.stringify(profile)}. Generate the plan.`,
          },
        ],
        tools,
        tool_choice: { type: "function", function: { name: "report_meal_plan" } },
      }),
    });

    if (!resp.ok) {
      if (resp.status === 429) return new Response(JSON.stringify({ error: "Rate limit exceeded" }), { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      if (resp.status === 402) return new Response(JSON.stringify({ error: "AI credits exhausted" }), { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      const t = await resp.text();
      console.error("AI error:", resp.status, t);
      return new Response(JSON.stringify({ error: "AI gateway error" }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    const data = await resp.json();
    const call = data.choices?.[0]?.message?.tool_calls?.[0];
    if (!call) throw new Error("No tool call");
    const result = JSON.parse(call.function.arguments);
    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error(e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
