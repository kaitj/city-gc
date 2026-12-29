import { resolve } from '$app/paths';
import { redirect } from '@sveltejs/kit';
import { defaultCity } from '#lib/cities/index.js';

export function load() {
	redirect(307, resolve('/[city]', { city: defaultCity }));
}
