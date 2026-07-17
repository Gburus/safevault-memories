import { createFileRoute, Link } from "@tanstack/react-router";
import { AppLayout } from "@/components/layout/AppLayout";
import { PageHeader } from "@/components/common/PageHeader";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { KeyRound, Shield, Smartphone, Laptop, LogOut, Pencil, Sparkles } from "lucide-react";
import { mockUser, storage } from "@/lib/mock-data";
import { toast } from "sonner";

export const Route = createFileRoute("/profile")({
  head: () => ({ meta: [{ title: "Profile — SafeVault Photos" }] }),
  component: Profile,
});

function Profile() {
  const pct = (storage.used / storage.total) * 100;
  return (
    <AppLayout>
      <PageHeader title="Profile" subtitle="Manage your account and preferences." />

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="border-0 shadow-soft lg:col-span-1">
          <CardContent className="p-6 text-center">
            <div className="relative inline-block">
              <Avatar className="h-24 w-24 mx-auto ring-4 ring-background shadow-elevated">
                <AvatarImage src={mockUser.avatar} />
                <AvatarFallback>AM</AvatarFallback>
              </Avatar>
              <button className="absolute -bottom-1 -right-1 grid h-8 w-8 place-items-center rounded-full bg-gradient-primary text-white shadow-glow" aria-label="Change avatar">
                <Pencil className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="mt-4 text-lg font-semibold">{mockUser.name}</div>
            <div className="text-sm text-muted-foreground">{mockUser.email}</div>
            <div className="mt-2 text-xs text-muted-foreground">Member since {mockUser.memberSince}</div>
            <Separator className="my-5" />
            <div className="text-left">
              <div className="flex items-center gap-2 text-sm font-medium">
                <Sparkles className="h-4 w-4 text-[var(--secondary)]" /> {mockUser.plan}
              </div>
              <div className="mt-3">
                <Progress value={pct} className="h-1.5" />
                <div className="mt-2 flex justify-between text-xs text-muted-foreground">
                  <span>{storage.used} GB used</span>
                  <span>{storage.total} GB total</span>
                </div>
              </div>
              <Button className="mt-4 w-full rounded-full bg-gradient-primary text-white border-0">Upgrade plan</Button>
            </div>
          </CardContent>
        </Card>

        <div className="lg:col-span-2 grid gap-6">
          <Card className="border-0 shadow-soft">
            <CardContent className="p-6">
              <div className="text-lg font-semibold">Edit profile</div>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="name">Full name</Label>
                  <Input id="name" defaultValue={mockUser.name} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" type="email" defaultValue={mockUser.email} />
                </div>
              </div>
              <div className="mt-5 flex justify-end">
                <Button className="rounded-full bg-gradient-primary text-white border-0" onClick={() => toast.success("Profile updated")}>Save changes</Button>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-soft">
            <CardContent className="p-6">
              <div className="text-lg font-semibold flex items-center gap-2"><Shield className="h-5 w-5 text-primary" /> Security</div>
              <div className="mt-5 space-y-4">
                <Row title="Two-factor authentication" desc="Extra security via authenticator app.">
                  <Switch defaultChecked />
                </Row>
                <Row title="Email me on new sign-ins" desc="Alerts when a new device logs in.">
                  <Switch defaultChecked />
                </Row>
                <Row title="Change password" desc="Last changed 3 months ago.">
                  <Button variant="outline" className="rounded-full" onClick={() => toast.success("Reset email sent")}><KeyRound /> Change</Button>
                </Row>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-soft">
            <CardContent className="p-6">
              <div className="text-lg font-semibold">Connected devices</div>
              <div className="mt-4 space-y-3">
                <Device icon={Smartphone} name="iPhone 15 Pro" location="San Francisco, CA" current />
                <Device icon={Laptop} name="MacBook Pro" location="San Francisco, CA" />
                <Device icon={Smartphone} name="iPad Air" location="New York, NY" />
              </div>
              <div className="mt-5 flex justify-end">
                <Link to="/auth/login">
                  <Button variant="outline" className="rounded-full text-destructive hover:text-destructive"><LogOut /> Log out everywhere</Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </AppLayout>
  );
}

function Row({ title, desc, children }: { title: string; desc: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4">
      <div className="min-w-0">
        <div className="text-sm font-medium">{title}</div>
        <div className="text-xs text-muted-foreground">{desc}</div>
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  );
}

function Device({ icon: Icon, name, location, current }: { icon: typeof Smartphone; name: string; location: string; current?: boolean }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border p-3">
      <div className="grid h-10 w-10 place-items-center rounded-xl bg-muted"><Icon className="h-5 w-5" /></div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium">{name}</span>
          {current && <Badge className="border-0 bg-[color-mix(in_oklab,var(--success)_20%,transparent)] text-[color-mix(in_oklab,var(--success)_90%,black)]">This device</Badge>}
        </div>
        <div className="text-xs text-muted-foreground">{location}</div>
      </div>
      {!current && <Button variant="ghost" size="sm" className="rounded-full">Sign out</Button>}
    </div>
  );
}
