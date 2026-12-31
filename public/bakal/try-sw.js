// Keeps the whole app on the phone, so it opens without a signal. The build fills in the first three lines.
const VERSION = 'b3f9456bdc73';
const BASE = '/bakal/try';
const FILES = ["_expo/static/js/web/__common-09eb77b5adba97329a873f74843131fd.js","_expo/static/js/web/__expo-metro-runtime-6e3724ee93cf01d4fc4eda69f1d718fc.js","_expo/static/js/web/_layout-1b3599bdfc1156cb3a0c467e9d3b2b00.js","_expo/static/js/web/_layout-2e60f0f88015d7873542353f46776f3f.js","_expo/static/js/web/account-14d5cad820dc09dcb7e8cfe06e48f90c.js","_expo/static/js/web/backup-file-0bcf2ac7ed08b12eded3e0016d99157c.js","_expo/static/js/web/body-weight-934af77538a2504a86b0a8a898fcb4a0.js","_expo/static/js/web/change-password-81b7bf9f3423921f4f2f51bb3ae45bd6.js","_expo/static/js/web/edit-workout-bdc0e35dc3b00e7998b6d861654c3a6d.js","_expo/static/js/web/entry-aa51c865d611463af811806f5d11acbf.js","_expo/static/js/web/exercises-e5a8ed6977946bf41a6aacc188147e64.js","_expo/static/js/web/id-14390bd6d2f88975eda900422595a9b0.js","_expo/static/js/web/id-8b794cef5e50b0ab80dc7dbb74c069b6.js","_expo/static/js/web/id-aad0eea76736942d4e7213e566d5dbd0.js","_expo/static/js/web/id-ae0a5dd11cf0f91a686d27b1e7257c0d.js","_expo/static/js/web/id-d9b15c0712cc47decd0a6235a4985dbc.js","_expo/static/js/web/index-8e785a1903c4a8d0a0b1f9375d1c5129.js","_expo/static/js/web/live-3726acf44dae099ced49c44d8dd14e9e.js","_expo/static/js/web/name-d618f2eb6d243b05bc29501850456dda.js","_expo/static/js/web/own-exercise-5626bfd2faa8c8ab587f9ed4cf7471b9.js","_expo/static/js/web/pick-exercise-723f30c00a731d5b579600444b586ce1.js","_expo/static/js/web/pick-workout-0c9a3e727b447ffff78b2718c5deb210.js","_expo/static/js/web/profile-9912c713658975340d85f68d673d4b51.js","_expo/static/js/web/progress-b38b8021b54d99f381f39f7bf22befe7.js","_expo/static/js/web/settings-8de987f69e697ee5dea03f1a63e47d74.js","_expo/static/js/web/weekly-sets-f77bfccc1400d56638549cabe4ca816a.js","_expo/static/js/web/welcome-43cec90d30ed7958c398809078a5c5dc.js","_expo/static/js/web/worker-10f1d47a6d34fe6b6258c30471e247b1.js","_expo/static/js/web/workout-03da9a2f9248d10c27ac2f1828b72b84.js","assets/lib/@expo-google-fonts/gabarito/500Medium/Gabarito_500Medium.ae5eb42bccfa1c5cdfbb9ea00a04612f.ttf","assets/lib/@expo-google-fonts/gabarito/600SemiBold/Gabarito_600SemiBold.2639ab3f50a41bdacb59190a71be1cc1.ttf","assets/lib/@expo-google-fonts/gabarito/800ExtraBold/Gabarito_800ExtraBold.a29614bc3d1889fcbaba865ae83edf1e.ttf","assets/lib/expo-router/assets/arrow_down.017bc6ba3fc25503e5eb5e53826d48a8.png","assets/lib/expo-router/assets/error.d1ea1496f9057eb392d5bbf3732a61b7.png","assets/lib/expo-router/assets/file.19eeb73b9593a38f8e9f418337fc7d10.png","assets/lib/expo-router/assets/forward.d8b800c443b8972542883e0b9de2bdc6.png","assets/lib/expo-router/assets/pkg.ab19f4cbc543357183a20571f68380a3.png","assets/lib/expo-router/assets/react-navigation/elements/back-icon-mask.0a328cd9c1afd0afe8e3b1ec5165b1b4.png","assets/lib/expo-router/assets/react-navigation/elements/back-icon.35ba0eaec5a4f5ed12ca16fabeae451d.png","assets/lib/expo-router/assets/react-navigation/elements/clear-icon.c94f6478e7ae0cdd9f15de1fcb9e5e55.png","assets/lib/expo-router/assets/react-navigation/elements/clear-icon.c94f6478e7ae0cdd9f15de1fcb9e5e55@2x.png","assets/lib/expo-router/assets/react-navigation/elements/clear-icon.c94f6478e7ae0cdd9f15de1fcb9e5e55@3x.png","assets/lib/expo-router/assets/react-navigation/elements/clear-icon.c94f6478e7ae0cdd9f15de1fcb9e5e55@4x.png","assets/lib/expo-router/assets/react-navigation/elements/close-icon.808e1b1b9b53114ec2838071a7e6daa7.png","assets/lib/expo-router/assets/react-navigation/elements/close-icon.808e1b1b9b53114ec2838071a7e6daa7@2x.png","assets/lib/expo-router/assets/react-navigation/elements/close-icon.808e1b1b9b53114ec2838071a7e6daa7@3x.png","assets/lib/expo-router/assets/react-navigation/elements/close-icon.808e1b1b9b53114ec2838071a7e6daa7@4x.png","assets/lib/expo-router/assets/react-navigation/elements/search-icon.286d67d3f74808a60a78d3ebf1a5fb57.png","assets/lib/expo-router/assets/sitemap.412dd9275b6b48ad28f5e3d81bb1f626.png","assets/lib/expo-router/assets/unmatched.20e71bdf79e3a97bf55fd9e164041578.png","assets/lib/expo-sqlite/web/wa-sqlite/wa-sqlite.5e61fe84c4a4f49e0b1a33661b45c791.wasm","icon.png","index.html","manifest.webmanifest"];
const PREFIX = 'bakal-try-';
const CACHE = PREFIX + VERSION;
const url = (file) => new URL(`${BASE}/${file}`, self.location.origin).href;

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(FILES.map((file) => new Request(url(file), { cache: 'reload' })))),
  );
});

// A new version waits until Bakal is closed, so an open workout never mixes two versions.
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((names) =>
        Promise.all(
          names.filter((name) => name.startsWith(PREFIX) && name !== CACHE).map((name) => caches.delete(name)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || !request.url.startsWith(self.location.origin + BASE)) return;
  // Every screen is the same page.
  const wanted = request.mode === 'navigate' ? url('index.html') : request.url;
  event.respondWith(
    caches
      .open(CACHE)
      .then((cache) => cache.match(wanted, { ignoreVary: true }))
      .then((saved) => saved ?? fetch(request)),
  );
});
