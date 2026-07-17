import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { PageHeader } from "@/components/common/PageHeader";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { CloudUpload, Pause, Play, CheckCircle2, AlertCircle, Wifi, Gauge, HardDrive, Clock, FileImage } from "lucide-react";
import { toast } from "sonner";
import { mockPhotos } from "@/lib/mock-data";

export const Route = createFileRoute("/backup")({
  head: () => ({ meta: [{ title: "Backup — SafeVault Photos" }, { name: "description", content: "Monitor and manage your photo backup and sync." }] }),
  component: Backup,
});

const queue = mockPhotos.slice(0, 6).map((p, i) => ({
  ...p,
  progress: i === 0 ? 62 : i === 1 ? 100 : i === 2 ? 100 : i === 3 ? 24 : 0,
  status: i === 0 ? "uploading" : i <= 2 ? "done" : i === 3 ? "uploading" : "queued",
}));

function Backup() {
  const [paused, setPaused] = useState(false);
  const [overall, setOverall] = useState(64);

  useEffect(() => {
    if (paused) return;
    const t = setInterval(() => setOverall((o) => (o >= 98 ? 64 : o + 1)), 400);
    return () => clearInterval(t);
  }, [paused]);

  return (
    <AppLayout>
      <PageHeader
        title="Backup"
        subtitle="Continuous, encrypted photo backup."
        actions={
          <>
            <Button
              variant="outline"
              className="rounded-full"
              onClick={() => { setPaused((p) => !p); toast.success(paused ? "Backup resumed" : "Backup paused"); }}
            >
              {paused ? <><Play /> Resume</> : <><Pause /> Pause</>}
            </Button>
            <Button
              className="rounded-full bg-gradient-primary text-white border-0 shadow-glow"
              onClick={() => toast.success("Choose files to upload")}
            >
              <CloudUpload /> Upload files
            </Button>
          </>
        }
      />

      <div className="grid gap-4 md:gap-6 md:grid-cols-3">
        <Card className="md:col-span-2 border-0 shadow-soft">
          <CardContent className="p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-xs uppercase tracking-widest text-muted-foreground">Current backup</div>
                <div className="mt-1 text-xl font-semibold">Backing up 128 items</div>
              </div>
              <Badge className={paused ? "bg-warning text-warning-foreground border-0" : "bg-success text-success-foreground border-0"}>
                {paused ? <AlertCircle className="h-3 w-3" /> : <CheckCircle2 className="h-3 w-3" />}
                {paused ? "Paused" : "In progress"}
              </Badge>
            </div>
            <div className="mt-6">
              <Progress value={overall} className="h-2.5" />
              <div className="mt-2 flex items-center justify-between text-sm">
                <span className="text-muted-foreground">{overall}% · 82 of 128</span>
                <span className="text-muted-foreground">~ 3 min remaining</span>
              </div>
            </div>
            <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-3">
              <MiniStat icon={Wifi} label="Connection" value="Wi-Fi" />
              <MiniStat icon={Gauge} label="Upload speed" value="18.4 MB/s" />
              <MiniStat icon={Clock} label="Last backup" value="12 min ago" />
              <MiniStat icon={HardDrive} label="Storage used" value="174 GB" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-soft">
          <CardContent className="p-6">
            <div className="text-xs uppercase tracking-widest text-muted-foreground">Sync status</div>
            <div className="mt-4 space-y-3">
              <SyncRow label="iPhone 15 Pro" status="Synced now" tone="success" />
              <SyncRow label="MacBook Pro" status="2 min ago" tone="success" />
              <SyncRow label="iPad Air" status="Idle" tone="muted" />
              <SyncRow label="Pixel 9" status="Waiting" tone="warning" />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="mt-8">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold tracking-tight">Upload queue</h2>
          <span className="text-sm text-muted-foreground">{queue.filter((q) => q.status !== "done").length} pending</span>
        </div>
        <Card className="border-0 shadow-soft overflow-hidden">
          <ul className="divide-y">
            {queue.map((q) => (
              <li key={q.id} className="flex items-center gap-4 p-4">
                <img src={q.thumb} alt="" className="h-12 w-12 rounded-lg object-cover shrink-0" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-3">
                    <div className="truncate text-sm font-medium">{q.title}</div>
                    <div className="text-xs text-muted-foreground shrink-0">{q.size}</div>
                  </div>
                  <div className="mt-1.5 flex items-center gap-3">
                    <Progress value={q.progress} className="h-1.5 flex-1" />
                    <div className="w-14 text-right text-xs text-muted-foreground tabular-nums">
                      {q.status === "done" ? "Done" : q.status === "queued" ? "Queued" : `${q.progress}%`}
                    </div>
                  </div>
                </div>
                <div className="hidden sm:block">
                  {q.status === "done" ? (
                    <CheckCircle2 className="h-5 w-5 text-[var(--success)]" />
                  ) : q.status === "queued" ? (
                    <FileImage className="h-5 w-5 text-muted-foreground" />
                  ) : (
                    <div className="h-5 w-5 rounded-full border-2 border-primary border-t-transparent animate-spin" />
                  )}
                </div>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </AppLayout>
  );
}

function MiniStat({ icon: Icon, label, value }: { icon: typeof Wifi; label: string; value: string }) {
  return (
    <div className="rounded-xl bg-muted/60 p-3">
      <div className="flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-muted-foreground">
        <Icon className="h-3 w-3" /> {label}
      </div>
      <div className="mt-1 text-sm font-semibold">{value}</div>
    </div>
  );
}

function SyncRow({ label, status, tone }: { label: string; status: string; tone: "success" | "muted" | "warning" }) {
  const dot = tone === "success" ? "bg-[var(--success)]" : tone === "warning" ? "bg-[var(--warning)]" : "bg-muted-foreground/40";
  return (
    <div className="flex items-center justify-between text-sm">
      <div className="flex items-center gap-2">
        <span className={`inline-block h-2 w-2 rounded-full ${dot}`} />
        <span className="font-medium">{label}</span>
      </div>
      <span className="text-xs text-muted-foreground">{status}</span>
    </div>
  );
}
