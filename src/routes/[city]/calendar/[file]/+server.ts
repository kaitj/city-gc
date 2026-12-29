import { error } from '@sveltejs/kit';
import { buildCalendar, calendarZones } from '#lib/calendar.js';
import { cities } from '#lib/cities/index.js';
import type { EntryGenerator, RequestHandler } from './$types';

export const prerender = true;

export const entries: EntryGenerator = () =>
	Object.values(cities).flatMap((city) =>
		calendarZones(city).map(({ file }) => ({ city: city.id, file }))
	);

export const GET: RequestHandler = ({ params }) => {
	const city = Object.hasOwn(cities, params.city) ? cities[params.city] : undefined;
	const found = city && calendarZones(city).find((z) => z.file === params.file);
	if (!city || !found) error(404);

	return new Response(buildCalendar(city, found.zoneSet, found.zone, new Date()), {
		headers: { 'content-type': 'text/calendar; charset=utf-8' }
	});
};
