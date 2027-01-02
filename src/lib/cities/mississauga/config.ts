import type { City } from '#lib/cities/types.js';
import type { Polygon, ZoneArea } from '#lib/core/geo.js';
import { versions } from './schedule';

export const mississauga: City = {
	id: 'mississauga',
	name: 'Mississauga',
	timeZone: 'America/Toronto',
	versions,
	zoneSets: {
		peel: {
			days: [1, 2, 3, 4],
			groups: ['A', 'B'],
			lookupUrl: 'https://peelregion.ca/waste/waste-collection-schedules/collection-calendar'
		}
	},
	lookup: {
		bounds: [-79.82, 43.46, -79.52, 43.74],
		country: 'ca',
		boundary: () => import('./boundary.json').then((module) => module.default as Polygon[]),
		areas: {
			peel: () => import('./zones.json').then((module) => module.default as ZoneArea[])
		}
	},
	colours: {
		garbage: 'bg-zinc-600',
		recycling: 'bg-blue-600',
		organics: 'bg-green-700',
		yardwaste: 'bg-amber-700'
	},
	attribution: [
		{
			label: 'Region of Peel',
			url: 'https://data.peelregion.ca/pages/license'
		},
		{
			label: 'Circular Materials',
			url: 'https://www.circularmaterials.ca/resident-communities/peelregion'
		}
	]
};
