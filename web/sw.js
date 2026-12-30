"use strict";

const CACHE_VERSION = "kts-offline-shell-v9";
const APP_ASSETS = [
  "./",
  "./index.html",
  "./settings.html",
  "./styles.css?v=settings-ui-1",
  "./app.js?v=kts-cloud-ai-3",
  "./language.js?v=2",
  "./auth.js?v=1",
  "./local-ai.js?v=2",
  "./project-intelligence.js?v=189e398",
  "./repository-intelligence.js?v=189e398",
  "./supabase-config.js?v=1",
  "./manifest.webmanifest",
  "./pwa.css?v=2",
  "./pwa.js?v=4",
  "./branding.js?v=1",
  "./icons/kts-logo.svg",
  "./icons/kts-icon.svg"
];
const RUNTIME_HOSTS = new Set(["esm.sh", "cdn.jsdelivr.net"]);
const BLOCKED_HOSTS = new Set(["generativelanguage.googleapis.com"]);

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION)
      .then((cache) => cache.addAll(APP_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys
      .filter((key) => key.startsWith("kts-offline-shell-") && key !== CACHE_VERSION)
      .map((key) => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (BLOCKED_HOSTS.has(url.hostname) || url.pathname.includes("/api/")) return;

  const sameOrigin = url.origin === self.location.origin;
  const approvedRuntime = RUNTIME_HOSTS.has(url.hostname) &&
    (url.hostname !== "esm.sh" || url.pathname.startsWith("/@mlc-ai/web-llm"));
  if (!sameOrigin && !approvedRuntime) return;

  // Network-first for same-origin app files so installed clients can receive updates.
  // Runtime dependencies remain cache-first to avoid unnecessary downloads.
  if (sameOrigin) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_VERSION);
      try {
        const response = await fetch(request);
        if (response && (response.ok || response.type === "opaque")) {
          await cache.put(request, response.clone()).catch(() => {});
        }
        return response;
      } catch (error) {
        const cached = await caches.match(request);
        if (cached) return cached;
        if (request.mode === "navigate") {
          const shell = await caches.match("./index.html");
          if (shell) return shell;
        }
        throw error;
      }
    })());
    return;
  }

  event.respondWith((async () => {
    const cached = await caches.match(request);
    if (cached) return cached;
    const response = await fetch(request);
    if (response && (response.ok || response.type === "opaque")) {
      const cache = await caches.open(CACHE_VERSION);
      await cache.put(request, response.clone()).catch(() => {});
    }
    return response;
  })());
});
