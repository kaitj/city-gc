import { error } from '@sveltejs/kit';
import { cities } from '#lib/cities/index.js';
import type { EntryGenerator, PageLoad } from './$types';

export const entries: EntryGenerator = () => Object.keys(cities).map((city) => ({ city }));

export const load: PageLoad = ({ params }) => {
	if (!Object.hasOwn(cities, params.city)) error(404);
	return { cityId: params.city };
};
