import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth-context";
import {
  formatBytes,
  relativeTime,
  type AlbumRole,
  type DbActivity,
  type DbAlbum,
  type DbAlbumInvitation,
  type DbAlbumMember,
  type DbPhoto,
} from "./db-store";

export interface QueueItem {
  id: string;
  file: File;
  name: string;
  size: string;
  sizeBytes: number;
  progress: number;
  status: "queued" | "uploading" | "completed" | "failed";
  albumId: string | null;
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
  members: DbAlbumMember[];
  invitations: DbAlbumInvitation[];
  stats: VaultStats;
  queue: QueueItem[];
  paused: boolean;
  loading: boolean;
  setPaused: (paused: boolean) => void;
  loadVault: () => Promise<void>;
  addPhotosToQueue: (files: FileList, albumId?: string | null) => void;
  toggleFavorite: (photoId: string) => Promise<void>;
  removePhoto: (photoId: string) => Promise<void>;
  movePhotoToAlbum: (photoId: string, albumId: string | null) => Promise<void>;
  addExistingPhotosToAlbum: (albumId: string, photoIds: string[]) => Promise<void>;
  createAlbum: (name: string) => Promise<void>;
  renameAlbum: (albumId: string, newName: string) => Promise<void>;
  removeAlbum: (albumId: string) => Promise<void>;
  createInvite: (albumId: string, role: AlbumRole, email?: string) => Promise<string | null>;
  revokeInvite: (invitationId: string) => Promise<void>;
  removeMember: (memberId: string) => Promise<void>;
  inviteLink: (token: string) => string;
  clearAllData: () => Promise<void>;
}

const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;

const VaultContext = createContext<VaultContextType | undefined>(undefined);

export function useVault() {
  const context = useContext(VaultContext);
  if (!context) throw new Error("useVault must be used within a VaultProvider");
  return context;
}

