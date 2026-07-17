import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState, useRef } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { PageHeader } from "@/components/common/PageHeader";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { CloudUpload, Pause, Play, CheckCircle2, AlertCircle, Wifi, Gauge, HardDrive, Clock, FileImage } from "lucide-react";
import { toast } from "sonner";
import { useVault } from "@/hooks/use-vault";

export const Route = createFileRoute("/backup")({
  head: () => ({ meta: [{ title: "Backup — SafeVault Photos" }, { name: "description", content: "Monitor and manage your photo backup and sync." }] }),
  component: Backup,
});

function Backup() {
  const { queue, paused, setPaused, addPhotosToQueue, stats, activities } = useVault();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Calculate overall progress of the current queue
  const totalItems = queue.length;
  const pendingItems = queue.filter((q) => q.status !== "completed").length;
  const completedItems = queue.filter((q) => q.status === "completed").length;

  const overallProgress = totalItems > 0
    ? Math.round(queue.reduce((sum, item) => sum + item.progress, 0) / totalItems)
    : 100;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      addPhotosToQueue(e.target.files);
    }
  };

  const getSpeedValue = () => {
    if (totalItems === 0 || pendingItems === 0) return "Idle";
    if (paused) return "Paused";
    return "12.5 MB/s";
  };

  const getLastBackupTime = () => {
    const uploadActs = activities.filter((a) => a.icon === "upload");
    if (uploadActs.length === 0) return "No uploads yet";

    // Format distance or absolute time
    const last = new Date(uploadActs[0].time);
    const diffMs = Date.now() - last.getTime();
    const diffMins = Math.floor(diffMs / 60000);

    if (diffMins < 1) return "Just now";
    if (diffMins === 1) return "1 min ago";
    if (diffMins < 60) return `${diffMins} min ago`;
    return last.toLocaleDateString();
  };

  return (
    <AppLayout>
      <PageHeader
        title="Backup"
        subtitle="Continuous, encrypted photo backup."
        actions={
          <>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              className="hidden"
              multiple
              accept="image/*"
            />
            {totalItems > 0 && pendingItems > 0 && (
              <Button
                variant="outline"
                className="rounded-full"
                onClick={() => { setPaused(!paused); toast.success(paused ? "Backup resumed" : "Backup paused"); }}
              >
                {paused ? <><Play /> Resume</> : <><Pause /> Pause</>}
              </Button>
            )}
            <Button
              className="rounded-full bg-gradient-primary text-white border-0 shadow-glow"
              onClick={() => fileInputRef.current?.click()}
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
                <div className="mt-1 text-xl font-semibold">
                  {pendingItems > 0 ? `Backing up ${pendingItems} item(s)` : "All files backed up"}
                </div>
              </div>
              <Badge className={paused && pendingItems > 0 ? "bg-warning text-warning-foreground border-0" : pendingItems > 0 ? "bg-success text-success-foreground border-0" : "bg-muted text-muted-foreground border-0"}>
                {paused && pendingItems > 0 ? (
                  <>
                    <AlertCircle className="h-3 w-3" /> Paused
                  </>
                ) : pendingItems > 0 ? (
                  <>
                    <CheckCircle2 className="h-3 w-3 animate-pulse" /> In progress
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="h-3 w-3" /> Idle
                  </>
                )}
              </Badge>
            </div>
            <div className="mt-6">
              <Progress value={overallProgress} className="h-2.5" />
              <div className="mt-2 flex items-center justify-between text-sm">
                <span className="text-muted-foreground">
                  {overallProgress}% · {completedItems} of {totalItems} completed
                </span>
                {pendingItems > 0 && !paused && (
                  <span className="text-muted-foreground">
                    ~ {Math.ceil(pendingItems * 2)} sec remaining
                  </span>
                )}
              </div>
            </div>
            <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-3">
              <MiniStat icon={Wifi} label="Connection" value="Wi-Fi" />
              <MiniStat icon={Gauge} label="Upload speed" value={getSpeedValue()} />
              <MiniStat icon={Clock} label="Last backup" value={getLastBackupTime()} />
              <MiniStat icon={HardDrive} label="Storage used" value={`${stats.usedGb.toFixed(3)} GB`} />
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-soft">
          <CardContent className="p-6">
            <div className="text-xs uppercase tracking-widest text-muted-foreground">Sync status</div>
            <div className="mt-4 space-y-3">
              <SyncRow label="Web browser (This app)" status={pendingItems > 0 ? "Uploading" : "Synced now"} tone={pendingItems > 0 ? "warning" : "success"} />
              <SyncRow label="IndexedDB Storage" status="Online" tone="success" />
              <SyncRow label="Secure Vault Service" status="Idle" tone="muted" />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="mt-8">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold tracking-tight">Upload queue</h2>
          <span className="text-sm text-muted-foreground">{pendingItems} pending</span>
        </div>
        <Card className="border-0 shadow-soft overflow-hidden">
          {queue.length === 0 ? (
            <div className="p-12 text-center text-muted-foreground text-sm">
              <FileImage className="h-8 w-8 mx-auto mb-2 opacity-50" />
              The upload queue is empty. Choose "Upload files" above to start.
            </div>
          ) : (
            <ul className="divide-y">
              {queue.map((q) => (
                <li key={q.id} className="flex items-center gap-4 p-4">
                  <div className="h-12 w-12 rounded-lg bg-muted flex items-center justify-center overflow-hidden shrink-0">
                    {q.status === "completed" ? (
                      <img src={URL.createObjectURL(q.file)} alt="" className="h-full w-full object-cover" onLoad={(e) => URL.revokeObjectURL((e.target as HTMLImageElement).src)} />
                    ) : (
                      <FileImage className="h-6 w-6 text-muted-foreground" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-3">
                      <div className="truncate text-sm font-medium">{q.name}</div>
                      <div className="text-xs text-muted-foreground shrink-0">{q.size}</div>
                    </div>
                    <div className="mt-1.5 flex items-center gap-3">
                      <Progress value={q.progress} className="h-1.5 flex-1" />
                      <div className="w-14 text-right text-xs text-muted-foreground tabular-nums">
                        {q.status === "completed" ? "Completed" : q.status === "queued" ? "Queued" : `${q.progress}%`}
                      </div>
                    </div>
                  </div>
                  <div className="hidden sm:block">
                    {q.status === "completed" ? (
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
          )}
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
