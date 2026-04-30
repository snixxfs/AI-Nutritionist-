import { r as reactExports, U as jsxRuntimeExports } from "./worker-entry-BsFGzuUV.js";
import { g as useAuth, h as useNavigate, i as useQueryClient, t as toast, s as supabase, B as Button, C as Calendar } from "./router-VTFSZxCk.js";
import { i as useQuery } from "./index-dRu1u4dR.js";
import { u as useMutation } from "./useMutation-B1dv6VP9.js";
import { I as Input } from "./input-kh3xJVkz.js";
import { L as Label } from "./label-8dYJ7Nqu.js";
import { T as Tabs, a as TabsList, b as TabsTrigger } from "./tabs-DkOf0uGo.js";
import { m as motion } from "./proxy-CUGNCDoG.js";
import { A as ArrowRight } from "./arrow-right-BxJcGE8k.js";
import { L as LoaderCircle } from "./loader-circle-GluVwmek.js";
import { S as Sparkles } from "./sparkles-DutanMea.js";
import { A as AnimatePresence } from "./index-D_M7pWdR.js";
import "node:events";
import "node:async_hooks";
import "node:stream/web";
import "node:stream";
const ACTIVITY = ["Sedentary", "Light", "Moderate", "Active", "Very Active"];
const GOAL = ["Weight Loss", "Maintenance", "Muscle Building"];
const DIET = ["Vegan", "Vegetarian", "Non-Vegetarian"];
function Planner() {
  const {
    user,
    loading: authLoading
  } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();
  reactExports.useEffect(() => {
    if (!authLoading && !user) navigate({
      to: "/auth"
    });
  }, [authLoading, user, navigate]);
  const [step, setStep] = reactExports.useState(0);
  const [age, setAge] = reactExports.useState(28);
  const [weight, setWeight] = reactExports.useState(65);
  const [height, setHeight] = reactExports.useState(170);
  const [activity, setActivity] = reactExports.useState("Moderate");
  const [goal, setGoal] = reactExports.useState("Maintenance");
  const [diet, setDiet] = reactExports.useState("Vegetarian");
  const [generating, setGenerating] = reactExports.useState(false);
  const calcCalories = () => {
    const bmr = 10 * weight + 6.25 * height - 5 * age + 5;
    const mult = {
      Sedentary: 1.2,
      Light: 1.375,
      Moderate: 1.55,
      Active: 1.725,
      "Very Active": 1.9
    };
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
      const {
        data,
        error
      } = await supabase.from("meal_plans").select("*").order("created_at", {
        ascending: false
      }).limit(5);
      if (error) throw error;
      return data;
    }
  });
  const generate = useMutation({
    mutationFn: async () => {
      await supabase.from("profiles").update({
        age,
        weight_kg: weight,
        height_cm: height,
        activity_level: activity,
        dietary_preference: diet,
        goal,
        target_calories: targetCal
      }).eq("id", user.id);
      const {
        data: dishes
      } = await supabase.from("dishes").select("name, region, dietary, calories").limit(40);
      const {
        data,
        error
      } = await supabase.functions.invoke("generate-meal-plan", {
        body: {
          profile: {
            age,
            weight,
            height,
            activity,
            diet,
            goal,
            target_calories: targetCal
          },
          dishes
        }
      });
      if (error) throw error;
      if (data.error) throw new Error(data.error);
      const plan = data;
      const {
        data: saved,
        error: insErr
      } = await supabase.from("meal_plans").insert([{
        user_id: user.id,
        name: `${goal} plan`,
        target_calories: targetCal,
        goal,
        days: plan.days
      }]).select().single();
      if (insErr) throw insErr;
      return saved;
    },
    onSuccess: () => {
      qc.invalidateQueries({
        queryKey: ["meal-plans"]
      });
      toast.success("Plan ready!");
      setStep(2);
    },
    onError: (e) => toast.error(e.message ?? "Failed")
  });
  const handleGenerate = async () => {
    setGenerating(true);
    try {
      await generate.mutateAsync();
    } finally {
      setGenerating(false);
    }
  };
  const latestPlan = plans.data?.[0];
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mx-auto max-w-6xl px-4 md:px-8 py-8 md:py-12", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("h1", { className: "font-display text-4xl md:text-5xl font-bold", children: [
      "Your ",
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "gradient-text", children: "7-day" }),
      " thali calendar"
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-muted-foreground mt-2", children: "A personalized week of authentic Indian meals." }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-8 grid lg:grid-cols-[380px_1fr] gap-6", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-3xl glass-strong neon-card p-6 shadow-soft self-start sticky top-24", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex items-center gap-2 mb-4", children: [0, 1].map((s) => /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: `h-1.5 flex-1 rounded-full ${s <= step ? "gradient-thali" : "bg-muted"}` }, s)) }),
        step === 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs(motion.div, { initial: {
          opacity: 0,
          x: 20
        }, animate: {
          opacity: 1,
          x: 0
        }, className: "space-y-4", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "font-display text-2xl font-bold", children: "About you" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-3 gap-3", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Age" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { type: "number", value: age, onChange: (e) => setAge(+e.target.value) })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Weight (kg)" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { type: "number", value: weight, onChange: (e) => setWeight(+e.target.value) })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Height (cm)" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { type: "number", value: height, onChange: (e) => setHeight(+e.target.value) })
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Activity level" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(Tabs, { value: activity, onValueChange: setActivity, children: /* @__PURE__ */ jsxRuntimeExports.jsx(TabsList, { className: "rounded-full bg-background/60 h-auto p-1 flex-wrap", children: ACTIVITY.map((a) => /* @__PURE__ */ jsxRuntimeExports.jsx(TabsTrigger, { value: a, className: "text-xs rounded-full data-[state=active]:gradient-thali data-[state=active]:text-primary-foreground", children: a }, a)) }) })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { onClick: () => setStep(1), className: "w-full rounded-full gradient-thali text-primary-foreground py-6 font-semibold", children: [
            "Continue ",
            /* @__PURE__ */ jsxRuntimeExports.jsx(ArrowRight, { className: "h-4 w-4 ml-1" })
          ] })
        ] }),
        step >= 1 && /* @__PURE__ */ jsxRuntimeExports.jsxs(motion.div, { initial: {
          opacity: 0,
          x: 20
        }, animate: {
          opacity: 1,
          x: 0
        }, className: "space-y-4", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "font-display text-2xl font-bold", children: "Your goals" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Diet" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(Tabs, { value: diet, onValueChange: setDiet, children: /* @__PURE__ */ jsxRuntimeExports.jsx(TabsList, { className: "rounded-full bg-background/60 h-auto p-1 flex-wrap", children: DIET.map((a) => /* @__PURE__ */ jsxRuntimeExports.jsx(TabsTrigger, { value: a, className: "text-xs rounded-full data-[state=active]:gradient-thali data-[state=active]:text-primary-foreground", children: a === "Non-Vegetarian" ? "Non-Veg" : a }, a)) }) })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Goal" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(Tabs, { value: goal, onValueChange: setGoal, children: /* @__PURE__ */ jsxRuntimeExports.jsx(TabsList, { className: "rounded-full bg-background/60 h-auto p-1 flex-wrap", children: GOAL.map((a) => /* @__PURE__ */ jsxRuntimeExports.jsx(TabsTrigger, { value: a, className: "text-xs rounded-full data-[state=active]:gradient-thali data-[state=active]:text-primary-foreground", children: a }, a)) }) })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-2xl gradient-thali p-4 text-primary-foreground text-center", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-xs uppercase opacity-90", children: "Target" }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "font-display text-3xl font-bold", children: [
              targetCal,
              " kcal/day"
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { onClick: handleGenerate, disabled: generating, className: "w-full rounded-full bg-foreground text-background py-6 font-semibold shadow-neon", children: [
            generating ? /* @__PURE__ */ jsxRuntimeExports.jsx(LoaderCircle, { className: "h-4 w-4 animate-spin mr-2" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(Sparkles, { className: "h-4 w-4 mr-2" }),
            "Generate plan"
          ] }),
          step === 1 && /* @__PURE__ */ jsxRuntimeExports.jsx("button", { onClick: () => setStep(0), className: "w-full text-xs text-muted-foreground", children: "← Back" })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { children: /* @__PURE__ */ jsxRuntimeExports.jsxs(AnimatePresence, { mode: "wait", children: [
        generating && /* @__PURE__ */ jsxRuntimeExports.jsxs(motion.div, { initial: {
          opacity: 0
        }, animate: {
          opacity: 1
        }, exit: {
          opacity: 0
        }, className: "rounded-3xl glass-strong neon-card p-12 text-center min-h-[500px] flex flex-col items-center justify-center", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-6xl animate-float", children: "🍛" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(LoaderCircle, { className: "h-6 w-6 animate-spin text-primary mt-4" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-display text-xl font-bold mt-3", children: "Crafting your week…" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-muted-foreground", children: "Selecting dishes from across India" })
        ] }, "gen"),
        !generating && latestPlan && /* @__PURE__ */ jsxRuntimeExports.jsxs(motion.div, { initial: {
          opacity: 0,
          y: 30
        }, animate: {
          opacity: 1,
          y: 0
        }, children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between mb-4", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-xs uppercase tracking-wider text-accent font-bold", children: latestPlan.goal }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "font-display text-2xl font-bold", children: latestPlan.name })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-right text-sm", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "font-bold text-primary", children: [
                latestPlan.target_calories,
                " kcal"
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-xs text-muted-foreground", children: "target/day" })
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-4", children: latestPlan.days.map((d, i) => /* @__PURE__ */ jsxRuntimeExports.jsxs(motion.div, { initial: {
            opacity: 0,
            y: 20
          }, animate: {
            opacity: 1,
            y: 0
          }, transition: {
            delay: i * 0.05
          }, className: "rounded-3xl glass-strong neon-card neon-hover p-5", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between mb-3", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "font-display text-lg font-bold", children: d.day }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-xs px-2 py-1 rounded-full bg-primary/10 text-primary font-semibold", children: [
                d.total_calories,
                " kcal"
              ] })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "space-y-2", children: d.meals.map((m, j) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-xl bg-secondary/30 p-3 flex items-center justify-between neon-hover", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[10px] uppercase tracking-wider font-bold text-accent", children: m.type }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "font-semibold text-sm leading-tight", children: m.dish }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-xs text-muted-foreground", children: m.portion })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-sm font-bold text-primary", children: m.calories })
            ] }, j)) })
          ] }, i)) })
        ] }, latestPlan.id),
        !generating && !latestPlan && /* @__PURE__ */ jsxRuntimeExports.jsxs(motion.div, { initial: {
          opacity: 0
        }, animate: {
          opacity: 1
        }, className: "rounded-3xl glass p-12 text-center min-h-[500px] flex flex-col items-center justify-center", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Calendar, { className: "h-12 w-12 text-primary/40" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "font-display text-2xl font-bold mt-4", children: "Fill the form to generate" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-muted-foreground mt-2 max-w-xs", children: "A personalized 7-day plan will appear here." })
        ] }, "empty")
      ] }) })
    ] })
  ] });
}
export {
  Planner as component
};