export function VaultProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const userId = user?.id ?? null;

  const [photos, setPhotos] = useState<DbPhoto[]>([]);
  const [albums, setAlbums] = useState<DbAlbum[]>([]);
  const [activities, setActivities] = useState<DbActivity[]>([]);
  const [members, setMembers] = useState<DbAlbumMember[]>([]);
  const [invitations, setInvitations] = useState<DbAlbumInvitation[]>([]);
  const [queue, setQueue] = useState<QueueItem[]>([]);
  const [paused, setPaused] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadVault = useCallback(async () => {
    if (!userId) {
      setPhotos([]); setAlbums([]); setActivities([]); setMembers([]); setInvitations([]);
      setLoading(false);
      return;
    }
    try {
      const [albumRes, memberRes, inviteRes, photoRes, activityRes] = await Promise.all([
        supabase.from("albums").select("id, name, owner_id, is_shared, updated_at").order("updated_at", { ascending: false }),
        supabase.from("album_members").select("id, album_id, user_id, role, invited_email, created_at"),
        supabase.from("album_invitations").select("id, album_id, token, email, role, status, expires_at, accepted_at, created_at").order("created_at", { ascending: false }),
        supabase.from("photos").select("id, owner_id, album_id, title, data_url, size_bytes, resolution, favorite, created_at").order("created_at", { ascending: false }),
        supabase.from("activities").select("id, action, detail, icon, created_at").order("created_at", { ascending: false }).limit(40),
      ]);

      const memberRows: DbAlbumMember[] = (memberRes.data ?? []).map((m) => ({
        id: m.id, albumId: m.album_id, userId: m.user_id, role: m.role as AlbumRole,
        invitedEmail: m.invited_email, createdAt: m.created_at,
      }));

      const photoRows: DbPhoto[] = (photoRes.data ?? []).map((p) => ({
        id: p.id,
        url: p.data_url,
        thumb: p.data_url,
        title: p.title,
        albumId: p.album_id,
        album: (albumRes.data ?? []).find((a) => a.id === p.album_id)?.name ?? "Uncategorized",
        ownerId: p.owner_id,
        favorite: p.favorite,
        uploadedAt: p.created_at,
        size: formatBytes(Number(p.size_bytes ?? 0)),
        sizeBytes: Number(p.size_bytes ?? 0),
        resolution: p.resolution ?? "—",
      }));

      const albumRows: DbAlbum[] = (albumRes.data ?? []).map((a) => {
        const albumPhotos = photoRows.filter((p) => p.albumId === a.id);
        const myMembership = memberRows.find((m) => m.albumId === a.id && m.userId === userId);
        return {
          id: a.id,
          name: a.name,
          cover: albumPhotos[0]?.thumb ?? "",
          count: albumPhotos.length,
          shared: a.is_shared,
          updatedAt: relativeTime(a.updated_at),
          ownerId: a.owner_id,
          isOwner: a.owner_id === userId,
          myRole: a.owner_id === userId ? "owner" : (myMembership?.role ?? "viewer"),
        };
      });

      setAlbums(albumRows);
      setMembers(memberRows);
      setInvitations((inviteRes.data ?? []).map((i) => ({
        id: i.id, albumId: i.album_id, token: i.token, email: i.email,
        role: i.role as AlbumRole, status: i.status as DbAlbumInvitation["status"],
        expiresAt: i.expires_at, acceptedAt: i.accepted_at, createdAt: i.created_at,
      })));
      setPhotos(photoRows);
      setActivities((activityRes.data ?? []).map((a) => ({
        id: a.id, action: a.action, detail: a.detail,
        time: a.created_at, icon: (a.icon as DbActivity["icon"]) ?? "shield",
      })));
    } catch (e) {
      console.error("Failed to load vault", e);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    setLoading(true);
    void loadVault();
  }, [loadVault]);

  const logActivity = useCallback(
    async (action: string, detail: string, icon: DbActivity["icon"]) => {
      if (!userId) return;
      const { data } = await supabase
        .from("activities")
        .insert({ user_id: userId, action, detail, icon })
        .select("id, action, detail, icon, created_at")
        .maybeSingle();
      if (data) {
        setActivities((prev) => [
          { id: data.id, action: data.action, detail: data.detail, time: data.created_at, icon: data.icon as DbActivity["icon"] },
          ...prev,
        ]);
      }
    },
    [userId],
  );

  const totalSizeBytes = photos.reduce((sum, p) => sum + (p.sizeBytes || 0), 0);
  const usedGb = Number((totalSizeBytes / (1024 * 1024 * 1024)).toFixed(4));
  const stats: VaultStats = {
    usedGb: usedGb > 0 ? usedGb : 0,
    totalGb: 10,
    photosCount: photos.length,
    videosCount: 0,
    albumsCount: albums.length,
  };

  const toggleFavorite = async (photoId: string) => {
    const photo = photos.find((p) => p.id === photoId);
    if (!photo) return;
    setPhotos((prev) => prev.map((p) => (p.id === photoId ? { ...p, favorite: !p.favorite } : p)));
    const { error } = await supabase.from("photos").update({ favorite: !photo.favorite }).eq("id", photoId);
    if (error) {
      setPhotos((prev) => prev.map((p) => (p.id === photoId ? { ...p, favorite: photo.favorite } : p)));
      toast.error("Couldn't update favorite");
    }
  };

  const removePhoto = async (photoId: string) => {
    const photo = photos.find((p) => p.id === photoId);
    const { error } = await supabase.from("photos").delete().eq("id", photoId);
    if (error) {
      toast.error("Failed to delete photo");
      return;
    }
    setPhotos((prev) => prev.filter((p) => p.id !== photoId));
    setAlbums((prev) => prev.map((a) => (a.id === photo?.albumId ? { ...a, count: Math.max(0, a.count - 1) } : a)));
    await logActivity("Deleted", photo ? `"${photo.title}"` : "photo", "delete");
    toast.success("Photo deleted");
  };

  const movePhotoToAlbum = async (photoId: string, albumId: string | null) => {
    const { error } = await supabase.from("photos").update({ album_id: albumId }).eq("id", photoId);
    if (error) {
      toast.error("Couldn't move photo");
      return;
    }
    await loadVault();
  };

  const addExistingPhotosToAlbum = async (albumId: string, photoIds: string[]) => {
    if (photoIds.length === 0) return;
    const { error } = await supabase.from("photos").update({ album_id: albumId }).in("id", photoIds);
    if (error) {
      toast.error("Couldn't add photos to the album");
      return;
    }
    const album = albums.find((a) => a.id === albumId);
    await logActivity("Added", `${photoIds.length} photo(s) to "${album?.name ?? "album"}"`, "album");
    await loadVault();
    toast.success(`${photoIds.length} photo(s) added`);
  };

  const createAlbum = async (name: string) => {
    if (!userId) return;
    const { error } = await supabase.from("albums").insert({ name, owner_id: userId });
    if (error) {
      toast.error("Failed to create album");
      return;
    }
    await logActivity("Created", `New album: ${name}`, "album");
    await loadVault();
    toast.success(`Album "${name}" created`);
  };

  const renameAlbum = async (albumId: string, newName: string) => {
    const { error } = await supabase.from("albums").update({ name: newName }).eq("id", albumId);
    if (error) {
      toast.error("Failed to rename album");
      return;
    }
    await loadVault();
    toast.success("Album renamed");
  };

  const removeAlbum = async (albumId: string) => {
    const album = albums.find((a) => a.id === albumId);
    const { error } = await supabase.from("albums").delete().eq("id", albumId);
    if (error) {
      toast.error("Failed to delete album");
      return;
    }
    await logActivity("Deleted", album ? `Album "${album.name}"` : "album", "delete");
    await loadVault();
    toast.success("Album deleted");
  };

  const inviteLink = (token: string) =>
    `${typeof window !== "undefined" ? window.location.origin : ""}/invite/${token}`;

  const createInvite = async (albumId: string, role: AlbumRole, email?: string) => {
    if (!userId) return null;
    const { data, error } = await supabase
      .from("album_invitations")
      .insert({ album_id: albumId, role, email: email?.trim() ? email.trim() : null, created_by: userId })
      .select("id, album_id, token, email, role, status, expires_at, accepted_at, created_at")
      .maybeSingle();
    if (error || !data) {
      console.error(error);
      toast.error("Couldn't create the invite link");
      return null;
    }
    await supabase.from("albums").update({ is_shared: true }).eq("id", albumId);
    const album = albums.find((a) => a.id === albumId);
    setInvitations((prev) => [
      {
        id: data.id, albumId: data.album_id, token: data.token, email: data.email,
        role: data.role as AlbumRole, status: data.status as DbAlbumInvitation["status"],
        expiresAt: data.expires_at, acceptedAt: data.accepted_at, createdAt: data.created_at,
      },
      ...prev,
    ]);
    setAlbums((prev) => prev.map((a) => (a.id === albumId ? { ...a, shared: true } : a)));
    await logActivity("Shared", `Invite created for "${album?.name ?? "album"}" (${role})`, "share");
    return inviteLink(data.token);
  };

  const revokeInvite = async (invitationId: string) => {
    const { error } = await supabase.from("album_invitations").update({ status: "revoked" }).eq("id", invitationId);
    if (error) {
      toast.error("Couldn't revoke this invite");
      return;
    }
    setInvitations((prev) => prev.map((i) => (i.id === invitationId ? { ...i, status: "revoked" } : i)));
    toast.success("Invite revoked");
  };

  const removeMember = async (memberId: string) => {
    const member = members.find((m) => m.id === memberId);
    const { error } = await supabase.from("album_members").delete().eq("id", memberId);
    if (error) {
      toast.error("Couldn't remove access");
      return;
    }
    setMembers((prev) => prev.filter((m) => m.id !== memberId));
    if (member) {
      const remaining = members.filter((m) => m.albumId === member.albumId && m.id !== memberId).length;
      const pending = invitations.some((i) => i.albumId === member.albumId && i.status === "pending");
      if (remaining === 0 && !pending) {
        await supabase.from("albums").update({ is_shared: false }).eq("id", member.albumId);
        setAlbums((prev) => prev.map((a) => (a.id === member.albumId ? { ...a, shared: false } : a)));
      }
    }
    toast.success("Access revoked");
  };

  const clearAllData = async () => {
    if (!userId) return;
    const { error: pErr } = await supabase.from("photos").delete().eq("owner_id", userId);
    const { error: aErr } = await supabase.from("albums").delete().eq("owner_id", userId);
    await supabase.from("activities").delete().eq("user_id", userId);
    if (pErr || aErr) {
      toast.error("Failed to clear your vault");
      return;
    }
    setQueue([]);
    await loadVault();
    toast.success("Vault wiped successfully");
  };

  const addPhotosToQueue = (files: FileList, albumId: string | null = null) => {
    const accepted = Array.from(files).filter((f) => {
      if (f.size > MAX_UPLOAD_BYTES) {
        toast.error(`"${f.name}" is larger than 4 MB and was skipped`);
        return false;
      }
      return true;
    });
    if (accepted.length === 0) return;
    const newItems: QueueItem[] = accepted.map((file) => ({
      id: `q-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
      file,
      name: file.name,
      size: formatBytes(file.size),
      sizeBytes: file.size,
      progress: 0,
      status: "queued",
      albumId,
    }));
    setQueue((prev) => [...prev, ...newItems]);
    toast.success(`${newItems.length} file(s) added to upload queue`);
  };

  const finalizePhotoUpload = useCallback(
    (queueItem: QueueItem) => {
      if (!userId) return;
      const reader = new FileReader();
      reader.onload = (e) => {
        const dataUrl = e.target?.result as string;
        const img = new Image();
        img.src = dataUrl;
        const persist = async (resolution: string) => {
          const title = queueItem.name.substring(0, queueItem.name.lastIndexOf(".")) || queueItem.name;
          const { error } = await supabase.from("photos").insert({
            owner_id: userId,
            album_id: queueItem.albumId,
            title,
            data_url: dataUrl,
            size_bytes: queueItem.sizeBytes,
            resolution,
          });
          if (error) {
            console.error(error);
            toast.error(`Failed to save "${title}"`);
            return;
          }
          await logActivity("Uploaded", `"${title}"`, "upload");
          await loadVault();
        };
        img.onload = () => void persist(`${img.naturalWidth}×${img.naturalHeight}`);
        img.onerror = () => void persist("—");
      };
      reader.readAsDataURL(queueItem.file);
    },
    [userId, logActivity, loadVault],
  );

  useEffect(() => {
    if (paused) return;
    const activeItem = queue.find((item) => item.status === "uploading");
    const nextItem = queue.find((item) => item.status === "queued");

    if (!activeItem && nextItem) {
      setQueue((prev) => prev.map((item) => (item.id === nextItem.id ? { ...item, status: "uploading" } : item)));
      return;
    }

    if (activeItem) {
      const interval = setInterval(() => {
        setQueue((prev) =>
          prev.map((item) => {
            if (item.id !== activeItem.id) return item;
            const nextProgress = item.progress + Math.floor(Math.random() * 15) + 10;
            if (nextProgress >= 100) {
              clearInterval(interval);
              finalizePhotoUpload(item);
              return { ...item, progress: 100, status: "completed" };
            }
            return { ...item, progress: nextProgress };
          }),
        );
      }, 120);
      return () => clearInterval(interval);
    }
  }, [queue, paused, finalizePhotoUpload]);

  return (
    <VaultContext.Provider
      value={{
        photos,
        albums,
        activities,
        members,
        invitations,
        stats,
        queue,
        paused,
        loading,
        setPaused,
        loadVault,
        addPhotosToQueue,
        toggleFavorite,
        removePhoto,
        movePhotoToAlbum,
        addExistingPhotosToAlbum,
        createAlbum,
        renameAlbum,
        removeAlbum,
        createInvite,
        revokeInvite,
        removeMember,
        inviteLink,
        clearAllData,
      }}
    >
      {children}
    </VaultContext.Provider>
  );
}
