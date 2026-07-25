// Shared client-side types for SafeVault Photos (backed by Lovable Cloud)

export type AlbumRole = "viewer" | "contributor";
export type InvitationStatus = "pending" | "accepted" | "revoked" | "expired";

export type DbPhoto = {
  id: string;
  url: string;
  thumb: string;
  title: string;
  album: string;
  albumId: string | null;
  ownerId: string;
  favorite: boolean;
  uploadedAt: string;
  size: string;
  sizeBytes: number;
  resolution: string;
};

export type DbAlbum = {
  id: string;
  name: string;
  cover: string;
  count: number;
  shared: boolean;
  updatedAt: string;
  ownerId: string;
  isOwner: boolean;
  myRole: "owner" | AlbumRole;
};

export type DbActivity = {
  id: string;
  action: string;
  detail: string;
  time: string;
  icon: "upload" | "share" | "delete" | "shield" | "album";
};

export type DbAlbumMember = {
  id: string;
  albumId: string;
  userId: string;
  role: AlbumRole;
  invitedEmail: string | null;
  createdAt: string;
};

export type DbAlbumInvitation = {
  id: string;
  albumId: string;
  token: string;
  email: string | null;
  role: AlbumRole;
  status: InvitationStatus;
  expiresAt: string;
  acceptedAt: string | null;
  createdAt: string;
};

export function formatBytes(bytes: number): string {
  if (!bytes) return "0 KB";
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function relativeTime(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days} d ago`;
  return new Date(iso).toLocaleDateString();
}
