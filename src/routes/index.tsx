import { createFileRoute, Link } from "@tanstack/react-router";
import { AppLayout } from "@/components/layout/AppLayout";
import { PageHeader } from "@/components/common/PageHeader";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { PhotoCard } from "@/components/photo/PhotoCard";
import {
  CloudUpload, RotateCcw, ShieldCheck, Images, FolderHeart, Video,
  ArrowUpRight, CheckCircle2, Share2, Trash2, Album, Upload, HardDrive,
} from "lucide-react";
import { mockPhotos, mockAlbums, mockActivity, mockUser, storage } from "@/lib/mock-data";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Dashboard — SafeVault Photos" },
      { name: "description", content: "Your SafeVault dashboard. Storage usage, backup status, recent uploads and activity." },
    ],
  }),
  component: HomeDashboard,
});

const activityIcon = { upload: Upload, share: Share2, delete: Trash2, shield: ShieldCheck, album: Album };

function HomeDashboard() {
  const pct = (storage.used / storage.total) * 100;
  const firstName = mockUser.name.split(" ")[0];

  return (
    <AppLayout>
      <PageHeader
        title={`Welcome back, ${firstName}`}
        subtitle="Your memories are backed up and safe."
        actions={
          <>
            <Button variant="outline" className="rounded-full hidden sm:inline-flex">
              <RotateCcw /> Restore
            </Button>
            <Link to="/backup">
              <Button className="rounded-full bg-gradient-primary text-white border-0 shadow-glow hover:opacity-95">
                <CloudUpload /> Upload
              </Button>
            </Link>
          </>
        }
      />

      <div className="grid gap-4 md:gap-6 md:grid-cols-3">
        {/* Storage hero card */}
        <Card className="md:col-span-2 overflow-hidden border-0 shadow-soft relative bg-gradient-primary text-white">
          <div className="absolute inset-0 bg-mesh opacity-40" />
          <CardContent className="relative p-6 md:p-8">
            <div className="flex items-center gap-2 text-xs uppercase tracking-widest opacity-80">
              <HardDrive className="h-3.5 w-3.5" /> Storage
            </div>
            <div className="mt-3 flex items-end gap-3">
              <div className="text-4xl md:text-5xl font-bold tracking-tight tabular-nums">{storage.used}</div>
              <div className="pb-1.5 opacity-80">GB of {storage.total} GB</div>
            </div>
            <div className="mt-6">
              <Progress value={pct} className="h-2 bg-white/20 [&>div]:bg-white" />
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-sm">
                <div className="flex items-center gap-4">
                  <Metric label="Photos" value={storage.photos.toLocaleString()} />
                  <Metric label="Videos" value={storage.videos.toLocaleString()} />
                  <Metric label="Albums" value={String(storage.albums)} />
                </div>
                <Button size="sm" variant="secondary" className="rounded-full bg-white text-primary hover:bg-white/90">
                  Upgrade plan <ArrowUpRight />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Backup status */}
        <Card className="border-0 shadow-soft">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="text-xs uppercase tracking-widest text-muted-foreground">Backup</div>
              <Badge variant="secondary" className="rounded-full bg-[color-mix(in_oklab,var(--success)_20%,transparent)] text-[color-mix(in_oklab,var(--success)_90%,black)] border-0">
                <CheckCircle2 className="h-3 w-3" /> Synced
              </Badge>
            </div>
            <div className="mt-4">
              <div className="text-2xl font-semibold">All safe</div>
              <div className="text-sm text-muted-foreground">Last backup 12 minutes ago</div>
            </div>
            <div className="mt-5 grid grid-cols-2 gap-2">
              <Link to="/backup"><Button variant="outline" className="w-full rounded-full">Details</Button></Link>
              <Button className="w-full rounded-full bg-primary hover:bg-primary/90">Back up now</Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Stats row */}
      <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard icon={Images} label="Photos" value="12,483" delta="+248 this week" tone="primary" />
        <StatCard icon={Video} label="Videos" value="342" delta="+12 this week" tone="secondary" />
        <StatCard icon={FolderHeart} label="Albums" value="18" delta="+2 new" tone="accent" />
        <StatCard icon={ShieldCheck} label="Protected" value="100%" delta="End-to-end encrypted" tone="success" />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        {/* Recent uploads */}
        <div className="lg:col-span-2">
          <SectionHeader title="Recent uploads" to="/gallery" />
          <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-4 gap-3">
            {mockPhotos.slice(0, 8).map((p) => (
              <PhotoCard key={p.id} photo={p} />
            ))}
          </div>

          <div className="mt-8">
            <SectionHeader title="Recent albums" to="/albums" />
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {mockAlbums.slice(0, 3).map((a) => (
                <Link key={a.id} to="/albums" className="group relative block overflow-hidden rounded-2xl shadow-soft hover:shadow-elevated transition">
                  <img src={a.cover} alt={a.name} className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-3">
                    <div className="text-white font-semibold">{a.name}</div>
                    <div className="text-white/80 text-xs">{a.count} photos</div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Activity timeline */}
        <div>
          <SectionHeader title="Activity" />
          <Card className="border-0 shadow-soft">
            <CardContent className="p-2">
              <ul className="divide-y">
                {mockActivity.map((a) => {
                  const Icon = activityIcon[a.icon];
                  return (
                    <li key={a.id} className="flex items-start gap-3 p-3">
                      <div className="grid h-9 w-9 place-items-center rounded-full bg-muted shrink-0">
                        <Icon className="h-4 w-4 text-primary" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-sm"><span className="font-medium">{a.action}</span> <span className="text-muted-foreground">{a.detail}</span></div>
                        <div className="text-xs text-muted-foreground mt-0.5">{a.time}</div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </AppLayout>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-lg font-semibold tabular-nums">{value}</div>
      <div className="text-[11px] uppercase tracking-wider opacity-80">{label}</div>
    </div>
  );
}

function SectionHeader({ title, to }: { title: string; to?: string }) {
  return (
    <div className="flex items-center justify-between mb-3">
      <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
      {to && (
        <Link to={to} className="text-sm font-medium text-primary hover:underline inline-flex items-center gap-1">
          See all <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      )}
    </div>
  );
}

function StatCard({
  icon: Icon, label, value, delta, tone,
}: { icon: typeof Images; label: string; value: string; delta: string; tone: "primary" | "secondary" | "accent" | "success" }) {
  const toneMap = {
    primary: "bg-[color-mix(in_oklab,var(--primary)_15%,transparent)] text-[var(--primary)]",
    secondary: "bg-[color-mix(in_oklab,var(--secondary)_15%,transparent)] text-[var(--secondary)]",
    accent: "bg-[color-mix(in_oklab,var(--accent)_25%,transparent)] text-[color-mix(in_oklab,var(--accent)_90%,black)]",
    success: "bg-[color-mix(in_oklab,var(--success)_18%,transparent)] text-[color-mix(in_oklab,var(--success)_90%,black)]",
  };
  return (
    <Card className="border-0 shadow-soft">
      <CardContent className="p-5">
        <div className={`inline-grid h-10 w-10 place-items-center rounded-xl ${toneMap[tone]}`}>
          <Icon className="h-5 w-5" />
        </div>
        <div className="mt-4 text-2xl font-semibold tabular-nums">{value}</div>
        <div className="text-xs text-muted-foreground mt-0.5">{label}</div>
        <div className="mt-3 text-[11px] text-muted-foreground">{delta}</div>
      </CardContent>
    </Card>
  );
}
