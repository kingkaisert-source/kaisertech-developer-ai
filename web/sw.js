"use strict";

const CACHE_VERSION = "kts-offline-shell-v6";
const APP_ASSETS = [
  "./",
  "./index.html",
  "./styles.css?v=responsive-theme-1",
  "./app.js?v=responsive-theme-2",
  "./language.js?v=1",
  "./auth.js?v=1",
  "./local-ai.js?v=2",
  "./project-intelligence.js?v=189e398",
  "./repository-intelligence.js?v=189e398",
  "./supabase-config.js?v=1",
  "./manifest.webmanifest",
  "./pwa.css?v=1",
  "./pwa.js?v=2",
  "./branding.js?v=1",
  "./icons/kts-logo.svg",
  "./icons/kts-icon.svg"
];
const RUNTIME_HOSTS = new Set(["esm.sh", "cdn.jsdelivr.net"]);
const BLOCKED_HOSTS = new Set(["generativelanguage.googleapis.com"]);

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE_VERSION).then((cache) => cache.addAll(APP_ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key.startsWith("kts-offline-shell-") && key !== CACHE_VERSION).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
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

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request).then((response) => {
        if (response && response.ok) {
          const copy = response.clone();
          caches.open(CACHE_VERSION).then((cache) => cache.put("./index.html", copy)).catch(() => {});
        }
        return response;
      }).catch(async () => (await caches.match("./index.html")) || Response.error())
    );
    return;
  }

  event.respondWith(
    caches.match(request).then(async (cached) => {
      if (cached) return cached;
      const response = await fetch(request);
      if (response && (response.ok || response.type === "opaque")) {
        const copy = response.clone();
        caches.open(CACHE_VERSION).then((cache) => cache.put(request, copy)).catch(() => {});
      }
      return response;
    })
  );
});
