import { U as jsxRuntimeExports } from "./worker-entry-BsFGzuUV.js";
import { c as createLucideIcon, g as useAuth, h as useNavigate, L as Link, C as Calendar, M as MessageCircle } from "./router-VTFSZxCk.js";
import { m as motion } from "./proxy-CUGNCDoG.js";
import { S as Sparkles } from "./sparkles-DutanMea.js";
import { C as Camera } from "./camera-D2qKU7H8.js";
import { A as ArrowRight } from "./arrow-right-BxJcGE8k.js";
import "node:events";
import "node:async_hooks";
import "node:stream/web";
import "node:stream";
const __iconNode$3 = [
  [
    "path",
    {
      d: "M17 21a1 1 0 0 0 1-1v-5.35c0-.457.316-.844.727-1.041a4 4 0 0 0-2.134-7.589 5 5 0 0 0-9.186 0 4 4 0 0 0-2.134 7.588c.411.198.727.585.727 1.041V20a1 1 0 0 0 1 1Z",
      key: "1qvrer"
    }
  ],
  ["path", { d: "M6 17h12", key: "1jwigz" }]
];
const ChefHat = createLucideIcon("chef-hat", __iconNode$3);
const __iconNode$2 = [
  [
    "path",
    {
      d: "M12 3q1 4 4 6.5t3 5.5a1 1 0 0 1-14 0 5 5 0 0 1 1-3 1 1 0 0 0 5 0c0-2-1.5-3-1.5-5q0-2 2.5-4",
      key: "1slcih"
    }
  ]
];
const Flame = createLucideIcon("flame", __iconNode$2);
const __iconNode$1 = [
  [
    "path",
    {
      d: "M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5",
      key: "mvr1a0"
    }
  ]
];
const Heart = createLucideIcon("heart", __iconNode$1);
const __iconNode = [
  [
    "path",
    {
      d: "M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z",
      key: "nnexq3"
    }
  ],
  ["path", { d: "M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12", key: "mt58a7" }]
];
const Leaf = createLucideIcon("leaf", __iconNode);
const features = [{
  icon: Camera,
  title: "Magic Mirror Scan",
  desc: "Drop a thali photo and our AI names every dish, weighs every gram.",
  to: "/scan",
  tone: "from-primary to-primary-glow"
}, {
  icon: ChefHat,
  title: "Dish Explorer",
  desc: "Browse 200+ regional Indian dishes with macro badges at a glance.",
  to: "/explorer",
  tone: "from-secondary to-primary"
}, {
  icon: Calendar,
  title: "7-Day Meal Plan",
  desc: "A personalized thali calendar matched to your goals & calories.",
  to: "/planner",
  tone: "from-accent to-cardamom"
}, {
  icon: MessageCircle,
  title: "Nutrition Guru",
  desc: "Ask anything — 'Is jalebi okay tonight?' Get warm, expert answers.",
  to: "/chat",
  tone: "from-spice to-primary"
}];
function Index() {
  const {
    user
  } = useAuth();
  const navigate = useNavigate();
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mx-auto max-w-7xl px-4 md:px-8", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("section", { className: "relative pt-12 md:pt-20 pb-16", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid md:grid-cols-2 gap-10 items-center", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs(motion.div, { initial: {
        opacity: 0,
        y: 30
      }, animate: {
        opacity: 1,
        y: 0
      }, transition: {
        duration: 0.7
      }, children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "inline-flex items-center gap-2 rounded-full glass neon-card px-4 py-1.5 text-xs font-semibold text-accent", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Sparkles, { className: "h-3.5 w-3.5" }),
          " Powered by Gemini Vision"
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("h1", { className: "mt-5 font-display text-5xl md:text-7xl font-bold leading-[1.05]", children: [
          "Eat your ",
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "gradient-text", children: "thali" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("br", {}),
          "with intent."
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mt-5 text-lg text-muted-foreground max-w-md", children: "AnnaPoorna is your AI nutrition companion for Indian food — scan a plate, explore regional cuisines, and plan a week that fits your goals." }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-8 flex flex-wrap gap-3", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("button", { onClick: () => navigate({
            to: user ? "/scan" : "/auth"
          }), className: "group inline-flex items-center gap-2 rounded-full gradient-thali px-6 py-3 text-primary-foreground font-semibold shadow-neon ring-neon hover:scale-105 transition-transform", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Camera, { className: "h-5 w-5" }),
            " Scan a thali",
            /* @__PURE__ */ jsxRuntimeExports.jsx(ArrowRight, { className: "h-4 w-4 group-hover:translate-x-1 transition-transform" })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Link, { to: "/explorer", className: "inline-flex items-center gap-2 rounded-full glass neon-card neon-hover px-6 py-3 font-semibold text-foreground", children: "Explore dishes" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-10 flex gap-6 text-sm", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Stat, { icon: Flame, value: "1.2k+", label: "dishes mapped" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Stat, { icon: Leaf, value: "28", label: "regions covered" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Stat, { icon: Heart, value: "±5%", label: "macro accuracy" })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(motion.div, { initial: {
        opacity: 0,
        scale: 0.9
      }, animate: {
        opacity: 1,
        scale: 1
      }, transition: {
        duration: 0.9,
        delay: 0.2
      }, className: "relative aspect-square max-w-md mx-auto", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "absolute inset-0 gradient-thali rounded-full blur-3xl opacity-35 animate-spin-slow" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative w-full h-full rounded-full glass-strong neon-card shadow-thali flex items-center justify-center animate-float", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "absolute inset-6 rounded-full border-2 border-dashed border-primary/30" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "absolute inset-12 rounded-full gradient-thali opacity-90 flex items-center justify-center text-7xl", children: "🍛" }),
          ["🍚", "🥘", "🫓", "🥗", "🍲", "🍮"].map((e, i) => {
            const angle = i / 6 * Math.PI * 2 - Math.PI / 2;
            const r = 42;
            return /* @__PURE__ */ jsxRuntimeExports.jsx(motion.div, { initial: {
              opacity: 0,
              scale: 0
            }, animate: {
              opacity: 1,
              scale: 1
            }, transition: {
              delay: 0.4 + i * 0.1,
              type: "spring"
            }, className: "absolute w-16 h-16 rounded-full glass-strong neon-card flex items-center justify-center text-2xl shadow-soft", style: {
              left: `calc(50% + ${Math.cos(angle) * r}% - 2rem)`,
              top: `calc(50% + ${Math.sin(angle) * r}% - 2rem)`
            }, children: e }, i);
          })
        ] })
      ] })
    ] }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "py-16", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs(motion.h2, { initial: {
        opacity: 0,
        y: 20
      }, whileInView: {
        opacity: 1,
        y: 0
      }, viewport: {
        once: true
      }, className: "font-display text-4xl md:text-5xl font-bold text-center", children: [
        "A complete ",
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "gradient-text", children: "thali" }),
        " of features"
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-center text-muted-foreground mt-3 max-w-xl mx-auto", children: "Four intelligent tools that turn every meal into mindful nourishment." }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "mt-12 grid md:grid-cols-2 lg:grid-cols-4 gap-5", children: features.map((f, i) => {
        const Icon = f.icon;
        return /* @__PURE__ */ jsxRuntimeExports.jsx(motion.div, { initial: {
          opacity: 0,
          y: 30
        }, whileInView: {
          opacity: 1,
          y: 0
        }, viewport: {
          once: true
        }, transition: {
          delay: i * 0.08
        }, children: /* @__PURE__ */ jsxRuntimeExports.jsxs(Link, { to: f.to, className: "block h-full rounded-3xl glass-strong neon-card neon-hover p-6 group relative overflow-hidden", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "absolute -top-16 -right-16 w-44 h-44 rounded-full gradient-thali blur-3xl opacity-20 group-hover:opacity-35 transition-opacity" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: `w-12 h-12 rounded-2xl bg-gradient-to-br ${f.tone} flex items-center justify-center text-primary-foreground shadow-glow`, children: /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { className: "h-6 w-6" }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "mt-4 font-display text-xl font-bold", children: f.title }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mt-2 text-sm text-muted-foreground", children: f.desc }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-4 flex items-center gap-1 text-sm font-semibold text-primary group-hover:gap-2 transition-all", children: [
            "Open ",
            /* @__PURE__ */ jsxRuntimeExports.jsx(ArrowRight, { className: "h-4 w-4" })
          ] })
        ] }) }, f.to);
      }) })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("section", { className: "py-16", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(motion.div, { initial: {
      opacity: 0,
      scale: 0.95
    }, whileInView: {
      opacity: 1,
      scale: 1
    }, viewport: {
      once: true
    }, className: "rounded-3xl gradient-thali shadow-thali p-10 md:p-16 text-center text-primary-foreground relative overflow-hidden", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "absolute inset-0 shimmer opacity-15 pointer-events-none" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "absolute -top-20 -left-20 w-64 h-64 rounded-full bg-white/20 blur-3xl" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "absolute -bottom-20 -right-20 w-64 h-64 rounded-full bg-white/10 blur-3xl" }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "font-display text-4xl md:text-5xl font-bold", children: "Your kitchen, smarter." }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mt-3 opacity-90 max-w-lg mx-auto", children: "Sign up free and get your first AI thali analysis in seconds." }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("button", { onClick: () => navigate({
          to: user ? "/scan" : "/auth"
        }), className: "mt-6 rounded-full bg-white text-primary px-8 py-3 font-bold shadow-neon hover:scale-105 transition-transform", children: user ? "Scan a thali →" : "Get started — free" })
      ] })
    ] }) })
  ] });
}
function Stat({
  icon: Icon,
  value,
  label
}) {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5 font-display text-2xl font-bold gradient-text", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { className: "h-5 w-5 text-primary" }),
      " ",
      value
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-xs text-muted-foreground mt-0.5", children: label })
  ] });
}
export {
  Index as component
};
