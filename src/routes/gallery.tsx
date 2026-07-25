import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState, useRef } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { PageHeader } from "@/components/common/PageHeader";
import { PhotoCard } from "@/components/photo/PhotoCard";
import { PhotoDetailModal } from "@/components/photo/PhotoDetailModal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Search, Heart, CheckSquare2, Download, Share2, Trash2, ImageOff, CloudUpload } from "lucide-react";
import { type DbPhoto } from "@/lib/db-store";
import { useVault } from "@/hooks/use-vault";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export const Route = createFileRoute("/gallery")({
  head: () => ({ meta: [{ title: "Gallery — SafeVault Photos" }, { name: "description", content: "Browse, search, and organize your photo library." }] }),
  component: Gallery,
});

function Gallery() {
  const { photos, toggleFavorite, removePhoto, addPhotosToQueue } = useVault();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"all" | "favorites">("all");
  const [sort, setSort] = useState<"newest" | "oldest" | "name">("newest");
  const [selectMode, setSelectMode] = useState(false);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [openPhoto, setOpenPhoto] = useState<DbPhoto | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const list = useMemo(() => {
    let arr = photos.slice();
    if (filter === "favorites") arr = arr.filter((p) => p.favorite);
    if (query) arr = arr.filter((p) => p.title.toLowerCase().includes(query.toLowerCase()) || p.album.toLowerCase().includes(query.toLowerCase()));
    if (sort === "newest") arr.sort((a, b) => +new Date(b.uploadedAt) - +new Date(a.uploadedAt));
    if (sort === "oldest") arr.sort((a, b) => +new Date(a.uploadedAt) - +new Date(b.uploadedAt));
    if (sort === "name") arr.sort((a, b) => a.title.localeCompare(b.title));
    return arr;
  }, [photos, filter, query, sort]);

  const toggleFav = (id: string) => toggleFavorite(id);

  const toggleSelected = (id: string) => setSelected((prev) => {
    const s = new Set(prev); s.has(id) ? s.delete(id) : s.add(id); return s;
  });

  const clearSelection = () => { setSelected(new Set()); setSelectMode(false); };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      addPhotosToQueue(e.target.files);
      toast.info("Upload started. Check the Backup tab for progress!");
    }
  };

  const handleBulkDownload = () => {
    selected.forEach((id) => {
      const p = photos.find((photo) => photo.id === id);
      if (p) {
        const link = document.createElement("a");
        link.href = p.url;
        link.download = p.title || "photo";
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
    });
    toast.success(`${selected.size} downloads started`);
    clearSelection();
  };

  const handleBulkDelete = async () => {
    const count = selected.size;
    for (const id of selected) {
      await removePhoto(id);
    }
    toast.error(`${count} moved to trash`);
    clearSelection();
  };

  const handleBulkShare = () => {
    toast.success("Share link created for selected photos");
    clearSelection();
  };

  return (
    <AppLayout>
      <PageHeader
        title="Gallery"
        subtitle={`${list.length} ${list.length === 1 ? "photo" : "photos"}`}
        actions={
          <div className="flex gap-2">
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              className="hidden"
              multiple
              accept="image/*"
            />
            <Button
              className="rounded-full bg-gradient-primary text-white border-0 shadow-glow"
              onClick={() => fileInputRef.current?.click()}
            >
              <CloudUpload /> Upload
            </Button>
            <Button
              variant={selectMode ? "default" : "outline"}
              className="rounded-full"
              onClick={() => { setSelectMode(!selectMode); setSelected(new Set()); }}
            >
              <CheckSquare2 /> {selectMode ? "Cancel" : "Select"}
            </Button>
          </div>
        }
      />

      <div className="mb-6 grid gap-3 md:grid-cols-[1fr_auto_auto]">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search photos and albums" value={query} onChange={(e) => setQuery(e.target.value)} className="pl-9 h-11 rounded-full" />
        </div>
        <Tabs value={filter} onValueChange={(v) => setFilter(v as "all" | "favorites")}>
          <TabsList className="rounded-full">
            <TabsTrigger value="all" className="rounded-full">All</TabsTrigger>
            <TabsTrigger value="favorites" className="rounded-full"><Heart className="h-3.5 w-3.5" /> Favorites</TabsTrigger>
          </TabsList>
        </Tabs>
        <Select value={sort} onValueChange={(v) => setSort(v as "newest" | "oldest" | "name")}>
          <SelectTrigger className="w-full md:w-40 h-11 rounded-full"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="newest">Newest first</SelectItem>
            <SelectItem value="oldest">Oldest first</SelectItem>
            <SelectItem value="name">Name (A–Z)</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {selectMode && selected.size > 0 && (
        <div className="sticky top-16 z-20 mb-4 flex items-center justify-between gap-2 rounded-2xl glass border p-3 shadow-elevated animate-fade-in-up">
          <div className="text-sm font-medium">{selected.size} selected</div>
          <div className="flex items-center gap-1.5">
            <Button size="sm" variant="ghost" onClick={handleBulkDownload}><Download /> Download</Button>
            <Button size="sm" variant="ghost" onClick={handleBulkShare}><Share2 /> Share</Button>
            <Button size="sm" variant="ghost" className="text-destructive" onClick={handleBulkDelete}><Trash2 /> Delete</Button>
            <Button size="sm" variant="outline" onClick={clearSelection}>Done</Button>
          </div>
        </div>
      )}

      {list.length === 0 ? (
        <EmptyState onUploadClick={() => fileInputRef.current?.click()} />
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
          {list.map((p) => (
            <div key={p.id} className="relative">
              <PhotoCard
                photo={p}
                selected={selected.has(p.id)}
                onClick={() => selectMode ? toggleSelected(p.id) : setOpenPhoto(p)}
                onToggleFavorite={() => toggleFav(p.id)}
              />
              {selectMode && (
                <div className={cn(
                  "absolute top-2 left-2 h-6 w-6 rounded-full border-2 border-white shadow-soft grid place-items-center transition",
                  selected.has(p.id) ? "bg-primary" : "bg-black/30",
                )}>
                  {selected.has(p.id) && <div className="h-2.5 w-2.5 rounded-full bg-white" />}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <PhotoDetailModal
        photo={openPhoto}
        open={!!openPhoto}
        onOpenChange={(v) => !v && setOpenPhoto(null)}
        onToggleFavorite={toggleFav}
        onDelete={removePhoto}
      />
    </AppLayout>
  );
}

function EmptyState({ onUploadClick }: { onUploadClick?: () => void }) {
  return (
    <div className="rounded-3xl border border-dashed p-16 text-center bg-card">
      <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-muted"><ImageOff className="h-6 w-6 text-muted-foreground" /></div>
      <h3 className="mt-4 text-lg font-semibold">No photos found</h3>
      <p className="mt-1 text-sm text-muted-foreground">Get started by uploading some beautiful memories.</p>
      {onUploadClick && (
        <Button onClick={onUploadClick} className="mt-4 rounded-full bg-gradient-primary text-white border-0 shadow-glow">
          <CloudUpload /> Upload photos
        </Button>
      )}
    </div>
  );
}
