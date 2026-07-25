import { useMemo, useState } from "react";
import { Copy, Link2, Trash2, UserPlus, Users, ShieldCheck, Clock } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { useVault } from "@/hooks/use-vault";
import type { AlbumRole, DbAlbum } from "@/lib/db-store";

export function ShareAlbumDialog({
  album,
  open,
  onOpenChange,
}: {
  album: DbAlbum | null;
  open: boolean;
  onOpenChange: (v: boolean) => void;
}) {
  const { invitations, members, createInvite, revokeInvite, removeMember, inviteLink } = useVault();
  const [role, setRole] = useState<AlbumRole>("viewer");
  const [email, setEmail] = useState("");
  const [creating, setCreating] = useState(false);
  const [lastLink, setLastLink] = useState<string | null>(null);

  const albumInvites = useMemo(
    () => invitations.filter((i) => i.albumId === album?.id),
    [invitations, album?.id],
  );
  const albumMembers = useMemo(
    () => members.filter((m) => m.albumId === album?.id),
    [members, album?.id],
  );

  if (!album) return null;

  const copy = async (link: string) => {
    try {
      await navigator.clipboard.writeText(link);
      toast.success("Invite link copied");
    } catch {
      toast.info(link);
    }
  };

  const handleCreate = async () => {
    setCreating(true);
    const link = await createInvite(album.id, role, email);
    setCreating(false);
    if (link) {
      setLastLink(link);
      setEmail("");
      await copy(link);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Share "{album.name}"</DialogTitle>
          <DialogDescription>
            Generate an invite link, choose the access level, and manage who can see this album.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-[1fr_150px]">
            <div className="space-y-1.5">
              <Label htmlFor="invite-email">Email (optional)</Label>
              <Input
                id="invite-email"
                type="email"
                placeholder="friend@example.com"
                value={email}
                maxLength={255}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="invite-role">Access</Label>
              <Select value={role} onValueChange={(v) => setRole(v as AlbumRole)}>
                <SelectTrigger id="invite-role"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="viewer">Viewer</SelectItem>
                  <SelectItem value="contributor">Contributor</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <Button
            onClick={handleCreate}
            disabled={creating}
            className="w-full rounded-full bg-gradient-primary text-white border-0 shadow-glow"
          >
            <UserPlus /> {creating ? "Creating link…" : "Generate invite link"}
          </Button>

          {lastLink && (
            <div className="flex items-center gap-2 rounded-2xl border bg-muted/50 p-3">
              <Link2 className="h-4 w-4 text-muted-foreground shrink-0" />
              <span className="truncate text-xs">{lastLink}</span>
              <Button size="icon" variant="ghost" className="ml-auto h-8 w-8" onClick={() => copy(lastLink)} aria-label="Copy invite link">
                <Copy className="h-4 w-4" />
              </Button>
            </div>
          )}

          <section>
            <h4 className="mb-2 flex items-center gap-2 text-sm font-semibold">
              <Users className="h-4 w-4" /> People with access
              <Badge variant="secondary" className="rounded-full">{albumMembers.length}</Badge>
            </h4>
            {albumMembers.length === 0 ? (
              <p className="text-xs text-muted-foreground">Nobody has accepted an invite yet.</p>
            ) : (
              <ul className="divide-y rounded-2xl border">
                {albumMembers.map((m) => (
                  <li key={m.id} className="flex items-center gap-3 p-3">
                    <ShieldCheck className="h-4 w-4 text-primary shrink-0" />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-medium">{m.invitedEmail ?? "Member"}</div>
                      <div className="text-xs text-muted-foreground capitalize">{m.role}</div>
                    </div>
                    {album.isOwner && (
                      <Button size="sm" variant="ghost" className="text-destructive" onClick={() => removeMember(m.id)}>
                        <Trash2 className="h-4 w-4" /> Revoke
                      </Button>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section>
            <h4 className="mb-2 flex items-center gap-2 text-sm font-semibold">
              <Clock className="h-4 w-4" /> Invite links
              <Badge variant="secondary" className="rounded-full">{albumInvites.length}</Badge>
            </h4>
            {albumInvites.length === 0 ? (
              <p className="text-xs text-muted-foreground">No invite links generated yet.</p>
            ) : (
              <ul className="divide-y rounded-2xl border max-h-56 overflow-auto">
                {albumInvites.map((i) => (
                  <li key={i.id} className="flex items-center gap-3 p-3">
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-medium">{i.email ?? "Anyone with the link"}</div>
                      <div className="text-xs text-muted-foreground">
                        {i.role} · expires {new Date(i.expiresAt).toLocaleDateString()}
                      </div>
                    </div>
                    <Badge
                      variant="secondary"
                      className="rounded-full capitalize shrink-0"
                    >
                      {i.status}
                    </Badge>
                    <Button size="icon" variant="ghost" className="h-8 w-8" aria-label="Copy invite link" onClick={() => copy(inviteLink(i.token))}>
                      <Copy className="h-4 w-4" />
                    </Button>
                    {i.status === "pending" && (
                      <Button size="sm" variant="ghost" className="text-destructive" onClick={() => revokeInvite(i.id)}>
                        Revoke
                      </Button>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </DialogContent>
    </Dialog>
  );
}
