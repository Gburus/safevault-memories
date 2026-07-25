import { useRef, useState } from "react";
import { CloudUpload, ImagePlus, Check } from "lucide-react";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useVault } from "@/hooks/use-vault";
import { cn } from "@/lib/utils";
import type { DbAlbum } from "@/lib/db-store";
import { toast } from "sonner";

export function AddPhotosDialog({
  album,
  open,
  onOpenChange,
}: {
  album: DbAlbum | null;
  open: boolean;
  onOpenChange: (v: boolean) => void;
}) {
  const { photos, addPhotosToQueue, addExistingPhotosToAlbum } = useVault();
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [saving, setSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!album) return null;

  const available = photos.filter((p) => p.albumId !== album.id);

  const toggle = (id: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const handleSave = async () => {
    setSaving(true);
    await addExistingPhotosToAlbum(album.id, Array.from(selected));
    setSaving(false);
    setSelected(new Set());
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Add photos to "{album.name}"</DialogTitle>
          <DialogDescription>Upload new photos or pick from your library.</DialogDescription>
        </DialogHeader>

        <input
          type="file"
          ref={fileInputRef}
          multiple
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            if (e.target.files?.length) {
              addPhotosToQueue(e.target.files, album.id);
              toast.info("Uploading to this album — track progress in Backup");
              onOpenChange(false);
            }
          }}
        />
        <Button variant="outline" className="rounded-full" onClick={() => fileInputRef.current?.click()}>
          <CloudUpload /> Upload new photos
        </Button>

        {available.length === 0 ? (
          <div className="rounded-2xl border border-dashed p-8 text-center">
            <ImagePlus className="mx-auto h-6 w-6 text-muted-foreground" />
            <p className="mt-2 text-sm text-muted-foreground">Every photo in your library is already in this album.</p>
          </div>
        ) : (
          <div className="grid max-h-72 grid-cols-3 gap-2 overflow-auto sm:grid-cols-4">
            {available.map((p) => {
              const isSelected = selected.has(p.id);
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => toggle(p.id)}
                  aria-pressed={isSelected}
                  className={cn(
                    "relative aspect-square overflow-hidden rounded-xl bg-muted outline-none transition",
                    isSelected && "ring-2 ring-primary ring-offset-2 ring-offset-background",
                  )}
                >
                  <img src={p.thumb} alt={p.title} className="h-full w-full object-cover" loading="lazy" />
                  {isSelected && (
                    <span className="absolute right-1.5 top-1.5 grid h-6 w-6 place-items-center rounded-full bg-primary text-primary-foreground">
                      <Check className="h-3.5 w-3.5" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button
            onClick={handleSave}
            disabled={selected.size === 0 || saving}
            className="bg-gradient-primary text-white border-0"
          >
            {saving ? "Adding…" : `Add ${selected.size || ""} photo(s)`.trim()}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
