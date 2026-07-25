// IndexedDB store implementation for SafeVault Photos

export type DbPhoto = {
  id: string;
  url: string; // Base64 data URL or Object URL (Base64 is preferred for IndexedDB persistence)
  thumb: string;
  title: string;
  album: string;
  favorite: boolean;
  uploadedAt: string;
  size: string; // e.g. "2.4 MB"
  sizeBytes: number;
  resolution: string; // e.g. "4000x3000"
};

export type DbAlbum = {
  id: string;
  name: string;
  cover: string; // Image URL or Base64 of cover
  count: number;
  shared: boolean;
  updatedAt: string;
};

export type DbActivity = {
  id: string;
  action: string;
  detail: string;
  time: string;
  icon: "upload" | "share" | "delete" | "shield" | "album";
};

const DB_NAME = "SafeVaultPhotosDB";
const DB_VERSION = 1;

export function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => {
      console.error("IndexedDB open request error:", request.error);
      reject(request.error);
    };

    request.onsuccess = () => {
      resolve(request.result);
    };

    request.onupgradeneeded = (event) => {
      const db = request.result;

      // Store for photos
      if (!db.objectStoreNames.contains("photos")) {
        db.createObjectStore("photos", { keyPath: "id" });
      }

      // Store for albums
      if (!db.objectStoreNames.contains("albums")) {
        db.createObjectStore("albums", { keyPath: "id" });
      }

      // Store for activities
      if (!db.objectStoreNames.contains("activities")) {
        db.createObjectStore("activities", { keyPath: "id" });
      }
    };
  });
}

export async function getAllPhotos(): Promise<DbPhoto[]> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction("photos", "readonly");
    const store = transaction.objectStore("photos");
    const request = store.getAll();

    request.onsuccess = () => {
      // Sort newest first by default
      const photos = request.result as DbPhoto[];
      photos.sort((a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime());
      resolve(photos);
    };

    request.onerror = () => reject(request.error);
  });
}

export async function savePhoto(photo: DbPhoto): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction("photos", "readwrite");
    const store = transaction.objectStore("photos");
    const request = store.put(photo);

    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}

export async function deletePhoto(id: string): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction("photos", "readwrite");
    const store = transaction.objectStore("photos");
    const request = store.delete(id);

    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}

export async function getAllAlbums(): Promise<DbAlbum[]> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction("albums", "readonly");
    const store = transaction.objectStore("albums");
    const request = store.getAll();

    request.onsuccess = () => resolve(request.result as DbAlbum[]);
    request.onerror = () => reject(request.error);
  });
}

export async function saveAlbum(album: DbAlbum): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(["albums"], "readwrite");
    const store = transaction.objectStore("albums");
    const request = store.put(album);

    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}

export async function deleteAlbum(id: string): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction("albums", "readwrite");
    const store = transaction.objectStore("albums");
    const request = store.delete(id);

    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}

export async function getAllActivities(): Promise<DbActivity[]> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction("activities", "readonly");
    const store = transaction.objectStore("activities");
    const request = store.getAll();

    request.onsuccess = () => {
      const activities = request.result as DbActivity[];
      // Sort newest first by default
      activities.sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime());
      resolve(activities);
    };
    request.onerror = () => reject(request.error);
  });
}

export async function saveActivity(activity: DbActivity): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction("activities", "readwrite");
    const store = transaction.objectStore("activities");
    const request = store.put(activity);

    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}

export async function deleteActivity(id: string): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction("activities", "readwrite");
    const store = transaction.objectStore("activities");
    const request = store.delete(id);

    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}
