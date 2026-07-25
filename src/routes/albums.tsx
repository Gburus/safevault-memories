import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { PageHeader } from "@/components/common/PageHeader";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription,
} from "@/components/ui/dialog";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { FolderPlus, MoreHorizontal, Pencil, Trash2, Users, FolderHeart, Album as AlbumIcon, ImagePlus } from "lucide-react";
import { useVault } from "@/hooks/use-vault";
import { toast } from "sonner";
import { ShareAlbumDialog } from "@/components/albums/ShareAlbumDialog";
import { AddPhotosDialog } from "@/components/albums/AddPhotosDialog";
import type { DbAlbum } from "@/lib/db-store";

export const Route = createFileRoute("/albums")({
  head: () => ({ meta: [{ title: "Albums — SafeVault Photos" }, { name: "description", content: "Organize your memories into beautiful albums." }] }),
  component: Albums,
});

function Albums() {
  const { albums, createAlbum, renameAlbum, removeAlbum } = useVault();
  const [openCreate, setOpenCreate] = useState(false);
  const [editing, setEditing] = useState<{ id: string; name: string } | null>(null);
  const [deleting, setDeleting] = useState<{ id: string; name: string } | null>(null);
  const [name, setName] = useState("");
  const [sharing, setSharing] = useState<DbAlbum | null>(null);
  const [adding, setAdding] = useState<DbAlbum | null>(null);

  const handleCreate = async () => {
    if (!name.trim()) return toast.error("Please enter a name");
    await createAlbum(name.trim());
    setName("");
    setOpenCreate(false);
  };

  const handleRename = async () => {
    if (!editing || !name.trim()) return;
    await renameAlbum(editing.id, name.trim());
    setEditing(null);
    setName("");
  };

  const handleRemove = async () => {
    if (!deleting) return;
    await removeAlbum(deleting.id);
    setDeleting(null);
  };

  return (
    <AppLayout>
      <PageHeader
        title="Albums"
        subtitle={`${albums.length} albums`}
        actions={
          <Dialog open={openCreate} onOpenChange={setOpenCreate}>
            <DialogTrigger asChild>
              <Button className="rounded-full bg-gradient-primary text-white border-0 shadow-glow">
                <FolderPlus /> New album
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create album</DialogTitle>
                <DialogDescription>Give your collection a memorable name.</DialogDescription>
              </DialogHeader>
              <div className="space-y-2">
                <Label htmlFor="album-name">Album name</Label>
                <Input id="album-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Summer 2025" autoFocus />
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setOpenCreate(false)}>Cancel</Button>
                <Button onClick={handleCreate} className="bg-gradient-primary text-white border-0">Create album</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        }
      />

      {albums.length === 0 ? (
        <Card className="rounded-3xl border-dashed border p-16 text-center bg-card">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-muted"><FolderHeart className="h-6 w-6 text-muted-foreground" /></div>
          <h3 className="mt-4 text-lg font-semibold">No albums yet</h3>
          <p className="mt-1 text-sm text-muted-foreground">Create your first album to start organizing.</p>
        </Card>
      ) : (
        <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {albums.map((a) => (
            <div key={a.id} className="group relative rounded-2xl overflow-hidden shadow-soft hover:shadow-elevated transition bg-card">
              <div className="relative aspect-[4/3] overflow-hidden bg-muted flex items-center justify-center">
                {a.cover ? (
                  <img src={a.cover} alt={a.name} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                ) : (
                  <AlbumIcon className="h-12 w-12 text-muted-foreground" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
                {a.shared && (
                  <Badge className="absolute top-3 left-3 bg-white/95 text-foreground border-0 shadow-soft">
                    <Users className="h-3 w-3" /> Shared
                  </Badge>
                )}
                <div className="absolute top-2 right-2">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button size="icon" variant="ghost" className="h-8 w-8 rounded-full bg-black/40 backdrop-blur text-white hover:bg-black/60">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => { setEditing(a); setName(a.name); }}>
                        <Pencil /> Rename
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => setAdding(a)}>
                        <ImagePlus /> Add photos
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => setSharing(a)}>
                        <Users /> Share &amp; invites
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem className="text-destructive" onClick={() => setDeleting(a)}>
                        <Trash2 /> Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
              <div className="p-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="font-semibold truncate">{a.name}</div>
                    <div className="text-xs text-muted-foreground">{a.count} photos · {a.updatedAt}</div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <ShareAlbumDialog album={sharing} open={!!sharing} onOpenChange={(v) => !v && setSharing(null)} />
      <AddPhotosDialog album={adding} open={!!adding} onOpenChange={(v) => !v && setAdding(null)} />

      {/* Edit dialog */}
      <Dialog open={!!editing} onOpenChange={(v) => !v && setEditing(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Rename album</DialogTitle>
            <DialogDescription>Update the album name.</DialogDescription>
          </DialogHeader>
          <Input value={name} onChange={(e) => setName(e.target.value)} autoFocus />
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditing(null)}>Cancel</Button>
            <Button onClick={handleRename} className="bg-gradient-primary text-white border-0">Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete confirm */}
      <AlertDialog open={!!deleting} onOpenChange={(v) => !v && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete "{deleting?.name}"?</AlertDialogTitle>
            <AlertDialogDescription>
              This removes the album but keeps its photos in your library. This can't be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleRemove} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Delete album</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AppLayout>
  );
}
