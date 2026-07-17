import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { PageHeader } from "@/components/common/PageHeader";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, AlertTriangle, Info, XCircle, BellOff } from "lucide-react";
import { mockNotifications, type Notification } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/notifications")({
  head: () => ({ meta: [{ title: "Notifications — SafeVault Photos" }] }),
  component: Notifications,
});

const iconMap = {
  success: { Icon: CheckCircle2, cls: "text-[var(--success)] bg-[color-mix(in_oklab,var(--success)_15%,transparent)]" },
  warning: { Icon: AlertTriangle, cls: "text-[color-mix(in_oklab,var(--warning)_80%,black)] bg-[color-mix(in_oklab,var(--warning)_20%,transparent)]" },
  info: { Icon: Info, cls: "text-primary bg-[color-mix(in_oklab,var(--primary)_15%,transparent)]" },
  danger: { Icon: XCircle, cls: "text-destructive bg-[color-mix(in_oklab,var(--destructive)_15%,transparent)]" },
};

function Notifications() {
  const [items, setItems] = useState<Notification[]>(mockNotifications);
  const markAll = () => setItems((it) => it.map((n) => ({ ...n, read: true })));
  const unread = items.filter((n) => !n.read).length;

  return (
    <AppLayout>
      <PageHeader
        title="Notifications"
        subtitle={unread ? `${unread} unread` : "You're all caught up"}
        actions={<Button variant="outline" className="rounded-full" onClick={markAll} disabled={!unread}>Mark all as read</Button>}
      />

      {items.length === 0 ? (
        <Card className="rounded-3xl border-dashed border p-16 text-center">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-muted"><BellOff className="h-6 w-6 text-muted-foreground" /></div>
          <h3 className="mt-4 text-lg font-semibold">No notifications</h3>
        </Card>
      ) : (
        <Card className="border-0 shadow-soft overflow-hidden">
          <ul className="divide-y">
            {items.map((n) => {
              const { Icon, cls } = iconMap[n.type];
              return (
                <li
                  key={n.id}
                  className={cn(
                    "flex items-start gap-4 p-4 transition-colors",
                    !n.read && "bg-[color-mix(in_oklab,var(--primary)_5%,transparent)]",
                  )}
                >
                  <div className={cn("grid h-10 w-10 place-items-center rounded-full shrink-0", cls)}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-3">
                      <div className="text-sm font-medium truncate">{n.title}</div>
                      <div className="text-xs text-muted-foreground shrink-0">{n.time}</div>
                    </div>
                    <div className="text-sm text-muted-foreground">{n.message}</div>
                  </div>
                  {!n.read && <Badge className="border-0 bg-primary text-primary-foreground">New</Badge>}
                </li>
              );
            })}
          </ul>
        </Card>
      )}
    </AppLayout>
  );
}
