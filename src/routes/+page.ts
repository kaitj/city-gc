import { resolve } from '$app/paths';
import { redirect } from '@sveltejs/kit';
import { cities, hasCityChoice } from '#lib/cities/index.js';

export function load() {
	// With one city there is nothing to pick.
	if (!hasCityChoice) redirect(307, `${resolve('/[city]', { city: Object.keys(cities)[0] })}/`);
}
