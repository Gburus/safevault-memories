import { Link, useRouterState } from "@tanstack/react-router";
import { Home, Images, CloudUpload, FolderHeart, User, Search, Bell, Moon, Sun, Settings, Shield } from "lucide-react";
import type { ReactNode } from "react";
import { useTheme } from "@/lib/theme";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { mockNotifications, mockUser, storage } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

const navItems = [
  { to: "/", label: "Home", icon: Home },
  { to: "/gallery", label: "Gallery", icon: Images },
  { to: "/backup", label: "Backup", icon: CloudUpload },
  { to: "/albums", label: "Albums", icon: FolderHeart },
  { to: "/profile", label: "Profile", icon: User },
] as const;

function BrandMark() {
  return (
    <Link to="/" className="flex items-center gap-2.5 px-2">
      <div className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-primary shadow-glow">
        <Shield className="h-4.5 w-4.5 text-white" strokeWidth={2.5} />
      </div>
      <div className="min-w-0">
        <div className="text-[15px] font-semibold tracking-tight leading-none">SafeVault</div>
        <div className="text-[11px] text-muted-foreground leading-none mt-1">Photos</div>
      </div>
    </Link>
  );
}

function StorageIndicator({ compact = false }: { compact?: boolean }) {
  const pct = (storage.used / storage.total) * 100;
  if (compact) {
    return (
      <div className="rounded-2xl border bg-card p-3 shadow-soft">
        <div className="flex items-center justify-between text-xs mb-2">
          <span className="font-medium">Storage</span>
          <span className="text-muted-foreground">{storage.used} / {storage.total} GB</span>
        </div>
        <Progress value={pct} className="h-1.5" />
      </div>
    );
  }
  return (
    <div className="hidden lg:flex items-center gap-2.5 rounded-full border bg-card px-3 py-1.5 shadow-soft">
      <div className="relative h-6 w-6">
        <svg viewBox="0 0 36 36" className="h-6 w-6 -rotate-90">
          <circle cx="18" cy="18" r="14" fill="none" strokeWidth="4" className="stroke-muted" />
          <circle
            cx="18" cy="18" r="14" fill="none" strokeWidth="4" strokeLinecap="round"
            className="stroke-[var(--primary)]"
            strokeDasharray={`${pct * 0.88} 100`}
          />
        </svg>
      </div>
      <div className="text-xs leading-tight">
        <div className="font-medium">{storage.used} GB</div>
        <div className="text-muted-foreground">of {storage.total} GB</div>
      </div>
    </div>
  );
}

function DesktopSidebar() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  return (
    <aside className="hidden md:flex md:w-64 lg:w-72 shrink-0 flex-col border-r bg-sidebar">
      <div className="h-16 flex items-center px-4 border-b">
        <BrandMark />
      </div>
      <nav className="flex-1 p-3 space-y-1">
        {navItems.map((item) => {
          const active = item.to === "/" ? pathname === "/" : pathname.startsWith(item.to);
          const Icon = item.icon;
          return (
            <Link
              key={item.to}
              to={item.to}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all",
                active
                  ? "bg-primary text-primary-foreground shadow-glow"
                  : "text-muted-foreground hover:bg-sidebar-accent hover:text-foreground",
              )}
            >
              <Icon className="h-4.5 w-4.5" />
              <span>{item.label}</span>
            </Link>
          );
        })}
        <div className="pt-2">
          <Link
            to="/settings"
            className={cn(
              "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all",
              pathname.startsWith("/settings")
                ? "bg-primary text-primary-foreground shadow-glow"
                : "text-muted-foreground hover:bg-sidebar-accent hover:text-foreground",
            )}
          >
            <Settings className="h-4.5 w-4.5" /> Settings
          </Link>
        </div>
      </nav>
      <div className="p-3">
        <StorageIndicator compact />
        <Link to="/backup" className="mt-3 block">
          <Button className="w-full bg-gradient-primary text-white hover:opacity-95 shadow-glow border-0">
            <CloudUpload className="h-4 w-4" /> Upload photos
          </Button>
        </Link>
      </div>
    </aside>
  );
}

