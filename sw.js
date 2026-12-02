// Offline shell. Every file of this build is saved on the device the first time the app opens,
// and served from the device after that, so it opens instantly with no signal.
// A new build has a new VERSION: the browser fetches it in the background and the next launch uses it.
// Workout data lives in IndexedDB and never touches this cache or the network.
// The two placeholders below are filled in by the build (see vite.config.ts).
const VERSION = '9c8349ecc87b';
const PREFIX = 'forge-shell-';
const CACHE = PREFIX + VERSION;
const FILES = ['./', "./apple-touch-icon.png", "./assets/index-MW9B7HW7.css", "./assets/index-h4a8Pb7P.js", "./howto/ab_machine-0.jpg", "./howto/ab_machine-1.jpg", "./howto/assisted_pull_up-0.jpg", "./howto/assisted_pull_up-1.jpg", "./howto/band_pull_apart-0.jpg", "./howto/band_pull_apart-1.jpg", "./howto/bodyweight_squat-0.jpg", "./howto/bodyweight_squat-1.jpg", "./howto/bulgarian_split_squat-0.jpg", "./howto/bulgarian_split_squat-1.jpg", "./howto/cable_crunch-0.jpg", "./howto/cable_crunch-1.jpg", "./howto/cable_lateral_raise-0.jpg", "./howto/cable_lateral_raise-1.jpg", "./howto/calf_raise-0.jpg", "./howto/calf_raise-1.jpg", "./howto/chin_up-0.jpg", "./howto/chin_up-1.jpg", "./howto/compound_row_machine-0.jpg", "./howto/compound_row_machine-1.jpg", "./howto/dead_hang-0.jpg", "./howto/deadlift-0.jpg", "./howto/deadlift-1.jpg", "./howto/diamond_push_up-0.jpg", "./howto/diamond_push_up-1.jpg", "./howto/dip-0.jpg", "./howto/dip-1.jpg", "./howto/dumbbell_bench_press-0.jpg", "./howto/dumbbell_bench_press-1.jpg", "./howto/dumbbell_curl-0.jpg", "./howto/dumbbell_curl-1.jpg", "./howto/dumbbell_lateral_raise-0.jpg", "./howto/dumbbell_lateral_raise-1.jpg", "./howto/dumbbell_overhead_triceps_extension-0.jpg", "./howto/dumbbell_overhead_triceps_extension-1.jpg", "./howto/dumbbell_romanian_deadlift-0.jpg", "./howto/dumbbell_romanian_deadlift-1.jpg", "./howto/dumbbell_row-0.jpg", "./howto/dumbbell_row-1.jpg", "./howto/dumbbell_shoulder_press-0.jpg", "./howto/dumbbell_shoulder_press-1.jpg", "./howto/face_pull-0.jpg", "./howto/face_pull-1.jpg", "./howto/farmer_carry-0.jpg", "./howto/farmer_carry-1.jpg", "./howto/glute_bridge-0.jpg", "./howto/glute_bridge-1.jpg", "./howto/goblet_squat-0.jpg", "./howto/goblet_squat-1.jpg", "./howto/hack_squat-0.jpg", "./howto/hack_squat-1.jpg", "./howto/hammer_curl-0.jpg", "./howto/hammer_curl-1.jpg", "./howto/hanging_knee_raise-0.jpg", "./howto/hanging_knee_raise-1.jpg", "./howto/hanging_leg_raise-0.jpg", "./howto/hanging_leg_raise-1.jpg", "./howto/incline_dumbbell_press-0.jpg", "./howto/incline_dumbbell_press-1.jpg", "./howto/incline_push_up-0.jpg", "./howto/incline_push_up-1.jpg", "./howto/inverted_row-0.jpg", "./howto/inverted_row-1.jpg", "./howto/lat_pulldown-0.jpg", "./howto/lat_pulldown-1.jpg", "./howto/leg_press-0.jpg", "./howto/leg_press-1.jpg", "./howto/machine_chest_press-0.jpg", "./howto/machine_chest_press-1.jpg", "./howto/machine_shoulder_press-0.jpg", "./howto/machine_shoulder_press-1.jpg", "./howto/negative_pull_up-0.jpg", "./howto/negative_pull_up-1.jpg", "./howto/overhead_cable_triceps_extension-0.jpg", "./howto/overhead_cable_triceps_extension-1.jpg", "./howto/pallof_press-0.jpg", "./howto/pallof_press-1.jpg", "./howto/plank-0.jpg", "./howto/plank-1.jpg", "./howto/pull_up-0.jpg", "./howto/pull_up-1.jpg", "./howto/push_up-0.jpg", "./howto/push_up-1.jpg", "./howto/rear_delt_fly-0.jpg", "./howto/rear_delt_fly-1.jpg", "./howto/romanian_deadlift-0.jpg", "./howto/romanian_deadlift-1.jpg", "./howto/rope_pushdown-0.jpg", "./howto/rope_pushdown-1.jpg", "./howto/scapular_pull_up-0.jpg", "./howto/scapular_pull_up-1.jpg", "./howto/seated_cable_row-0.jpg", "./howto/seated_cable_row-1.jpg", "./howto/seated_leg_curl-0.jpg", "./howto/seated_leg_curl-1.jpg", "./howto/side_plank-0.jpg", "./howto/side_plank-1.jpg", "./howto/straight_arm_pulldown-0.jpg", "./howto/straight_arm_pulldown-1.jpg", "./icon-192.png", "./icon-512.png", "./icon-maskable-512.png", "./icon.svg", "./manifest.webmanifest"];

// The app itself must all arrive or the install is retried. Exercise photos are many and optional:
// each one is saved if it can be, and any that are missed are saved the first time they are viewed.
const isPhoto = (f) => f.startsWith('./howto/');
const CORE = FILES.filter((f) => !isPhoto(f));
const PHOTOS = FILES.filter(isPhoto);

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then(async (c) => {
      await c.addAll(CORE.map((f) => new Request(f, { cache: 'reload' })));
      // Reuse photos already saved by the previous version instead of downloading them again.
      const old = (await caches.keys()).filter((k) => k.startsWith(PREFIX) && k !== CACHE);
      await Promise.all(
        PHOTOS.map(async (f) => {
          try {
            for (const k of old) {
              const hit = await (await caches.open(k)).match(f);
              if (hit) return await c.put(f, hit);
            }
            await c.add(f);
          } catch {
            /* picked up later, on first view */
          }
        }),
      );
      // Library photos the user has already looked at were saved on first view: carry those over too.
      for (const k of old) {
        const from = await caches.open(k);
        for (const req of await from.keys()) {
          if (!req.url.includes('/howto-x/')) continue;
          const hit = await from.match(req);
          if (hit) await c.put(req, hit).catch(() => {});
        }
      }
      await self.skipWaiting();
    }),
  );
});

self.addEventListener('activate', (event) => {
  // Only ever remove FORGE's own older caches: other apps can share this address.
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith(PREFIX) && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;
  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE);
      const hit = await cache.match(req);
      if (hit) return hit;
      if (req.mode === 'navigate') {
        const shell = await cache.match('./');
        if (shell) return shell;
      }
      const res = await fetch(req);
      // Photos that were not pre-saved (the wider library, or any that failed at install): keep them once seen.
      if (res.ok && (url.pathname.includes('/howto/') || url.pathname.includes('/howto-x/'))) cache.put(req, res.clone());
      return res;
    })(),
  );
});
