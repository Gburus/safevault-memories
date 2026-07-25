import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import {
  getAllPhotos,
  savePhoto,
  deletePhoto,
  getAllAlbums,
  saveAlbum,
  deleteAlbum,
  getAllActivities,
  saveActivity,
  deleteActivity,
  type DbPhoto,
  type DbAlbum,
  type DbActivity,
} from "./db-store";
import { toast } from "sonner";

export interface QueueItem {
  id: string;
  file: File;
  name: string;
  size: string;
  sizeBytes: number;
  progress: number;
  status: "queued" | "uploading" | "completed" | "failed";
}

export interface VaultStats {
  usedGb: number;
  totalGb: number;
  photosCount: number;
  videosCount: number;
  albumsCount: number;
}

interface VaultContextType {
  photos: DbPhoto[];
  albums: DbAlbum[];
  activities: DbActivity[];
  stats: VaultStats;
  queue: QueueItem[];
  paused: boolean;
  setPaused: (paused: boolean) => void;
  loadVault: () => Promise<void>;
  addPhotosToQueue: (files: FileList) => void;
  toggleFavorite: (photoId: string) => Promise<void>;
  removePhoto: (photoId: string) => Promise<void>;
  createAlbum: (name: string) => Promise<void>;
  renameAlbum: (albumId: string, newName: string) => Promise<void>;
  removeAlbum: (albumId: string) => Promise<void>;
  clearAllData: () => Promise<void>;
}

const VaultContext = createContext<VaultContextType | undefined>(undefined);

export function useVault() {
  const context = useContext(VaultContext);
  if (!context) {
    throw new Error("useVault must be used within a VaultProvider");
  }
  return context;
}

