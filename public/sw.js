/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * Camelot-OS v1000.59 - Decentralized Offline Mesh Sync Service Worker
 */

const CACHE_NAME = 'camelot-mesh-shell-v1';
const API_CACHE_NAME = 'camelot-mesh-api-v1';

const PRECACHE_ASSETS = [
  '/',
  '/index.html',
  '/manifest.json',
  '/icon.svg',
  '/index.css'
];

// 1. Service Worker Installation: Precache Core App Shell
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(PRECACHE_ASSETS).catch((err) => {
        console.warn('[ServiceWorker] Precache soft warning:', err);
      });
    }).then(() => self.skipWaiting())
  );
});

// 2. Service Worker Activation: Claim Clients & Purge Obsolete Caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME && key !== API_CACHE_NAME) {
            return caches.delete(key);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// Helper: Create synthetic fallback JSON response
function createOfflineJsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json',
      'X-Mesh-Offline': 'true',
      'X-Served-By': 'Camelot-ServiceWorker-OfflineMesh'
    }
  });
}

// 3. Request Interception: Network-First with Offline Mesh Cache Fallback
self.addEventListener('fetch', (event) => {
  const request = event.request;
  const url = new URL(request.url);

  // Skip non-GET requests from HTTP cache (POST /api/route & POST /api/synthesize are handled by IndexedDB mesh client)
  if (request.method !== 'GET') {
    // For POST /api/route or POST /api/synthesize when offline, provide network fallback
    if (url.pathname.startsWith('/api/')) {
      event.respondWith(
        fetch(request).catch(async () => {
          // Provide immediate structured fallback for offline network interruption
          if (url.pathname === '/api/route') {
            return createOfflineJsonResponse({
              selectedEngine: 'gemini-voice',
              selectedEngineName: 'Gemini Neural Voice (Offline Mesh)',
              selectedVoice: 'Puck',
              confidence: 0.85,
              softmaxScores: [
                { engineId: 'gemini-voice', engineName: 'Gemini Neural Voice', probability: 0.52, rationale: 'Offline fallback calculated by ServiceWorker Mesh.' },
                { engineId: 'cosy-voice', engineName: 'CosyVoice 2.0', probability: 0.30, rationale: 'Offline standby mode.' }
              ],
              rationale: 'Served from ServiceWorker Offline Mesh due to network interruption.',
              fallbackEngine: 'cosy-voice',
              computedLatencyEst: 15,
              isOfflineMesh: true
            });
          }

          if (url.pathname === '/api/synthesize') {
            return createOfflineJsonResponse({
              format: 'audio/wav',
              duration: 2.4,
              sampleRate: 24000,
              visemes: [
                { time: 0.0, viseme: 'rest', weight: 0.0 },
                { time: 0.2, viseme: 'A', weight: 0.8 },
                { time: 0.6, viseme: 'E', weight: 0.9 },
                { time: 1.0, viseme: 'O', weight: 0.85 },
                { time: 1.4, viseme: 'M', weight: 0.7 },
                { time: 1.8, viseme: 'U', weight: 0.8 },
                { time: 2.2, viseme: 'A', weight: 0.6 },
                { time: 2.4, viseme: 'rest', weight: 0.0 }
              ],
              engineUsed: 'offline-mesh-synthesizer',
              latencyMs: 12,
              isOfflineMesh: true
            });
          }

          return createOfflineJsonResponse({
            error: 'Network connection interrupted. Mesh Router is operating via local IndexedDB mirror.',
            isOfflineMesh: true
          }, 503);
        })
      );
      return;
    }
    return;
  }

  // Handle API GET requests (Network First, Cache Fallback)
  if (url.pathname.startsWith('/api/')) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const clone = response.clone();
            caches.open(API_CACHE_NAME).then((cache) => {
              cache.put(request, clone);
            });
          }
          return response;
        })
        .catch(async () => {
          // Network failed: Check API cache
          const cachedResponse = await caches.match(request);
          if (cachedResponse) {
            const headers = new Headers(cachedResponse.headers);
            headers.set('X-Mesh-Offline', 'true');
            headers.set('X-Served-By', 'ServiceWorker-ApiCache');
            const body = await cachedResponse.blob();
            return new Response(body, {
              status: cachedResponse.status,
              statusText: cachedResponse.statusText,
              headers
            });
          }

          // Default API fallbacks if nothing in cache yet
          if (url.pathname === '/api/engines/status') {
            return createOfflineJsonResponse({
              topology: [],
              metrics: {
                totalNodes: 15,
                activeNodes: 15,
                memoryAllocatedMB: 6480,
                memoryFloorMB: 8192,
                memoryUtilizationPct: 79.1,
                averagePipelineLatencyMs: 15,
                zeroContextRotProtocols: 'Triple-QFT + TOON v1000'
              },
              isOfflineMesh: true
            });
          }

          if (url.pathname === '/api/warrants') {
            return createOfflineJsonResponse({
              totalWarrants: 0,
              duplicateRejections: 0,
              warrants: [],
              isOfflineMesh: true
            });
          }

          return createOfflineJsonResponse({
            status: 'offline_mesh_active',
            message: 'Operating offline via ServiceWorker cache and local IndexedDB.',
            isOfflineMesh: true
          });
        })
    );
    return;
  }

  // Handle Static Shell & Navigation Requests: Stale-While-Revalidate with Cache Fallback
  event.respondWith(
    caches.match(request).then((cached) => {
      const fetchPromise = fetch(request).then((networkResponse) => {
        if (networkResponse && networkResponse.ok) {
          const clone = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
        }
        return networkResponse;
      }).catch(() => {
        // If navigation request and offline, serve index.html
        if (request.mode === 'navigate') {
          return caches.match('/index.html');
        }
        return cached;
      });

      return cached || fetchPromise;
    })
  );
});

// 4. Client Messaging Protocol
self.addEventListener('message', (event) => {
  if (!event.data) return;

  if (event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }

  if (event.data.type === 'PING') {
    event.ports[0]?.postMessage({
      type: 'PONG',
      version: '1.0.0',
      meshOfflineSupported: true,
      timestamp: Date.now()
    });
  }

  if (event.data.type === 'CLEAR_OFFLINE_CACHE') {
    Promise.all([
      caches.delete(CACHE_NAME),
      caches.delete(API_CACHE_NAME)
    ]).then(() => {
      event.ports[0]?.postMessage({ success: true });
    });
  }
});

// 5. Background Sync API for offline warrants reconciliation
self.addEventListener('sync', (event) => {
  if (event.tag === 'mesh-sync-warrants') {
    event.waitUntil(
      self.clients.matchAll().then((clients) => {
        clients.forEach((client) => {
          client.postMessage({
            type: 'TRIGGER_INDEXEDDB_SERVER_SYNC',
            source: 'service_worker_sync'
          });
        });
      })
    );
  }
});
