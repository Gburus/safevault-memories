import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { AuthShell } from "@/components/auth/AuthShell";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { acceptInvite, getInvitePreview } from "@/lib/invites.functions";
import { useAuth } from "@/hooks/use-auth";
import { useVault } from "@/hooks/use-vault";

export const Route = createFileRoute("/invite/$token")({
  head: () => ({
    meta: [
      { title: "Album invitation — SafeVault Photos" },
      { name: "description", content: "You've been invited to a shared SafeVault album. Sign in to accept the invitation." },
      { property: "og:title", content: "Album invitation — SafeVault Photos" },
      { property: "og:description", content: "You've been invited to a shared SafeVault album." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: InvitePage,
});

function InvitePage() {
  const { token } = Route.useParams();
  const nav = useNavigate();
  const { user, loading } = useAuth();
  const { loadVault } = useVault();
  const preview = useServerFn(getInvitePreview);
  const accept = useServerFn(acceptInvite);
  const [joining, setJoining] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ["invite", token],
    queryFn: () => preview({ data: { token } }),
  });

  const handleAccept = async () => {
    setJoining(true);
    try {
      const result = await accept({ data: { token } });
      await loadVault();
      toast.success(`You now have access to "${result.albumName}"`);
      nav({ to: "/albums" });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not accept this invite");
    } finally {
      setJoining(false);
    }
  };

  return (
    <AuthShell
      title="Album invitation"
      subtitle="Someone shared a SafeVault album with you."
      footer={<>Not you? <Link to="/welcome" className="text-primary font-medium hover:underline">Learn about SafeVault</Link></>}
    >
      {isLoading ? (
        <p className="text-sm text-muted-foreground">Loading invitation…</p>
      ) : !data?.found ? (
        <p className="text-sm text-destructive">This invite link is not valid.</p>
      ) : (
        <div className="space-y-5">
          <div className="rounded-2xl border bg-card p-5">
            <div className="text-lg font-semibold">{data.albumName}</div>
            <div className="mt-2 flex items-center gap-2">
              <Badge variant="secondary" className="rounded-full capitalize">{data.role} access</Badge>
              <Badge variant="secondary" className="rounded-full capitalize">{data.status}</Badge>
            </div>
            <p className="mt-3 text-sm text-muted-foreground">
              {data.role === "contributor"
                ? "You'll be able to view this album and add your own photos to it."
                : "You'll be able to view all photos in this album."}
            </p>
          </div>

          {data.status !== "pending" ? (
            <p className="text-sm text-muted-foreground">This invitation is no longer active.</p>
          ) : loading ? null : user ? (
            <Button
              onClick={handleAccept}
              disabled={joining}
              className="w-full h-11 rounded-full bg-gradient-primary text-white border-0 shadow-glow"
            >
              {joining ? "Joining…" : "Accept invitation"}
            </Button>
          ) : (
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Sign in or create an account to accept.</p>
              <div className="grid grid-cols-2 gap-2">
                <Link to="/auth/login" search={{}} className="contents">
                  <Button variant="outline" className="w-full rounded-full">Sign in</Button>
                </Link>
                <Link to="/auth/register" className="contents">
                  <Button className="w-full rounded-full bg-gradient-primary text-white border-0">Create account</Button>
                </Link>
              </div>
            </div>
          )}
        </div>
      )}
    </AuthShell>
  );
}
