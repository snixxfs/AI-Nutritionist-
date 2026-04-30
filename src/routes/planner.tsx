import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Loader2, Sparkles, ArrowRight, Calendar as CalIcon } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { GoogleGenerativeAI } from "@google/generative-ai";

const GEMINI_API_KEY = "";
const GEMINI_MODELS = ["gemini-2.5-flash", "gemini-2.0-flash", "gemini-1.5-flash"] as const;

function sleep(ms: number) {
  return new Promise<void>((resolve) => setTimeout(resolve, ms));
}

function isRetryableGeminiError(e: unknown) {
  const msg = e instanceof Error ? e.message : String(e);
  return /(\[503\s*\]|\b503\b|high demand|overloaded|try again later|\[429\s*\]|\b429\b)/i.test(msg);
}

function extractJsonObject(text: string) {
  const raw = text.replace(/```json|```/g, "").trim();
  const start = raw.indexOf("{");
  const end = raw.lastIndexOf("}");
  if (start === -1 || end === -1 || end <= start) return raw;
  return raw.slice(start, end + 1);
}

export const Route = createFileRoute("/planner")({
  head: () => ({ meta: [{ title: "Meal Planner — ThaliVibe AI" }, { name: "description", content: "Get a 7-day Indian meal plan personalized to your goals, dietary preference and target calories." }] }),
  component: Planner,
});

interface Meal { type: string; dish: string; portion: string; calories: number; }
interface Day { day: string; meals: Meal[]; total_calories: number; }
interface Plan { days: Day[]; }

const ACTIVITY = ["Sedentary", "Light", "Moderate", "Active", "Very Active"];
const GOAL = ["Weight Loss", "Maintenance", "Muscle Building"];
const DIET = ["Vegan", "Vegetarian", "Non-Vegetarian"];