function MobileNav() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  return (
    <nav
      className="md:hidden fixed bottom-0 inset-x-0 z-40 glass border-t"
      aria-label="Primary"
    >
      <div className="grid grid-cols-5 h-16 px-1 pb-[env(safe-area-inset-bottom)]">
        {navItems.map((item) => {
          const active = item.to === "/" ? pathname === "/" : pathname.startsWith(item.to);
          const Icon = item.icon;
          return (
            <Link
              key={item.to}
              to={item.to}
              className="flex flex-col items-center justify-center gap-1 text-[10px] font-medium"
            >
              <div className={cn(
                "grid h-9 w-9 place-items-center rounded-xl transition-all",
                active ? "bg-primary text-primary-foreground shadow-glow" : "text-muted-foreground",
              )}>
                <Icon className="h-4.5 w-4.5" />
              </div>
              <span className={active ? "text-foreground" : "text-muted-foreground"}>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

function TopBar() {
  const { theme, toggle } = useTheme();
  const unread = mockNotifications.filter((n) => !n.read).length;
  return (
    <header className="sticky top-0 z-30 glass border-b">
      <div className="h-16 flex items-center gap-3 px-4 md:px-6">
        <div className="md:hidden">
          <BrandMark />
        </div>
        <div className="flex-1 max-w-xl mx-auto md:mx-0">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
            <Input
              placeholder="Search photos, albums, people…"
              className="pl-9 h-10 rounded-full bg-muted/60 border-transparent focus-visible:bg-card focus-visible:border-input"
            />
          </div>
        </div>
        <StorageIndicator />
        <Button variant="ghost" size="icon" aria-label="Toggle theme" onClick={toggle} className="rounded-full">
          {theme === "dark" ? <Sun className="h-4.5 w-4.5" /> : <Moon className="h-4.5 w-4.5" />}
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" aria-label="Notifications" className="rounded-full relative">
              <Bell className="h-4.5 w-4.5" />
              {unread > 0 && (
                <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-destructive ring-2 ring-background" />
              )}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-80">
            <DropdownMenuLabel className="flex items-center justify-between">
              Notifications
              <Badge variant="secondary" className="rounded-full">{unread} new</Badge>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            {mockNotifications.slice(0, 4).map((n) => (
              <DropdownMenuItem key={n.id} className="flex-col items-start gap-0.5 py-2.5">
                <div className="flex w-full items-center justify-between">
                  <span className="text-sm font-medium">{n.title}</span>
                  <span className="text-[10px] text-muted-foreground">{n.time}</span>
                </div>
                <span className="text-xs text-muted-foreground line-clamp-1">{n.message}</span>
              </DropdownMenuItem>
            ))}
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link to="/notifications" className="w-full justify-center text-primary font-medium">View all</Link>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button aria-label="Account menu" className="rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <Avatar className="h-9 w-9 ring-2 ring-background">
                <AvatarImage src={mockUser.avatar} alt={mockUser.name} />
                <AvatarFallback>AM</AvatarFallback>
              </Avatar>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>
              <div className="text-sm font-medium">{mockUser.name}</div>
              <div className="text-xs text-muted-foreground font-normal">{mockUser.email}</div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild><Link to="/profile">Profile</Link></DropdownMenuItem>
            <DropdownMenuItem asChild><Link to="/settings">Settings</Link></DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild><Link to="/auth/login">Log out</Link></DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}

export function AppLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh w-full bg-background text-foreground">
      <DesktopSidebar />
      <div className="flex-1 min-w-0 flex flex-col">
        <TopBar />
        <main className="flex-1 pb-24 md:pb-8">
          <div className="mx-auto w-full max-w-7xl px-4 md:px-6 lg:px-8 py-6 md:py-8 animate-fade-in-up">
            {children}
          </div>
        </main>
      </div>
      <MobileNav />
    </div>
  );
}
