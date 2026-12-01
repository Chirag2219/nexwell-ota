/* ==========================================================================
   NexWell — Storage, IndexedDB Photo Vault & Auto Cloud Sync Engine
   ========================================================================== */

(function (global) {
  const DB_NAME = "NexWellHealthDB";
  const DB_VERSION = 1;
  const PHOTO_STORE = "dailyPhotos";
  const CLOUD_VAULT_STORE = "cloudVault";
  const STATE_KEY = "nexwell_app_state_v1";

  let dbInstance = null;

  function openDB() {
    if (dbInstance) return Promise.resolve(dbInstance);
    return new Promise((resolve, reject) => {
      if (!("indexedDB" in window)) {
        reject(new Error("IndexedDB not supported"));
        return;
      }
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains(PHOTO_STORE)) {
          const ps = db.createObjectStore(PHOTO_STORE, { keyPath: "id" });
          ps.createIndex("date", "date", { unique: false });
        }
        if (!db.objectStoreNames.contains(CLOUD_VAULT_STORE)) {
          db.createObjectStore(CLOUD_VAULT_STORE, { keyPath: "key" });
        }
      };
      req.onsuccess = (e) => {
        dbInstance = e.target.result;
        resolve(dbInstance);
      };
      req.onerror = () => reject(req.error);
    });
  }

  async function savePhoto(photoRecord) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(PHOTO_STORE, "readwrite");
      tx.objectStore(PHOTO_STORE).put(photoRecord);
      tx.oncomplete = () => resolve(photoRecord);
      tx.onerror = () => reject(tx.error);
    });
  }

  async function getAllPhotos() {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(PHOTO_STORE, "readonly");
      const req = tx.objectStore(PHOTO_STORE).getAll();
      req.onsuccess = () => {
        const items = req.result || [];
        items.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        resolve(items);
      };
      req.onerror = () => reject(req.error);
    });
  }

  async function deletePhoto(id) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(PHOTO_STORE, "readwrite");
      tx.objectStore(PHOTO_STORE).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  async function syncToCloud(payload, customEndpoint) {
    const timestamp = new Date().toISOString();
    // 1. Always mirror into IndexedDB Cloud Vault snapshot so offline/local sync never loses data
    try {
      const db = await openDB();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(CLOUD_VAULT_STORE, "readwrite");
        tx.objectStore(CLOUD_VAULT_STORE).put({
          key: "latestSnapshot",
          syncedAt: timestamp,
          payloadSummary: {
            username: payload.profile?.username || "User",
            photoCount: payload.photos?.length || 0,
            gymCount: payload.gyms?.length || 0
          },
          payload
        });
        tx.oncomplete = resolve;
        tx.onerror = () => reject(tx.error);
      });
    } catch (err) {
      console.warn("Cloud Vault snapshot error:", err);
    }

    // 2. If user configured a custom Cloud Webhook / REST Endpoint, POST JSON payload automatically
    if (customEndpoint && customEndpoint.trim().startsWith("http")) {
      try {
        const res = await fetch(customEndpoint.trim(), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            app: "NexWell",
            syncedAt: timestamp,
            data: payload
          })
        });
        if (!res.ok) throw new Error("HTTP " + res.status);
        return { ok: true, mode: "remote+vault", syncedAt: timestamp };
      } catch (err) {
        return { ok: true, mode: "vault-only", syncedAt: timestamp, warning: err.message };
      }
    }

    return { ok: true, mode: "cloud-vault", syncedAt: timestamp };
  }

  function loadState(defaultState) {
    try {
      const raw = localStorage.getItem(STATE_KEY);
      if (!raw) return structuredClone(defaultState);
      const parsed = JSON.parse(raw);
      return deepMerge(structuredClone(defaultState), parsed);
    } catch (e) {
      return structuredClone(defaultState);
    }
  }

  function saveState(state) {
    try {
      localStorage.setItem(STATE_KEY, JSON.stringify(state));
    } catch (e) {
      console.warn("Failed to save state to localStorage:", e);
    }
  }

  function deepMerge(target, source) {
    if (typeof target !== "object" || target === null) return source;
    if (typeof source !== "object" || source === null) return target;
    if (Array.isArray(target)) return Array.isArray(source) ? source : target;
    const out = { ...target };
    for (const key of Object.keys(source)) {
      if (key in target && typeof target[key] === "object" && !Array.isArray(target[key]) && target[key] !== null) {
        out[key] = deepMerge(target[key], source[key]);
      } else {
        out[key] = source[key];
      }
    }
    return out;
  }

  // Compress uploaded photo cleanly before saving & cloud syncing
  function compressImageFile(file, maxWidth = 1080, quality = 0.82) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (ev) => {
        const img = new Image();
        img.onload = () => {
          const scale = Math.min(1, maxWidth / img.width);
          const canvas = document.createElement("canvas");
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL("image/jpeg", quality));
        };
        img.onerror = () => resolve(ev.target.result);
        img.src = ev.target.result;
      };
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(file);
    });
  }

  global.NexWellDB = {
    openDB,
    savePhoto,
    getAllPhotos,
    deletePhoto,
    syncToCloud,
    loadState,
    saveState,
    compressImageFile
  };
})(window);
