import { Heart, MoreVertical } from "lucide-react";
import type { DbPhoto } from "@/lib/db-store";
import { cn } from "@/lib/utils";

export function PhotoCard({
  photo,
  selected,
  onClick,
  onToggleFavorite,
  className,
}: {
  photo: DbPhoto;
  selected?: boolean;
  onClick?: () => void;
  onToggleFavorite?: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "group relative block w-full overflow-hidden rounded-2xl bg-muted shadow-soft outline-none transition-all",
        "hover:shadow-elevated hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        selected && "ring-2 ring-primary ring-offset-2 ring-offset-background",
        className,
      )}
      aria-label={photo.title}
    >
      <img
        src={photo.thumb}
        alt={photo.title}
        loading="lazy"
        className="h-full w-full object-cover aspect-square transition-transform duration-500 group-hover:scale-105"
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-black/0 to-black/0 opacity-0 group-hover:opacity-100 transition-opacity" />
      <div className="absolute inset-x-0 bottom-0 p-3 opacity-0 group-hover:opacity-100 transition-opacity">
        <div className="text-white text-sm font-medium truncate text-left">{photo.title}</div>
        <div className="text-white/80 text-[11px] text-left">{photo.album} · {photo.size}</div>
      </div>
      <button
        type="button"
        onClick={(e) => { e.stopPropagation(); onToggleFavorite?.(); }}
        aria-label={photo.favorite ? "Remove favorite" : "Add favorite"}
        className="absolute top-2 right-2 grid h-8 w-8 place-items-center rounded-full bg-black/40 backdrop-blur text-white opacity-0 group-hover:opacity-100 transition hover:bg-black/60"
      >
        <Heart className={cn("h-4 w-4", photo.favorite && "fill-current text-[var(--destructive)]")} />
      </button>
      {photo.favorite && (
        <div className="absolute top-2 left-2 grid h-7 w-7 place-items-center rounded-full bg-white/95 text-[var(--destructive)] shadow-soft">
          <Heart className="h-3.5 w-3.5 fill-current" />
        </div>
      )}
    </button>
  );
}
