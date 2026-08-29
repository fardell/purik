import type { Itinerary } from '../types';

const DB_NAME = 'PurikTravelOfflineDB';
const DB_VERSION = 1;
const ITINERARIES_STORE = 'itineraries';
const PMTILES_CACHE_STORE = 'pmtiles_cache';

/**
 * Initializes IndexedDB for storing offline itineraries and PMTiles data.
 */
function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;

      if (!db.objectStoreNames.contains(ITINERARIES_STORE)) {
        db.createObjectStore(ITINERARIES_STORE, { keyPath: 'id' });
      }

      if (!db.objectStoreNames.contains(PMTILES_CACHE_STORE)) {
        db.createObjectStore(PMTILES_CACHE_STORE, { keyPath: 'url' });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

/**
 * Saves or updates an itinerary in local IndexedDB storage.
 */
export async function saveItineraryOffline(itinerary: Itinerary): Promise<void> {
  try {
    const db = await openDB();
    const tx = db.transaction(ITINERARIES_STORE, 'readwrite');
    const store = tx.objectStore(ITINERARIES_STORE);
    await new Promise((resolve, reject) => {
      const req = store.put({ ...itinerary, isOfflineCached: true, updatedAt: new Date().toISOString() });
      req.onsuccess = () => resolve(true);
      req.onerror = () => reject(req.error);
    });
  } catch (err) {
    console.error('Error saving itinerary offline:', err);
    // Fallback to localStorage
    localStorage.setItem(`itinerary_${itinerary.id}`, JSON.stringify(itinerary));
  }
}

/**
 * Retrieves all offline itineraries stored in IndexedDB.
 */
export async function getOfflineItineraries(): Promise<Itinerary[]> {
  try {
    const db = await openDB();
    const tx = db.transaction(ITINERARIES_STORE, 'readonly');
    const store = tx.objectStore(ITINERARIES_STORE);
    return new Promise((resolve, reject) => {
      const req = store.getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject(req.error);
    });
  } catch (err) {
    console.error('Error reading offline itineraries:', err);
    // Fallback to localStorage
    const items: Itinerary[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key?.startsWith('itinerary_')) {
        const val = localStorage.getItem(key);
        if (val) items.push(JSON.parse(val));
      }
    }
    return items;
  }
}

/**
 * Cache PMTiles range requests or header data offline.
 */
export async function cachePMTilesHeader(url: string, data: ArrayBuffer): Promise<void> {
  try {
    const db = await openDB();
    const tx = db.transaction(PMTILES_CACHE_STORE, 'readwrite');
    const store = tx.objectStore(PMTILES_CACHE_STORE);
    store.put({ url, data, cachedAt: Date.now() });
  } catch (err) {
    console.warn('Could not cache PMTiles offline header:', err);
  }
}

/**
 * Retrieves cached PMTiles header if available offline.
 */
export async function getCachedPMTilesHeader(url: string): Promise<ArrayBuffer | null> {
  try {
    const db = await openDB();
    const tx = db.transaction(PMTILES_CACHE_STORE, 'readonly');
    const store = tx.objectStore(PMTILES_CACHE_STORE);
    return new Promise((resolve) => {
      const req = store.get(url);
      req.onsuccess = () => resolve(req.result ? req.result.data : null);
      req.onerror = () => resolve(null);
    });
  } catch (err) {
    return null;
  }
}
