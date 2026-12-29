// Keeps the site usable offline.
import { version } from '$app/env';
import { assets, immutable, prerendered } from '$app/manifest';
import { self } from '$app/service-worker';

const CACHE = `city-gc-${version}`;
// How long to wait for the network before showing the saved copy.
const TIMEOUT_MS = 5000;

const inScope = (path: string) => new URL(path.replace(/^\//, ''), self.registration.scope).href;
const hashed = new Set(immutable.map(({ path }) => inScope(path)));
// Calendar files are left out: they are for calendar apps, which fetch their own.
const files = [...hashed].concat(
	[...assets, ...prerendered]
		.filter(({ path }) => !path.endsWith('.ics'))
		.map(({ path }) => inScope(path))
);

self.addEventListener('install', (event) => {
	// 'reload' skips the HTTP cache, which may still hold pages from the last deploy.
	const fresh = files.map((url) => new Request(url, { cache: 'reload' }));
	event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(fresh)));
});

self.addEventListener('activate', (event) => {
	event.waitUntil(
		caches.keys().then(async (keys) => {
			const old = keys.filter((key) => key.startsWith('city-gc-') && key !== CACHE);
			await Promise.all(old.map((key) => caches.delete(key)));
		})
	);
});

self.addEventListener('fetch', (event) => {
	const { request } = event;
	// Other sites, such as the address search, are left to the browser.
	if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
	if (request.url.endsWith('.ics')) return;
	event.respondWith(respond(request));
});

async function respond(request: Request): Promise<Response> {
	const cache = await caches.open(CACHE);
	// One entry per page, whatever tracking parameters a link added.
	const url = new URL(request.url);
	url.search = '';
	const saved = await cache.match(url.href);

	// A hashed file never changes, so the saved copy is as good as the network's.
	if (saved && hashed.has(url.href)) return saved;

	// Everything else comes from the network first, so that schedule changes arrive.
	try {
		const response = await fetch(request, {
			signal: saved ? AbortSignal.timeout(TIMEOUT_MS) : undefined
		});
		if (response.status >= 500 && saved) return saved;
		// A full disk must not lose a response that arrived.
		if (response.ok) await cache.put(url.href, response.clone()).catch(() => {});
		return response;
	} catch (error) {
		if (saved) return saved;
		// Offline without the trailing slash. Redirect, as the page's links are relative to it.
		if (request.mode === 'navigate' && (await cache.match(`${url.href}/`))) {
			return Response.redirect(`${url.href}/${new URL(request.url).search}`);
		}
		throw error;
	}
}
