import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { Shield } from "lucide-react";

export function AuthShell({
  title, subtitle, children, footer,
}: { title: string; subtitle: string; children: ReactNode; footer?: ReactNode }) {
  return (
    <div className="min-h-dvh grid lg:grid-cols-2 bg-background text-foreground">
      {/* Left visual */}
      <div className="relative hidden lg:block overflow-hidden bg-gradient-primary text-white">
        <div className="absolute inset-0 bg-mesh opacity-40" />
        <img
          src="https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=1400&q=80"
          alt=""
          className="absolute inset-0 h-full w-full object-cover mix-blend-overlay opacity-60"
        />
        <div className="relative h-full p-10 flex flex-col justify-between">
          <Link to="/welcome" className="inline-flex items-center gap-2.5">
            <div className="grid h-10 w-10 place-items-center rounded-2xl bg-white/15 backdrop-blur">
              <Shield className="h-5 w-5" strokeWidth={2.5} />
            </div>
            <div className="font-semibold">SafeVault</div>
          </Link>
          <div>
            <div className="text-3xl xl:text-4xl font-bold tracking-tight max-w-sm">
              Your memories. Safe forever.
            </div>
            <p className="mt-4 max-w-md text-white/85">
              Encrypted cloud backup for every photo and video, synced across all your devices.
            </p>
          </div>
          <div className="text-xs opacity-80">© SafeVault Photos</div>
        </div>
      </div>

      {/* Right form */}
      <div className="flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md">
          <Link to="/welcome" className="lg:hidden inline-flex items-center gap-2.5 mb-8">
            <div className="grid h-10 w-10 place-items-center rounded-2xl bg-gradient-primary text-white shadow-glow">
              <Shield className="h-5 w-5" strokeWidth={2.5} />
            </div>
            <div className="font-semibold">SafeVault</div>
          </Link>
          <h1 className="text-2xl md:text-3xl font-semibold tracking-tight">{title}</h1>
          <p className="mt-2 text-sm text-muted-foreground">{subtitle}</p>
          <div className="mt-8">{children}</div>
          {footer && <div className="mt-6 text-sm text-center text-muted-foreground">{footer}</div>}
        </div>
      </div>
    </div>
  );
}

export function SocialButtons() {
  return (
    <div className="grid grid-cols-2 gap-3">
      <button
        type="button"
        className="inline-flex items-center justify-center gap-2 rounded-full border bg-card px-4 h-11 text-sm font-medium shadow-soft hover:bg-muted transition"
      >
        <GoogleIcon /> Google
      </button>
      <button
        type="button"
        className="inline-flex items-center justify-center gap-2 rounded-full bg-foreground text-background px-4 h-11 text-sm font-medium shadow-soft hover:opacity-90 transition"
      >
        <AppleIcon /> Apple
      </button>
    </div>
  );
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 48 48" className="h-4 w-4" aria-hidden>
      <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9 3.5l6.7-6.7C35.6 2.4 30.2 0 24 0 14.6 0 6.5 5.4 2.6 13.3l7.8 6C12.4 13.1 17.7 9.5 24 9.5z"/>
      <path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.2-.4-4.7H24v9h12.4c-.5 2.8-2.1 5.2-4.5 6.8l7 5.4c4.1-3.8 6.5-9.3 6.5-16.5z"/>
      <path fill="#FBBC05" d="M10.4 28.7a14.5 14.5 0 010-9.3l-7.8-6a24 24 0 000 21.3l7.8-6z"/>
      <path fill="#34A853" d="M24 48c6.2 0 11.5-2 15.3-5.5l-7-5.4c-2 1.4-4.6 2.2-8.3 2.2-6.3 0-11.6-3.6-13.6-9.6l-7.8 6C6.5 42.6 14.6 48 24 48z"/>
    </svg>
  );
}

function AppleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden>
      <path d="M16.365 1.43c0 1.14-.42 2.2-1.26 3.13-.99 1.11-2.19 1.75-3.5 1.64-.16-1.09.4-2.24 1.24-3.1.87-.92 2.24-1.6 3.52-1.67zM20.5 17.36c-.55 1.27-.81 1.83-1.52 2.95-1 1.55-2.4 3.48-4.14 3.5-1.55.02-1.95-1.01-4.06-1-2.12.01-2.55 1.02-4.1 1-1.74-.02-3.07-1.76-4.06-3.31-2.76-4.33-3.05-9.4-1.35-12.1 1.21-1.92 3.11-3.05 4.9-3.05 1.82 0 2.97 1 4.48 1 1.46 0 2.35-1 4.46-1 1.6 0 3.3.87 4.51 2.37-3.96 2.17-3.31 7.83.88 9.64z"/>
    </svg>
  );
}
