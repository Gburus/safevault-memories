import { createFileRoute, Link } from "@tanstack/react-router";
import { Shield, CloudUpload, Lock, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/welcome")({
  head: () => ({ meta: [{ title: "Welcome to SafeVault Photos" }] }),
  component: Welcome,
});

function Welcome() {
  return (
    <div className="relative min-h-dvh overflow-hidden bg-background text-foreground bg-mesh">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-[-15%] left-[-10%] h-[520px] w-[520px] rounded-full bg-gradient-primary blur-3xl opacity-25" />
        <div className="absolute bottom-[-20%] right-[-15%] h-[560px] w-[560px] rounded-full bg-gradient-accent blur-3xl opacity-20" />
      </div>

      <div className="relative mx-auto max-w-6xl px-6 py-6 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="grid h-10 w-10 place-items-center rounded-2xl bg-gradient-primary shadow-glow">
            <Shield className="h-5 w-5 text-white" strokeWidth={2.5} />
          </div>
          <div className="font-semibold">SafeVault</div>
        </div>
        <Link to="/auth/login" className="text-sm font-medium hover:underline">Sign in</Link>
      </div>

      <div className="relative mx-auto max-w-6xl px-6 py-16 md:py-24 text-center">
        <div className="inline-flex items-center gap-2 rounded-full border bg-card/70 backdrop-blur px-3 py-1 text-xs font-medium text-muted-foreground shadow-soft animate-fade-in-up">
          <Sparkles className="h-3.5 w-3.5 text-[var(--secondary)]" /> Introducing SafeVault Photos
        </div>
        <h1 className="mt-6 text-4xl md:text-6xl lg:text-7xl font-bold tracking-tight animate-fade-in-up">
          Your memories.
          <span className="block bg-gradient-primary bg-clip-text text-transparent">Safe forever.</span>
        </h1>
        <p className="mt-6 max-w-2xl mx-auto text-base md:text-lg text-muted-foreground animate-fade-in-up">
          Beautiful, end-to-end encrypted cloud backup for every photo and video, on every device you own.
        </p>

        {/* Loading pulse */}
        <div className="mt-8 flex items-center justify-center gap-1.5" aria-label="Loading">
          <span className="h-2 w-2 rounded-full bg-primary animate-bounce [animation-delay:-0.3s]" />
          <span className="h-2 w-2 rounded-full bg-[var(--secondary)] animate-bounce [animation-delay:-0.15s]" />
          <span className="h-2 w-2 rounded-full bg-[var(--accent)] animate-bounce" />
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link to="/auth/register">
            <Button size="lg" className="rounded-full bg-gradient-primary text-white border-0 shadow-glow px-8 h-12 text-base">
              Get started
            </Button>
          </Link>
          <Link to="/">
            <Button size="lg" variant="outline" className="rounded-full px-8 h-12 text-base">
              Explore the app
            </Button>
          </Link>
        </div>

        <div className="mt-16 grid gap-4 sm:grid-cols-3 max-w-4xl mx-auto text-left">
          <Feature icon={CloudUpload} title="Automatic backup" desc="Every photo and video, backed up the moment you take it." />
          <Feature icon={Lock} title="End-to-end encrypted" desc="Only you can see your memories. Not even us." />
          <Feature icon={Shield} title="Bulletproof recovery" desc="Restore from any device, any time, in seconds." />
        </div>
      </div>
    </div>
  );
}

function Feature({ icon: Icon, title, desc }: { icon: typeof Shield; title: string; desc: string }) {
  return (
    <div className="rounded-2xl border bg-card/80 backdrop-blur p-5 shadow-soft">
      <div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-primary text-white shadow-glow">
        <Icon className="h-5 w-5" />
      </div>
      <div className="mt-3 font-semibold">{title}</div>
      <div className="mt-1 text-sm text-muted-foreground">{desc}</div>
    </div>
  );
}