export function VaultProvider({ children }: { children: ReactNode }) {
  const [photos, setPhotos] = useState<DbPhoto[]>([]);
  const [albums, setAlbums] = useState<DbAlbum[]>([]);
  const [activities, setActivities] = useState<DbActivity[]>([]);
  const [queue, setQueue] = useState<QueueItem[]>([]);
  const [paused, setPaused] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadVault = async () => {
    try {
      const p = await getAllPhotos();
      const a = await getAllAlbums();
      const act = await getAllActivities();
      setPhotos(p);
      setAlbums(a);
      setActivities(act);
    } catch (e) {
      console.error("Failed to load SafeVault from IndexedDB", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadVault();
  }, []);

  const clearAllData = async () => {
    try {
      const p = await getAllPhotos();
      const a = await getAllAlbums();
      const act = await getAllActivities();
      for (const ph of p) await deletePhoto(ph.id);
      for (const al of a) await deleteAlbum(al.id);
      for (const ac of act) await deleteActivity(ac.id);
      setPhotos([]);
      setAlbums([]);
      setActivities([]);
      setQueue([]);
      toast.success("Vault wiped successfully");
    } catch (e) {
      console.error(e);
      toast.error("Failed to clear vault");
    }
  };

  // Stats calculation
  const totalSizeBytes = photos.reduce((sum, p) => sum + (p.sizeBytes || 0), 0);
  const usedGb = Number((totalSizeBytes / (1024 * 1024 * 1024)).toFixed(4));
  const stats: VaultStats = {
    usedGb: usedGb > 0 ? usedGb : 0,
    totalGb: 10, // 10 GB limit for free vault
    photosCount: photos.length,
    videosCount: 0,
    albumsCount: albums.length,
  };

  // Toggle Favorite
  const toggleFavorite = async (photoId: string) => {
    const updated = photos.map((p) => {
      if (p.id === photoId) {
        const item = { ...p, favorite: !p.favorite };
        savePhoto(item).catch(console.error);
        return item;
      }
      return p;
    });
    setPhotos(updated);
  };

  // Remove Photo
  const removePhoto = async (photoId: string) => {
    try {
      const photo = photos.find((p) => p.id === photoId);
      await deletePhoto(photoId);
      setPhotos((prev) => prev.filter((p) => p.id !== photoId));

      // Add activity
      const activity: DbActivity = {
        id: `act-${Date.now()}`,
        action: "Deleted",
        detail: photo ? `"${photo.title}"` : "photo",
        time: new Date().toISOString(),
        icon: "delete",
      };
      await saveActivity(activity);
      setActivities((prev) => [activity, ...prev]);

      toast.success("Photo deleted successfully");
    } catch (e) {
      console.error(e);
      toast.error("Failed to delete photo");
    }
  };

  // Create Album
  const createAlbum = async (name: string) => {
    try {
      const newAlbum: DbAlbum = {
        id: `a-${Date.now()}`,
        name,
        cover: "", // Will be updated as photos are added, or placeholder
        count: 0,
        shared: false,
        updatedAt: "just now",
      };
      await saveAlbum(newAlbum);
      setAlbums((prev) => [newAlbum, ...prev]);

      const activity: DbActivity = {
        id: `act-${Date.now()}`,
        action: "Created",
        detail: `New album: ${name}`,
        time: new Date().toISOString(),
        icon: "album",
      };
      await saveActivity(activity);
      setActivities((prev) => [activity, ...prev]);

      toast.success(`Album "${name}" created`);
    } catch (e) {
      console.error(e);
      toast.error("Failed to create album");
    }
  };

  // Rename Album
  const renameAlbum = async (albumId: string, newName: string) => {
    try {
      const album = albums.find((a) => a.id === albumId);
      if (!album) return;
      const updated = { ...album, name: newName, updatedAt: "just now" };
      await saveAlbum(updated);
      setAlbums((prev) => prev.map((a) => (a.id === albumId ? updated : a)));
      toast.success("Album renamed");
    } catch (e) {
      console.error(e);
      toast.error("Failed to rename album");
    }
  };

  // Remove Album
  const removeAlbum = async (albumId: string) => {
    try {
      const album = albums.find((a) => a.id === albumId);
      await deleteAlbum(albumId);
      setAlbums((prev) => prev.filter((a) => a.id !== albumId));

      const activity: DbActivity = {
        id: `act-${Date.now()}`,
        action: "Deleted",
        detail: album ? `Album "${album.name}"` : "album",
        time: new Date().toISOString(),
        icon: "delete",
      };
      await saveActivity(activity);
      setActivities((prev) => [activity, ...prev]);

      toast.success("Album deleted");
    } catch (e) {
      console.error(e);
      toast.error("Failed to delete album");
    }
  };

  // Queue and Upload Processing
  const addPhotosToQueue = (files: FileList) => {
    const newItems: QueueItem[] = Array.from(files).map((file) => {
      const sizeMB = file.size / (1024 * 1024);
      return {
        id: `q-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        file,
        name: file.name,
        size: `${sizeMB.toFixed(1)} MB`,
        sizeBytes: file.size,
        progress: 0,
        status: "queued",
      };
    });

    setQueue((prev) => [...prev, ...newItems]);
    toast.success(`${newItems.length} file(s) added to upload queue`);
  };

  // Handle active uploading
  useEffect(() => {
    if (paused) return;

    const activeItem = queue.find((item) => item.status === "uploading");
    const nextItem = queue.find((item) => item.status === "queued");

    if (!activeItem && nextItem) {
      // Start uploading the next item
      setQueue((prev) =>
        prev.map((item) =>
          item.id === nextItem.id ? { ...item, status: "uploading" } : item
        )
      );
      return;
    }

    if (activeItem) {
      const interval = setInterval(() => {
        setQueue((prev) => {
          return prev.map((item) => {
            if (item.id === activeItem.id) {
              const nextProgress = item.progress + Math.floor(Math.random() * 15) + 5;
              if (nextProgress >= 100) {
                // Upload complete! Let's save the photo to IndexedDB
                clearInterval(interval);
                finalizePhotoUpload(item);
                return { ...item, progress: 100, status: "completed" };
              }
              return { ...item, progress: nextProgress };
            }
            return item;
          });
        });
      }, 150);

      return () => clearInterval(interval);
    }
  }, [queue, paused]);

  const finalizePhotoUpload = (queueItem: QueueItem) => {
    const reader = new FileReader();
    reader.onload = async (e) => {
      const dataUrl = e.target?.result as string;

      // Attempt to load image dimensions
      const img = new Image();
      img.src = dataUrl;
      img.onload = async () => {
        const resolution = `${img.naturalWidth}×${img.naturalHeight}`;

        const photoTitle = queueItem.name.substring(0, queueItem.name.lastIndexOf(".")) || queueItem.name;

        const newPhoto: DbPhoto = {
          id: `p-${Date.now()}`,
          url: dataUrl,
          thumb: dataUrl,
          title: photoTitle,
          album: "Uncategorized",
          favorite: false,
          uploadedAt: new Date().toISOString(),
          size: queueItem.size,
          sizeBytes: queueItem.sizeBytes,
          resolution,
        };

        try {
          await savePhoto(newPhoto);
          setPhotos((prev) => [newPhoto, ...prev]);

          // Create/update default Uncategorized album or active album cover
          let uncategorizedAlbum = albums.find((a) => a.name === "Uncategorized");
          if (!uncategorizedAlbum) {
            uncategorizedAlbum = {
              id: "a-uncat",
              name: "Uncategorized",
              cover: dataUrl,
              count: 1,
              shared: false,
              updatedAt: "just now",
            };
          } else {
            uncategorizedAlbum = {
              ...uncategorizedAlbum,
              cover: dataUrl,
              count: uncategorizedAlbum.count + 1,
              updatedAt: "just now",
            };
          }
          await saveAlbum(uncategorizedAlbum);
          setAlbums((prev) => {
            const exists = prev.some((a) => a.name === "Uncategorized");
            if (exists) {
              return prev.map((a) => (a.name === "Uncategorized" ? uncategorizedAlbum! : a));
            } else {
              return [uncategorizedAlbum!, ...prev];
            }
          });

          // Add upload activity
          const activity: DbActivity = {
            id: `act-${Date.now()}`,
            action: "Uploaded",
            detail: `"${photoTitle}" to Uncategorized`,
            time: new Date().toISOString(),
            icon: "upload",
          };
          await saveActivity(activity);
          setActivities((prev) => [activity, ...prev]);

          toast.success(`Uploaded "${photoTitle}" successfully!`);
        } catch (err) {
          console.error("Failed to save uploaded photo to IndexedDB:", err);
          toast.error(`Failed to save "${photoTitle}"`);
        }
      };
    };
    reader.readAsDataURL(queueItem.file);
  };

  return (
    <VaultContext.Provider
      value={{
        photos,
        albums,
        activities,
        stats,
        queue,
        paused,
        setPaused,
        loadVault,
        addPhotosToQueue,
        toggleFavorite,
        removePhoto,
        createAlbum,
        renameAlbum,
        removeAlbum,
        clearAllData,
      }}
    >
      {children}
    </VaultContext.Provider>
  );
}
