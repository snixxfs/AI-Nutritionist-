import { Outlet, Link, createRootRouteWithContext, HeadContent, Scripts, useLocation } from "@tanstack/react-router";
import type { QueryClient } from "@tanstack/react-query";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/sonner";
import { AuthProvider, useAuth } from "@/lib/auth";
import { Home, Search, Calendar, MessageCircle, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import appCss from "../styles.css?url";

interface RouterContext { queryClient: QueryClient; }

export const Route = createRootRouteWithContext<RouterContext>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "ThaliVibe AI — Indian Food Nutrition & Meal Planning" },
      { name: "description", content: "AI-powered Indian thali analyzer, dish explorer and personalized meal planner. Scan your plate, plan your week, eat with intent." },
      { property: "og:title", content: "ThaliVibe AI — Indian Food Nutrition & Meal Planning" },
      { property: "og:description", content: "AI-powered Indian thali analyzer, dish explorer and personalized meal planner. Scan your plate, plan your week, eat with intent." },
      { property: "og:type", content: "website" },
      { name: "twitter:title", content: "ThaliVibe AI — Indian Food Nutrition & Meal Planning" },
      { name: "twitter:description", content: "AI-powered Indian thali analyzer, dish explorer and personalized meal planner. Scan your plate, plan your week, eat with intent." },
      { property: "og:image", content: "https://storage.googleapis.com/gpt-engineer-file-uploads/attachments/og-images/18e4cd71-f337-475a-a187-3dffb3acb4eb" },
      { name: "twitter:image", content: "https://storage.googleapis.com/gpt-engineer-file-uploads/attachments/og-images/18e4cd71-f337-475a-a187-3dffb3acb4eb" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Playfair+Display:wght@500;600;700;800&family=Inter:wght@400;500;600;700&display=swap" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: () => (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="text-center">
        <h1 className="font-display text-7xl gradient-text">404</h1>
        <p className="mt-2 text-muted-foreground">This dish isn't on the menu.</p>
        <Link to="/" className="mt-6 inline-block rounded-full gradient-thali px-6 py-2 text-primary-foreground font-medium">Back home</Link>
      </div>
    </div>
  ),
});

function RootShell({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head><HeadContent /></head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <AppShell />
        <Toaster />
      </AuthProvider>
    </QueryClientProvider>
  );
}

const navItems = [
  { to: "/", label: "Home", icon: Home },
  { to: "/explorer", label: "Explorer", icon: Search },
  { to: "/planner", label: "Planner", icon: Calendar },
  { to: "/chat", label: "Guru", icon: MessageCircle },
] as const;

function AppShell() {
  const { user, signOut } = useAuth();
  const loc = useLocation();
  const onAuth = loc.pathname === "/auth";

  return (
    <>
      {!onAuth && (
        <header className="sticky top-0 z-40 glass-strong ring-neon">
          <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 md:px-8">
            <Link to="/" className="flex items-center gap-2">
              <span className="text-2xl">🍛</span>
              <span className="font-display text-xl font-bold gradient-text neon-text">ThaliVibe</span>
              <span className="hidden text-xs font-medium text-accent sm:inline">AI</span>
            </Link>
            <nav className="hidden md:flex items-center gap-1">
              {navItems.map(n => (
                <Link key={n.to} to={n.to}
                  className="px-4 py-2 rounded-full text-sm font-medium text-foreground/70 hover:text-foreground hover:bg-secondary/40 transition-colors"
                  activeProps={{ className: "px-4 py-2 rounded-full text-sm font-medium gradient-thali text-primary-foreground" }}
                  activeOptions={{ exact: n.to === "/" }}>
                  {n.label}
                </Link>
              ))}
            </nav>
            <div className="flex items-center gap-2">
              {user ? (
                <Button onClick={signOut} variant="ghost" size="sm" className="rounded-full">
                  <LogOut className="h-4 w-4" />
                  <span className="hidden sm:inline ml-1">Sign out</span>
                </Button>
              ) : (
                <Link to="/auth" className="rounded-full gradient-thali px-5 py-2 text-sm font-semibold text-primary-foreground shadow-glow">Sign in</Link>
              )}
            </div>
          </div>
        </header>
      )}

      <main className="min-h-[calc(100vh-4rem)] pb-24 md:pb-0">
        <Outlet />
      </main>

      {!onAuth && (
        <nav className="md:hidden fixed bottom-3 left-3 right-3 z-40 glass-strong ring-neon rounded-full px-2 py-2 flex items-center justify-around shadow-thali">
          {navItems.map(n => {
            const Icon = n.icon;
            return (
              <Link key={n.to} to={n.to}
                className="flex flex-col items-center justify-center px-3 py-1 rounded-full text-[10px] font-medium text-foreground/60"
                activeProps={{ className: "flex flex-col items-center justify-center px-4 py-1 rounded-full text-[10px] font-semibold gradient-thali text-primary-foreground" }}
                activeOptions={{ exact: n.to === "/" }}>
                <Icon className="h-5 w-5" />
                <span>{n.label}</span>
              </Link>
            );
          })}
        </nav>
      )}
    </>
  );
}
