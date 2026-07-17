import { createFileRoute } from "@tanstack/react-router";
import { AppLayout } from "@/components/layout/AppLayout";
import { PageHeader } from "@/components/common/PageHeader";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useTheme } from "@/lib/theme";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export const Route = createFileRoute("/settings")({
  head: () => ({ meta: [{ title: "Settings — SafeVault Photos" }] }),
  component: Settings,
});

function Settings() {
  const { theme, toggle } = useTheme();
  return (
    <AppLayout>
      <PageHeader title="Settings" subtitle="Fine-tune SafeVault to your needs." />
      <Tabs defaultValue="general" className="w-full">
        <TabsList className="rounded-full flex-wrap h-auto">
          {["general", "appearance", "language", "backup", "notifications", "privacy", "security", "about"].map((t) => (
            <TabsTrigger key={t} value={t} className="rounded-full capitalize">{t}</TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="general" className="mt-6">
          <SettingCard title="General">
            <Row label="Auto-organize by date" desc="Group your photos into smart date-based collections.">
              <Switch defaultChecked />
            </Row>
            <Row label="Face grouping" desc="Group photos by people using on-device ML.">
              <Switch defaultChecked />
            </Row>
            <Row label="Suggested albums" desc="Weekly suggestions from your recent moments.">
              <Switch />
            </Row>
          </SettingCard>
        </TabsContent>

        <TabsContent value="appearance" className="mt-6">
          <SettingCard title="Appearance">
            <Row label="Dark mode" desc="Reduce glare in low-light environments.">
              <Switch checked={theme === "dark"} onCheckedChange={toggle} />
            </Row>
            <Row label="Accent" desc="Choose your accent color.">
              <Select defaultValue="blue">
                <SelectTrigger className="w-40 rounded-full"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="blue">Ocean Blue</SelectItem>
                  <SelectItem value="purple">Violet</SelectItem>
                  <SelectItem value="cyan">Cyan</SelectItem>
                </SelectContent>
              </Select>
            </Row>
          </SettingCard>
        </TabsContent>

        <TabsContent value="language" className="mt-6">
          <SettingCard title="Language">
            <Row label="Display language" desc="Language used across the app.">
              <Select defaultValue="en">
                <SelectTrigger className="w-40 rounded-full"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="en">English</SelectItem>
                  <SelectItem value="es">Español</SelectItem>
                  <SelectItem value="fr">Français</SelectItem>
                  <SelectItem value="de">Deutsch</SelectItem>
                  <SelectItem value="ja">日本語</SelectItem>
                </SelectContent>
              </Select>
            </Row>
          </SettingCard>
        </TabsContent>

        <TabsContent value="backup" className="mt-6">
          <SettingCard title="Backup preferences">
            <Row label="Backup on Wi-Fi only" desc="Save mobile data by only uploading on Wi-Fi.">
              <Switch defaultChecked />
            </Row>
            <Row label="Original quality uploads" desc="Preserve full resolution photos.">
              <Switch defaultChecked />
            </Row>
            <Row label="Auto-backup videos" desc="Include videos in automatic backups.">
              <Switch />
            </Row>
          </SettingCard>
        </TabsContent>

        <TabsContent value="notifications" className="mt-6">
          <SettingCard title="Notifications">
            <Row label="Backup summary" desc="Weekly digest of your uploads."><Switch defaultChecked /></Row>
            <Row label="Storage alerts" desc="Notify me when storage is 80% full."><Switch defaultChecked /></Row>
            <Row label="Shared album activity" desc="New photos and comments on shared albums."><Switch /></Row>
          </SettingCard>
        </TabsContent>

        <TabsContent value="privacy" className="mt-6">
          <SettingCard title="Privacy">
            <Row label="End-to-end encryption" desc="Your photos are encrypted with your key."><Switch checked disabled /></Row>
            <Row label="Location metadata" desc="Include GPS data in uploaded files."><Switch defaultChecked /></Row>
            <Row label="Personalized suggestions" desc="Use my library to improve suggestions."><Switch /></Row>
          </SettingCard>
        </TabsContent>

        <TabsContent value="security" className="mt-6">
          <SettingCard title="Security">
            <Row label="Biometric unlock" desc="Face ID / Touch ID protection.">
              <Switch defaultChecked />
            </Row>
            <Row label="Session timeout" desc="Automatically lock after inactivity.">
              <Select defaultValue="15">
                <SelectTrigger className="w-40 rounded-full"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="5">5 minutes</SelectItem>
                  <SelectItem value="15">15 minutes</SelectItem>
                  <SelectItem value="60">1 hour</SelectItem>
                  <SelectItem value="never">Never</SelectItem>
                </SelectContent>
              </Select>
            </Row>
            <Row label="Recovery contacts" desc="Trusted contacts to help recover your vault.">
              <Button variant="outline" className="rounded-full" onClick={() => toast.success("Contacts updated")}>Manage</Button>
            </Row>
          </SettingCard>
        </TabsContent>

        <TabsContent value="about" className="mt-6">
          <SettingCard title="About SafeVault">
            <div className="space-y-3 text-sm">
              <div className="flex justify-between"><span className="text-muted-foreground">Version</span><span className="font-medium">3.4.1</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Build</span><span className="font-medium">2026.07.17</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Region</span><span className="font-medium">us-west-2</span></div>
            </div>
            <div className="mt-4 flex gap-2">
              <Button variant="outline" className="rounded-full">Terms</Button>
              <Button variant="outline" className="rounded-full">Privacy policy</Button>
              <Button variant="outline" className="rounded-full">Help center</Button>
            </div>
          </SettingCard>
        </TabsContent>
      </Tabs>
    </AppLayout>
  );
}

function SettingCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Card className="border-0 shadow-soft">
      <CardContent className="p-6">
        <div className="text-lg font-semibold mb-5">{title}</div>
        <div className="space-y-5">{children}</div>
      </CardContent>
    </Card>
  );
}

function Row({ label, desc, children }: { label: string; desc: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4">
      <div className="min-w-0">
        <Label className="text-sm font-medium">{label}</Label>
        <div className="text-xs text-muted-foreground mt-0.5">{desc}</div>
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  );
}