function Planner() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();

  useEffect(() => { if (!authLoading && !user) navigate({ to: "/auth" }); }, [authLoading, user, navigate]);

  const [step, setStep] = useState(0);
  const [age, setAge] = useState(28);
  const [weight, setWeight] = useState(65);
  const [height, setHeight] = useState(170);
  const [activity, setActivity] = useState("Moderate");
  const [goal, setGoal] = useState("Maintenance");
  const [diet, setDiet] = useState("Vegetarian");
  const [generating, setGenerating] = useState(false);

  const calcCalories = () => {
    // Mifflin-St Jeor (assume mixed gender ~average)
    const bmr = 10 * weight + 6.25 * height - 5 * age + 5;
    const mult: Record<string, number> = { Sedentary: 1.2, Light: 1.375, Moderate: 1.55, Active: 1.725, "Very Active": 1.9 };
    let cal = bmr * (mult[activity] ?? 1.55);
    if (goal === "Weight Loss") cal -= 400;
    if (goal === "Muscle Building") cal += 300;
    return Math.round(cal);
  };

  const targetCal = calcCalories();

  const plans = useQuery({
    queryKey: ["meal-plans", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase.from("meal_plans").select("*").order("created_at", { ascending: false }).limit(5);
      if (error) throw error;
      return data;
    },
  });

  const generate = useMutation({
    mutationFn: async () => {
      const apiKey = (GEMINI_API_KEY || (import.meta.env.VITE_GEMINI_API_KEY as string | undefined))?.trim();
      if (!apiKey) throw new Error("Missing Gemini API key. Set VITE_GEMINI_API_KEY and restart dev server.");

      // Save profile updates
      await supabase.from("profiles").update({
        age, weight_kg: weight, height_cm: height,
        activity_level: activity, dietary_preference: diet, goal, target_calories: targetCal,
      }).eq("id", user!.id);

      const { data: dishes } = await supabase.from("dishes").select("name, region, dietary, calories").limit(40);
      const genAI = new GoogleGenerativeAI(apiKey);

      const prompt = `Create a 7-day Indian meal plan as strict JSON only (no markdown). Follow this exact schema:
{ "days": [ { "day": "Monday", "meals": [ { "type": "Breakfast", "dish": "string", "portion": "string", "calories": number }, { "type": "Lunch", "dish": "string", "portion": "string", "calories": number }, { "type": "Dinner", "dish": "string", "portion": "string", "calories": number } ], "total_calories": number } ] }
Rules:
- Exactly 7 days in order: Monday..Sunday.
- Meals must match the selected diet: ${diet}.
- Total calories per day should be close to ${targetCal} (±10%).
- Prefer using only dishes from the provided list; if you must invent, keep it realistic Indian dishes and keep calories plausible.
- Portions should be short and practical (e.g., "2 rotis + 1 cup dal", "1 bowl", "1 plate").
User profile: age=${age}, weightKg=${weight}, heightCm=${height}, activity=${activity}, goal=${goal}, targetCalories=${targetCal}.
Available dishes (JSON array): ${JSON.stringify(dishes ?? [])}`;

      let aiText: string | undefined;
      for (const modelName of GEMINI_MODELS) {
        let lastErr: unknown;
        for (const waitMs of [0, 400, 900, 1800, 3500]) {
          try {
            if (waitMs) await sleep(waitMs + Math.floor(Math.random() * 180));
            const model = genAI.getGenerativeModel({ model: modelName }, { apiVersion: "v1" });
            const aiResult = await model.generateContent(prompt);
            aiText = aiResult.response.text();
            lastErr = undefined;
            break;
          } catch (e) {
            lastErr = e;
            if (!isRetryableGeminiError(e) || waitMs === 3500) break;
          }
        }
        if (aiText) break;
        if (lastErr && !isRetryableGeminiError(lastErr)) throw lastErr;
      }
      if (!aiText) throw new Error("Gemini is overloaded right now. Try again in a minute.");

      const plan = JSON.parse(extractJsonObject(aiText)) as Plan;
      if (!Array.isArray(plan.days) || plan.days.length !== 7) throw new Error("AI returned an invalid plan.");
      const { data: saved, error: insErr } = await supabase.from("meal_plans").insert([{
        user_id: user!.id, name: `${goal} plan`, target_calories: targetCal, goal, days: plan.days as any,
      }]).select().single();
      if (insErr) throw insErr;
      return saved;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["meal-plans"] }); toast.success("Plan ready!"); setStep(2); },
    onError: (e: any) => toast.error(e.message ?? "Failed"),
  });

  const handleGenerate = async () => {
    setGenerating(true);
    try { await generate.mutateAsync(); } finally { setGenerating(false); }
  };

  const latestPlan = plans.data?.[0];

  return (
    <div className="mx-auto max-w-6xl px-4 md:px-8 py-8 md:py-12">
      <h1 className="font-display text-4xl md:text-5xl font-bold">
        Your <span className="gradient-text">7-day</span> thali calendar
      </h1>
      <p className="text-muted-foreground mt-2">A personalized week of authentic Indian meals.</p>

      <div className="mt-8 grid lg:grid-cols-[380px_1fr] gap-6">
        {/* Onboarding form */}
        <div className="rounded-3xl glass-strong neon-card p-6 shadow-soft self-start sticky top-24">
          <div className="flex items-center gap-2 mb-4">
            {[0, 1].map(s => (
              <div key={s} className={`h-1.5 flex-1 rounded-full ${s <= step ? "gradient-thali" : "bg-muted"}`} />
            ))}
          </div>

          {step === 0 && (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-4">
              <h2 className="font-display text-2xl font-bold">About you</h2>
              <div className="grid grid-cols-3 gap-3">
                <div><Label>Age</Label><Input type="number" value={age} onChange={e => setAge(+e.target.value)} /></div>
                <div><Label>Weight (kg)</Label><Input type="number" value={weight} onChange={e => setWeight(+e.target.value)} /></div>
                <div><Label>Height (cm)</Label><Input type="number" value={height} onChange={e => setHeight(+e.target.value)} /></div>
              </div>
              <div>
                <Label>Activity level</Label>
                <Tabs value={activity} onValueChange={setActivity}>
                  <TabsList className="rounded-full bg-background/60 h-auto p-1 flex-wrap">
                    {ACTIVITY.map(a => <TabsTrigger key={a} value={a} className="text-xs rounded-full data-[state=active]:gradient-thali data-[state=active]:text-primary-foreground">{a}</TabsTrigger>)}
                  </TabsList>
                </Tabs>
              </div>
              <Button onClick={() => setStep(1)} className="w-full rounded-full gradient-thali text-primary-foreground py-6 font-semibold">
                Continue <ArrowRight className="h-4 w-4 ml-1" />
              </Button>
            </motion.div>
          )}

          {step >= 1 && (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-4">
              <h2 className="font-display text-2xl font-bold">Your goals</h2>
              <div>
                <Label>Diet</Label>
                <Tabs value={diet} onValueChange={setDiet}>
                  <TabsList className="rounded-full bg-background/60 h-auto p-1 flex-wrap">
                    {DIET.map(a => <TabsTrigger key={a} value={a} className="text-xs rounded-full data-[state=active]:gradient-thali data-[state=active]:text-primary-foreground">{a === "Non-Vegetarian" ? "Non-Veg" : a}</TabsTrigger>)}
                  </TabsList>
                </Tabs>
              </div>
              <div>
                <Label>Goal</Label>
                <Tabs value={goal} onValueChange={setGoal}>
                  <TabsList className="rounded-full bg-background/60 h-auto p-1 flex-wrap">
                    {GOAL.map(a => <TabsTrigger key={a} value={a} className="text-xs rounded-full data-[state=active]:gradient-thali data-[state=active]:text-primary-foreground">{a}</TabsTrigger>)}
                  </TabsList>
                </Tabs>
              </div>
              <div className="rounded-2xl gradient-thali p-4 text-primary-foreground text-center">
                <div className="text-xs uppercase opacity-90">Target</div>
                <div className="font-display text-3xl font-bold">{targetCal} kcal/day</div>
              </div>
              <Button onClick={handleGenerate} disabled={generating}
                className="w-full rounded-full bg-foreground text-background py-6 font-semibold shadow-neon">
                {generating ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Sparkles className="h-4 w-4 mr-2" />}
                Generate plan
              </Button>
              {step === 1 && <button onClick={() => setStep(0)} className="w-full text-xs text-muted-foreground">← Back</button>}
            </motion.div>
          )}
        </div>

        {/* Plan display */}
        <div>
          <AnimatePresence mode="wait">
            {generating && (
              <motion.div key="gen" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="rounded-3xl glass-strong neon-card p-12 text-center min-h-[500px] flex flex-col items-center justify-center">
                <div className="text-6xl animate-float">🍛</div>
                <Loader2 className="h-6 w-6 animate-spin text-primary mt-4" />
                <p className="font-display text-xl font-bold mt-3">Crafting your week…</p>
                <p className="text-sm text-muted-foreground">Selecting dishes from across India</p>
              </motion.div>
            )}
            {!generating && latestPlan && (
              <motion.div key={latestPlan.id} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}>
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <div className="text-xs uppercase tracking-wider text-accent font-bold">{latestPlan.goal}</div>
                    <h2 className="font-display text-2xl font-bold">{latestPlan.name}</h2>
                  </div>
                  <div className="text-right text-sm">
                    <div className="font-bold text-primary">{latestPlan.target_calories} kcal</div>
                    <div className="text-xs text-muted-foreground">target/day</div>
                  </div>
                </div>
                <div className="grid sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-4">
                  {(latestPlan.days as unknown as Day[]).map((d, i) => (
                    <motion.div key={i}
                      initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                      className="rounded-3xl glass-strong neon-card neon-hover p-5">
                      <div className="flex items-center justify-between mb-3">
                        <div className="font-display text-lg font-bold">{d.day}</div>
                        <div className="text-xs px-2 py-1 rounded-full bg-primary/10 text-primary font-semibold">
                          {d.total_calories} kcal
                        </div>
                      </div>
                      <div className="space-y-2">
                        {d.meals.map((m, j) => (
                          <div key={j} className="rounded-xl bg-secondary/30 p-3 flex items-center justify-between neon-hover">
                            <div>
                              <div className="text-[10px] uppercase tracking-wider font-bold text-accent">{m.type}</div>
                              <div className="font-semibold text-sm leading-tight">{m.dish}</div>
                              <div className="text-xs text-muted-foreground">{m.portion}</div>
                            </div>
                            <div className="text-sm font-bold text-primary">{m.calories}</div>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}
            {!generating && !latestPlan && (
              <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                className="rounded-3xl glass p-12 text-center min-h-[500px] flex flex-col items-center justify-center">
                <CalIcon className="h-12 w-12 text-primary/40" />
                <h3 className="font-display text-2xl font-bold mt-4">Fill the form to generate</h3>
                <p className="text-muted-foreground mt-2 max-w-xs">A personalized 7-day plan will appear here.</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
