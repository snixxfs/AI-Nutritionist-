import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useState } from "react";
import { motion } from "framer-motion";
import { useAuth } from "@/lib/auth";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { z } from "zod";

export const Route = createFileRoute("/auth")({
  head: () => ({ meta: [{ title: "Sign in — ThaliVibe AI" }] }),
  component: AuthPage,
});

const schema = z.object({
  email: z.string().trim().email("Enter a valid email").max(255),
  password: z.string().min(6, "Min 6 characters").max(72),
  displayName: z.string().trim().min(1).max(60).optional(),
});

function AuthPage() {
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [loading, setLoading] = useState(false);
  const { signIn, signUp, user } = useAuth();
  const navigate = useNavigate();

  if (user) { navigate({ to: "/" }); }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = schema.safeParse({ email, password, displayName: mode === "signup" ? displayName : undefined });
    if (!parsed.success) { toast.error(parsed.error.issues[0].message); return; }
    setLoading(true);
    const { error } = mode === "signin"
      ? await signIn(email, password)
      : await signUp(email, password, displayName || email.split("@")[0]);
    setLoading(false);
    if (error) { toast.error(error); return; }
    toast.success(mode === "signin" ? "Welcome back!" : "Account created!");
    navigate({ to: "/" });
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md">
        <Link to="/" className="flex items-center justify-center gap-2 mb-8">
          <span className="text-3xl">🍛</span>
          <span className="font-display text-2xl font-bold gradient-text">ThaliVibe AI</span>
        </Link>

        <div className="rounded-3xl glass-strong neon-card p-8 shadow-thali relative overflow-hidden">
          <div className="absolute inset-0 shimmer opacity-10 pointer-events-none" />
          <h1 className="font-display text-3xl font-bold text-center">
            {mode === "signin" ? "Welcome back" : "Join the table"}
          </h1>
          <p className="text-center text-muted-foreground text-sm mt-2">
            {mode === "signin" ? "Sign in to continue your nutrition journey" : "Start scanning thalis & planning meals"}
          </p>

          <form onSubmit={submit} className="relative mt-6 space-y-4">
            {mode === "signup" && (
              <div>
                <Label htmlFor="name">Display name</Label>
                <Input id="name" value={displayName} onChange={e => setDisplayName(e.target.value)} placeholder="Aarav" />
              </div>
            )}
            <div>
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" />
            </div>
            <div>
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" required value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••" />
            </div>
            <Button type="submit" disabled={loading}
              className="w-full rounded-full gradient-thali text-primary-foreground font-semibold py-6 shadow-neon ring-neon hover:scale-[1.02] transition-transform">
              {loading && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
              {mode === "signin" ? "Sign in" : "Create account"}
            </Button>
          </form>

          <button onClick={() => setMode(mode === "signin" ? "signup" : "signin")}
            className="mt-5 w-full text-sm text-muted-foreground hover:text-foreground">
            {mode === "signin" ? "New here? Create an account" : "Already a member? Sign in"}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
