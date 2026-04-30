import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Camera, Sparkles, Calendar, MessageCircle, ChefHat, ArrowRight, Flame, Leaf, Heart } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ThaliVibe AI — Scan, Explore & Plan Indian Meals" },
      { name: "description", content: "Snap your thali. Get instant nutrition. Discover authentic Indian dishes from every region. Plan your week with AI." },
    ],
  }),
  component: Index,
});

const features = [
  { icon: Camera, title: "Magic Mirror Scan", desc: "Drop a thali photo and our AI names every dish, weighs every gram.", to: "/scan", tone: "from-primary to-primary-glow" },
  { icon: ChefHat, title: "Dish Explorer", desc: "Browse 200+ regional Indian dishes with macro badges at a glance.", to: "/explorer", tone: "from-secondary to-primary" },
  { icon: Calendar, title: "7-Day Meal Plan", desc: "A personalized thali calendar matched to your goals & calories.", to: "/planner", tone: "from-accent to-cardamom" },
  { icon: MessageCircle, title: "Nutrition Guru", desc: "Ask anything — 'Is jalebi okay tonight?' Get warm, expert answers.", to: "/chat", tone: "from-spice to-primary" },
] as const;

function Index() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const stats = useQuery({
    queryKey: ["home-dish-stats"],
    queryFn: async () => {
      const { data, error } = await supabase.from("dishes").select("region");
      if (error) throw error;
      const regions = new Set((data ?? []).map(r => r.region).filter(Boolean));
      return { dishCount: (data ?? []).length, regionCount: regions.size };
    },
  });

  return (
    <div className="mx-auto max-w-7xl px-4 md:px-8">
      {/* HERO */}
      <section className="relative pt-12 md:pt-20 pb-16">
        <div className="grid md:grid-cols-2 gap-10 items-center">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
            <div className="inline-flex items-center gap-2 rounded-full glass neon-card px-4 py-1.5 text-xs font-semibold text-accent">
              <Sparkles className="h-3.5 w-3.5" /> Powered by Gemini Vision
            </div>
            <h1 className="mt-5 font-display text-5xl md:text-7xl font-bold leading-[1.05]">
              Eat your <span className="gradient-text">thali</span>
              <br />with intent.
            </h1>
            <p className="mt-5 text-lg text-muted-foreground max-w-md">
              ThaliVibe is your AI nutrition companion for Indian food — scan a plate, explore regional cuisines, and plan a week that fits your goals.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <button onClick={() => navigate({ to: user ? "/scan" : "/auth" })}
                className="group inline-flex items-center gap-2 rounded-full gradient-thali px-6 py-3 text-primary-foreground font-semibold shadow-neon ring-neon hover:scale-105 transition-transform">
                <Camera className="h-5 w-5" /> Scan a thali
                <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
              </button>
              <Link to="/explorer" className="inline-flex items-center gap-2 rounded-full glass neon-card neon-hover px-6 py-3 font-semibold text-foreground">
                Explore dishes
              </Link>
            </div>

            <div className="mt-10 flex gap-6 text-sm">
              <Stat icon={Flame} value={stats.data ? `${stats.data.dishCount.toLocaleString()}+` : "—"} label="dishes indexed" />
              <Stat icon={Leaf} value={stats.data ? `${stats.data.regionCount}` : "—"} label="regions mapped" />
              <Stat icon={Heart} value="Live" label="AI estimates" />
            </div>
          </motion.div>

          {/* Thali visual */}
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.9, delay: 0.2 }}
            className="relative aspect-square max-w-md mx-auto">
            <div className="absolute inset-0 gradient-thali rounded-full blur-3xl opacity-35 animate-spin-slow" />
            <div className="relative w-full h-full rounded-full glass-strong neon-card shadow-thali flex items-center justify-center animate-float">
              <div className="absolute inset-6 rounded-full border-2 border-dashed border-primary/30" />
              <div className="absolute inset-12 rounded-full gradient-thali opacity-90 flex items-center justify-center text-7xl">
                🍛
              </div>
              {/* Bowls around */}
              {["🍚", "🥘", "🫓", "🥗", "🍲", "🍮"].map((e, i) => {
                const angle = (i / 6) * Math.PI * 2 - Math.PI / 2;
                const r = 42;
                return (
                  <motion.div key={i}
                    initial={{ opacity: 0, scale: 0 }} animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.4 + i * 0.1, type: "spring" }}
                    className="absolute w-16 h-16 rounded-full glass-strong neon-card flex items-center justify-center text-2xl shadow-soft"
                    style={{
                      left: `calc(50% + ${Math.cos(angle) * r}% - 2rem)`,
                      top: `calc(50% + ${Math.sin(angle) * r}% - 2rem)`,
                    }}>
                    {e}
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        </div>
      </section>

      {/* BENTO FEATURES */}
      <section className="py-16">
        <motion.h2 initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
          className="font-display text-4xl md:text-5xl font-bold text-center">
          A complete <span className="gradient-text">thali</span> of features
        </motion.h2>
        <p className="text-center text-muted-foreground mt-3 max-w-xl mx-auto">
          Four intelligent tools that turn every meal into mindful nourishment.
        </p>

        <div className="mt-12 grid md:grid-cols-2 lg:grid-cols-4 gap-5">
          {features.map((f, i) => {
            const Icon = f.icon;
            return (
              <motion.div key={f.to}
                initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}>
                <Link to={f.to} className="block h-full rounded-3xl glass-strong neon-card neon-hover p-6 group relative overflow-hidden">
                  <div className="absolute -top-16 -right-16 w-44 h-44 rounded-full gradient-thali blur-3xl opacity-20 group-hover:opacity-35 transition-opacity" />
                  <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${f.tone} flex items-center justify-center text-primary-foreground shadow-glow`}>
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="mt-4 font-display text-xl font-bold">{f.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{f.desc}</p>
                  <div className="mt-4 flex items-center gap-1 text-sm font-semibold text-primary group-hover:gap-2 transition-all">
                    Open <ArrowRight className="h-4 w-4" />
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* CTA */}
      <section className="py-16">
        <motion.div initial={{ opacity: 0, scale: 0.95 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }}
          className="rounded-3xl gradient-thali shadow-thali p-10 md:p-16 text-center text-primary-foreground relative overflow-hidden">
          <div className="absolute inset-0 shimmer opacity-15 pointer-events-none" />
          <div className="absolute -top-20 -left-20 w-64 h-64 rounded-full bg-white/20 blur-3xl" />
          <div className="absolute -bottom-20 -right-20 w-64 h-64 rounded-full bg-white/10 blur-3xl" />
          <div className="relative">
            <h2 className="font-display text-4xl md:text-5xl font-bold">Your kitchen, smarter.</h2>
            <p className="mt-3 opacity-90 max-w-lg mx-auto">Sign up free and get your first AI thali analysis in seconds.</p>
            <button onClick={() => navigate({ to: user ? "/scan" : "/auth" })}
              className="mt-6 rounded-full bg-white text-primary px-8 py-3 font-bold shadow-neon hover:scale-105 transition-transform">
              {user ? "Scan a thali →" : "Get started — free"}
            </button>
          </div>
        </motion.div>
      </section>
    </div>
  );
}

function Stat({ icon: Icon, value, label }: { icon: typeof Flame; value: string; label: string }) {
  return (
    <div>
      <div className="flex items-center gap-1.5 font-display text-2xl font-bold gradient-text">
        <Icon className="h-5 w-5 text-primary" /> {value}
      </div>
      <div className="text-xs text-muted-foreground mt-0.5">{label}</div>
    </div>
  );
}
