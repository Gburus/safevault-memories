import { createFileRoute, Link } from "@tanstack/react-router";
import { AppLayout } from "@/components/layout/AppLayout";
import { PageHeader } from "@/components/common/PageHeader";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { ShieldCheck, HardDrive, Sparkles, LogOut, Trash2 } from "lucide-react";
import { mockUser } from "@/lib/mock-data";
import { useVault } from "@/hooks/use-vault";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/profile")({
  head: () => ({ meta: [{ title: "Profile — SafeVault Photos" }, { name: "description", content: "Manage your account, view your security status, and check your storage." }] }),
  component: Profile,
});

function Profile() {
  const { stats, clearAllData } = useVault();
  const pct = (stats.usedGb / stats.totalGb) * 100;

  const handleWipeData = () => {
    if (confirm("Are you sure you want to completely delete all photos, albums, and activities? This cannot be undone!")) {
      clearAllData();
    }
  };

  return (
    <AppLayout>
      <PageHeader title="Profile" subtitle="Manage your account, storage, and security." />

      <div className="grid gap-6 md:grid-cols-[280px_1fr]">
        {/* Profile Card */}
        <Card className="border-0 shadow-soft h-fit">
          <CardContent className="p-6 text-center">
            <Avatar className="h-24 w-24 mx-auto ring-4 ring-primary/10">
              <AvatarImage src={mockUser.avatar} />
              <AvatarFallback>AM</AvatarFallback>
            </Avatar>
            <div className="mt-4 text-lg font-semibold">{mockUser.name}</div>
            <div className="text-sm text-muted-foreground">{mockUser.email}</div>
            <div className="mt-2 text-xs text-muted-foreground">Member since {mockUser.memberSince}</div>
            <div className="mt-4 flex justify-center">
              <Badge className="bg-[color-mix(in_oklab,var(--secondary)_15%,transparent)] text-[color-mix(in_oklab,var(--secondary)_90%,black)] border-0 rounded-full py-1 px-3">
                <Sparkles className="h-4 w-4 text-[var(--secondary)]" /> {mockUser.plan}
              </Badge>
            </div>
          </CardContent>
        </Card>

        {/* Details and settings tabs */}
        <div className="space-y-6">
          <Tabs defaultValue="account" className="w-full">
            <TabsList className="rounded-full w-full justify-start overflow-x-auto bg-muted p-1">
              <TabsTrigger value="account" className="rounded-full flex-1 md:flex-none">Account Settings</TabsTrigger>
              <TabsTrigger value="storage" className="rounded-full flex-1 md:flex-none">Storage Detail</TabsTrigger>
              <TabsTrigger value="security" className="rounded-full flex-1 md:flex-none">Wipe & Reset</TabsTrigger>
            </TabsList>

            <TabsContent value="account" className="mt-4 animate-fade-in-up">
              <Card className="border-0 shadow-soft">
                <CardContent className="p-6 space-y-4">
                  <h3 className="text-base font-semibold">Personal Information</h3>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label htmlFor="name">Full Name</Label>
                      <Input id="name" defaultValue={mockUser.name} readOnly />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="email">Email Address</Label>
                      <Input id="email" type="email" defaultValue={mockUser.email} readOnly />
                    </div>
                  </div>
                  <div className="pt-4 flex justify-end">
                    <Button disabled className="rounded-full">Save Changes (ReadOnly)</Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="storage" className="mt-4 animate-fade-in-up">
              <Card className="border-0 shadow-soft">
                <CardContent className="p-6">
                  <h3 className="text-base font-semibold mb-4">Storage Usage</h3>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="font-medium text-muted-foreground">Vault Storage</span>
                    <span className="font-semibold">{stats.usedGb.toFixed(3)} GB / {stats.totalGb} GB</span>
                  </div>
                  <Progress value={pct} className="h-3" />
                  <p className="text-xs text-muted-foreground mt-3">
                    Your current plan is the free Tier limit of {stats.totalGb} GB storage persisted in your local web browser using IndexedDB.
                  </p>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="security" className="mt-4 animate-fade-in-up">
              <Card className="border-0 shadow-soft border-destructive/20 border">
                <CardContent className="p-6 space-y-4">
                  <h3 className="text-base font-semibold text-destructive">Wipe Local SafeVault Data</h3>
                  <p className="text-sm text-muted-foreground">
                    This will permanently clear your local database, removing all uploaded photos, custom albums, and past activities from your current web browser session.
                  </p>
                  <div className="pt-2">
                    <Button variant="destructive" onClick={handleWipeData} className="rounded-full">
                      <Trash2 className="h-4 w-4 mr-2" /> Wipe All Data
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </AppLayout>
  );
}
