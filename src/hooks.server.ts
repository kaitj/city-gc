import type { Handle } from '@sveltejs/kit/hooks';

// Runs while prerendering. Preloads the font that English text uses, so it does not arrive late.
export const handle: Handle = ({ event, resolve }) =>
	resolve(event, {
		preload: ({ type, path }) =>
			type === 'js' || type === 'css' || (type === 'font' && path.includes('geist-latin-wght'))
	});
