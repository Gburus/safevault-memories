// Mock data for SafeVault Photos

export type Photo = {
  id: string;
  url: string;
  thumb: string;
  title: string;
  album: string;
  favorite: boolean;
  uploadedAt: string;
  size: string;
  resolution: string;
};

export type Album = {
  id: string;
  name: string;
  cover: string;
  count: number;
  shared: boolean;
  updatedAt: string;
};

export type Notification = {
  id: string;
  type: "success" | "warning" | "info" | "danger";
  title: string;
  message: string;
  time: string;
  read: boolean;
};

export type Activity = {
  id: string;
  action: string;
  detail: string;
  time: string;
  icon: "upload" | "share" | "delete" | "shield" | "album";
};

const unsplash = (id: string, w = 800, h = 800) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&h=${h}&q=80`;

const photoIds = [
  "1506905925346-21bda4d32df4", // mountain
  "1470770841072-f978cf4d019e", // lake
  "1500534314209-a25ddb2bd429", // forest
  "1519681393784-d120267933ba", // aurora
  "1441974231531-c6227db76b6e", // trees
  "1418065460487-3e41a6c84dc5", // sunset field
  "1454372182658-c712e4c5a1db", // beach
  "1447752875215-b2761acb3c5d", // forest 2
  "1501785888041-af3ef285b470", // waterfall
  "1502082553048-f009c37129b9", // lake mtn
  "1470071459604-3b5ec3a7fe05", // mist
  "1439066615861-d1af74d74000", // dunes
  "1444723121867-7a241cacace9", // dock
  "1493246507139-91e8fad9978e", // ocean
  "1508739773434-c26b3d09e071", // beach couple
  "1476514525535-07fb3b4ae5f1", // ski
  "1520962880247-cfaf541c8724", // arch
  "1465146344425-f00d5f5c8f07", // desert
];

export const mockPhotos: Photo[] = photoIds.map((id, i) => ({
  id: `p-${i + 1}`,
  url: unsplash(id, 1600, 1200),
  thumb: unsplash(id, 600, 600),
  title: [
    "Alpine Reflections", "Mirror Lake", "Whispering Pines", "Aurora Nights",
    "Golden Hour", "Wheatfield Sunset", "Coastal Breeze", "Emerald Canopy",
    "Cascade Falls", "Silent Waters", "Morning Mist", "Endless Dunes",
    "Harbor Rest", "Blue Horizon", "Two Souls", "First Descent",
    "Sandstone Arch", "Red Desert",
  ][i],
  album: ["Travel", "Nature", "Family", "Landscapes", "Adventures"][i % 5],
  favorite: i % 4 === 0,
  uploadedAt: new Date(Date.now() - i * 86400000 * 2).toISOString(),
  size: `${(2 + (i % 6) * 0.7).toFixed(1)} MB`,
  resolution: ["4032×3024", "6000×4000", "5472×3648", "3840×2160"][i % 4],
}));

export const mockAlbums: Album[] = [
  { id: "a1", name: "Travel", cover: unsplash("1506905925346-21bda4d32df4"), count: 128, shared: true, updatedAt: "2 days ago" },
  { id: "a2", name: "Family", cover: unsplash("1508739773434-c26b3d09e071"), count: 342, shared: false, updatedAt: "5 hours ago" },
  { id: "a3", name: "Nature", cover: unsplash("1470770841072-f978cf4d019e"), count: 89, shared: false, updatedAt: "1 week ago" },
  { id: "a4", name: "Adventures", cover: unsplash("1476514525535-07fb3b4ae5f1"), count: 64, shared: true, updatedAt: "3 days ago" },
  { id: "a5", name: "Landscapes", cover: unsplash("1501785888041-af3ef285b470"), count: 210, shared: false, updatedAt: "Yesterday" },
  { id: "a6", name: "City Life", cover: unsplash("1444723121867-7a241cacace9"), count: 47, shared: false, updatedAt: "2 weeks ago" },
];

export const mockNotifications: Notification[] = [
  { id: "n1", type: "success", title: "Backup completed", message: "342 photos backed up successfully.", time: "2m ago", read: false },
  { id: "n2", type: "warning", title: "Storage almost full", message: "You've used 87% of your 200 GB plan.", time: "1h ago", read: false },
  { id: "n3", type: "info", title: "New login detected", message: "iPhone 15 Pro in San Francisco, CA.", time: "3h ago", read: false },
  { id: "n4", type: "info", title: "Album invitation", message: "Sarah shared 'Summer 2025' with you.", time: "Yesterday", read: true },
  { id: "n5", type: "danger", title: "Upload failed", message: "3 files couldn't be uploaded. Retry?", time: "2 days ago", read: true },
];

export const mockActivity: Activity[] = [
  { id: "act1", action: "Uploaded", detail: "24 photos to Travel", time: "12 min ago", icon: "upload" },
  { id: "act2", action: "Shared", detail: "Summer 2025 album with Sarah", time: "1 hour ago", icon: "share" },
  { id: "act3", action: "Secured", detail: "Two-factor authentication enabled", time: "Today", icon: "shield" },
  { id: "act4", action: "Created", detail: "New album: Adventures", time: "Yesterday", icon: "album" },
  { id: "act5", action: "Deleted", detail: "6 duplicate photos", time: "2 days ago", icon: "delete" },
];

export const mockUser = {
  name: "Alex Morgan",
  email: "alex.morgan@safevault.io",
  avatar: unsplash("1494790108377-be9c29b29330", 200, 200),
  memberSince: "March 2023",
  plan: "Vault Pro — 200 GB",
  used: 174.2,
  total: 200,
};

export const storage = {
  used: 174.2,
  total: 200,
  photos: 12483,
  videos: 342,
  albums: mockAlbums.length,
};
