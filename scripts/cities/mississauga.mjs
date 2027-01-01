// Saves the Region of Peel collection zones used by address and location lookup.
// Run with `node scripts/update-cities.mjs mississauga`.
import { writeFile } from 'node:fs/promises';

const layer =
	'https://services6.arcgis.com/ONZht79c8QWuX759/arcgis/rest/services/Waste_Collection_Zones/FeatureServer/0';
const query = new URLSearchParams({
	where: '1=1',
	outFields: 'COLLECTDAY,COLLECTSUB',
	outSR: '4326',
	geometryPrecision: '5',
	maxAllowableOffset: '0.00003', // about 3 m
	f: 'geojson'
});
const days = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY'];

const response = await fetch(`${layer}/query?${query}`, { signal: AbortSignal.timeout(30_000) });
if (!response.ok) throw new Error(`Request failed: ${response.status}`);
const { features, properties } = await response.json();
// GeoJSON responses report truncation under `properties`.
if (!features?.length || properties?.exceededTransferLimit) throw new Error('Incomplete zone data');

const areas = features.map(({ geometry, properties }) => {
	const day = days.indexOf(properties.COLLECTDAY) + 1;
	if (!day) throw new Error(`Unknown day: ${properties.COLLECTDAY}`);
	if (!['A', 'B'].includes(properties.COLLECTSUB)) {
		throw new Error(`Unknown group: ${properties.COLLECTSUB}`);
	}
	const polygons = geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates;
	return { day, group: properties.COLLECTSUB, polygons };
});

await writeFile(
	new URL('../../src/lib/cities/mississauga/zones.json', import.meta.url),
	// One area per line, in a fixed order, so that changes show up in a diff.
	`[\n${areas
		.map((area) => JSON.stringify(area))
		.sort()
		.join(',\n')}\n]\n`
);
console.log(`Saved ${areas.length} areas`);
