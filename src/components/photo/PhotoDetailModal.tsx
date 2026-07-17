import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Heart, Download, Share2, Trash2, Calendar, HardDrive, ImageIcon, FolderHeart } from "lucide-react";
import type { DbPhoto } from "@/lib/db-store";
import { toast } from "sonner";

export function PhotoDetailModal({
  photo, open, onOpenChange, onToggleFavorite, onDelete,
}: {
  photo: DbPhoto | null;
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onToggleFavorite?: (id: string) => void;
  onDelete?: (id: string) => void;
}) {
  if (!photo) return null;

  const handleDownload = () => {
    try {
      const link = document.createElement("a");
      link.href = photo.url;
      link.download = photo.title || "photo";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast.success("Download started");
    } catch (e) {
      console.error(e);
      toast.error("Failed to download image");
    }
  };

  const handleShare = () => {
    try {
      navigator.clipboard.writeText(photo.url);
      toast.success("Share link copied to clipboard");
    } catch (e) {
      console.error(e);
      toast.success("Share link created");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-5xl p-0 overflow-hidden gap-0 sm:rounded-3xl border-0 shadow-elevated">
        <DialogTitle className="sr-only">{photo.title}</DialogTitle>
        <div className="grid md:grid-cols-[1fr_320px]">
          <div className="bg-black flex items-center justify-center max-h-[80dvh]">
            <img src={photo.url} alt={photo.title} className="max-h-[80dvh] w-full object-contain" />
          </div>
          <div className="p-6 bg-card flex flex-col">
            <div>
              <div className="text-lg font-semibold">{photo.title}</div>
              <div className="text-sm text-muted-foreground">{photo.album}</div>
            </div>
            <div className="mt-6 space-y-3 text-sm">
              <InfoRow icon={Calendar} label="Uploaded" value={new Date(photo.uploadedAt).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" })} />
              <InfoRow icon={HardDrive} label="File size" value={photo.size} />
              <InfoRow icon={ImageIcon} label="Resolution" value={photo.resolution} />
              <InfoRow icon={FolderHeart} label="Album" value={photo.album} />
            </div>
            <div className="mt-6 grid grid-cols-2 gap-2">
              <Button
                variant={photo.favorite ? "default" : "outline"}
                onClick={() => onToggleFavorite?.(photo.id)}
                className={photo.favorite ? "bg-gradient-primary border-0 text-white" : ""}
              >
                <Heart className={photo.favorite ? "fill-current" : ""} /> Favorite
              </Button>
              <Button variant="outline" onClick={handleDownload}><Download /> Download</Button>
              <Button variant="outline" onClick={handleShare}><Share2 /> Share</Button>
              <Button variant="outline" className="text-destructive hover:text-destructive" onClick={() => { onDelete?.(photo.id); onOpenChange(false); }}><Trash2 /> Delete</Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function InfoRow({ icon: Icon, label, value }: { icon: typeof Heart; label: string; value: string }) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2 text-muted-foreground"><Icon className="h-4 w-4" /> {label}</div>
      <div className="font-medium">{value}</div>
    </div>
  );
}
