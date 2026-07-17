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
  ArrowUpRight, CheckCircle2, Share2, Trash2, Album, Upload, HardDrive, ImageOff,
} from "lucide-react";
import { useVault } from "@/hooks/use-vault";
import { mockUser } from "@/lib/mock-data";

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
  const { photos, albums, activities, stats, queue } = useVault();
  const pct = (stats.usedGb / stats.totalGb) * 100;
  const firstName = mockUser.name.split(" ")[0];

  const pendingItems = queue.filter((q) => q.status !== "completed").length;

  return (
    <AppLayout>
      <PageHeader
        title={`Welcome back, ${firstName}`}
        subtitle="Your memories are backed up and safe."
        actions={
          <>
            <Link to="/backup">
              <Button className="rounded-full bg-gradient-primary text-white border-0 shadow-glow hover:opacity-95">
                <CloudUpload /> Go to Backup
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
              <div className="text-4xl md:text-5xl font-bold tracking-tight tabular-nums">{stats.usedGb.toFixed(3)}</div>
              <div className="pb-1.5 opacity-80">GB of {stats.totalGb} GB</div>
            </div>
            <div className="mt-6">
              <Progress value={pct} className="h-2 bg-white/20 [&>div]:bg-white" />
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-sm">
                <div className="flex items-center gap-4">
                  <Metric label="Photos" value={stats.photosCount.toLocaleString()} />
                  <Metric label="Videos" value="0" />
                  <Metric label="Albums" value={String(stats.albumsCount)} />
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
                <CheckCircle2 className="h-3 w-3" /> {pendingItems > 0 ? "Syncing" : "Synced"}
              </Badge>
            </div>
            <div className="mt-4">
              <div className="text-2xl font-semibold">{pendingItems > 0 ? "Syncing..." : "All safe"}</div>
              <div className="text-sm text-muted-foreground">
                {pendingItems > 0 ? `${pendingItems} file(s) remaining` : "Your safe has no pending uploads"}
              </div>
            </div>
            <div className="mt-5 grid grid-cols-2 gap-2">
              <Link to="/backup"><Button variant="outline" className="w-full rounded-full">Details</Button></Link>
              <Link to="/backup"><Button className="w-full rounded-full bg-primary hover:bg-primary/90 text-white">Back up now</Button></Link>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Stats row */}
      <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard icon={Images} label="Photos" value={String(stats.photosCount)} delta="Stored in IndexedDB" tone="primary" />
        <StatCard icon={Video} label="Videos" value="0" delta="0 upload(s)" tone="secondary" />
        <StatCard icon={FolderHeart} label="Albums" value={String(stats.albumsCount)} delta="Total albums" tone="accent" />
        <StatCard icon={ShieldCheck} label="Protected" value="100%" delta="End-to-end encrypted" tone="success" />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        {/* Recent uploads */}
        <div className="lg:col-span-2">
          <SectionHeader title="Recent uploads" to="/gallery" />
          {photos.length === 0 ? (
            <div className="rounded-2xl border border-dashed p-8 text-center bg-card">
              <ImageOff className="h-6 w-6 text-muted-foreground mx-auto mb-2" />
              <div className="text-sm font-semibold">No uploads yet</div>
              <p className="text-xs text-muted-foreground mt-1">Upload images to see them here.</p>
            </div>
          ) : (
            <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-4 gap-3">
              {photos.slice(0, 8).map((p) => (
                <PhotoCard key={p.id} photo={p} />
              ))}
            </div>
          )}

          <div className="mt-8">
            <SectionHeader title="Recent albums" to="/albums" />
            {albums.length === 0 ? (
              <div className="rounded-2xl border border-dashed p-8 text-center bg-card">
                <Album className="h-6 w-6 text-muted-foreground mx-auto mb-2" />
                <div className="text-sm font-semibold">No albums created</div>
                <p className="text-xs text-muted-foreground mt-1">Create albums to organize your collection.</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {albums.slice(0, 3).map((a) => (
                  <Link key={a.id} to="/albums" className="group relative block overflow-hidden rounded-2xl shadow-soft hover:shadow-elevated transition">
                    <div className="aspect-[4/3] w-full bg-muted flex items-center justify-center overflow-hidden">
                      {a.cover ? (
                        <img src={a.cover} alt={a.name} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                      ) : (
                        <Album className="h-8 w-8 text-muted-foreground" />
                      )}
                    </div>
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 p-3">
                      <div className="text-white font-semibold">{a.name}</div>
                      <div className="text-white/80 text-xs">{a.count} photos</div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Activity timeline */}
        <div>
          <SectionHeader title="Activity" />
          <Card className="border-0 shadow-soft">
            <CardContent className="p-2">
              {activities.length === 0 ? (
                <div className="p-8 text-center text-xs text-muted-foreground">
                  No recent activity logged
                </div>
              ) : (
                <ul className="divide-y">
                  {activities.slice(0, 10).map((a) => {
                    const Icon = activityIcon[a.icon] || ShieldCheck;
                    return (
                      <li key={a.id} className="flex items-start gap-3 p-3">
                        <div className="grid h-9 w-9 place-items-center rounded-full bg-muted shrink-0">
                          <Icon className="h-4 w-4 text-primary" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="text-sm">
                            <span className="font-medium">{a.action}</span>{" "}
                            <span className="text-muted-foreground">{a.detail}</span>
                          </div>
                          <div className="text-xs text-muted-foreground mt-0.5">
                            {new Date(a.time).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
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
