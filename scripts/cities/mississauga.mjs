// Saves the Region of Peel collection zones and the city outline used by address and location lookup.
// Run with `node scripts/update-cities.mjs mississauga`.
import { writeFile } from 'node:fs/promises';

const services = 'https://services6.arcgis.com/ONZht79c8QWuX759/arcgis/rest/services';
const days = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY'];

async function fetchFeatures(layer, where, outFields) {
	const query = new URLSearchParams({
		where,
		outFields,
		outSR: '4326',
		geometryPrecision: '5',
		maxAllowableOffset: '0.00003', // about 3 m
		f: 'geojson'
	});
	const response = await fetch(`${services}/${layer}/FeatureServer/0/query?${query}`, {
		signal: AbortSignal.timeout(30_000)
	});
	if (!response.ok) throw new Error(`Request failed: ${response.status}`);
	const { features, properties } = await response.json();
	// GeoJSON responses report truncation under `properties`.
	if (!features?.length || properties?.exceededTransferLimit) {
		throw new Error(`Incomplete data from ${layer}`);
	}
	return features;
}

const toPolygons = ({ type, coordinates }) => (type === 'Polygon' ? [coordinates] : coordinates);

const zones = await fetchFeatures('Waste_Collection_Zones', '1=1', 'COLLECTDAY,COLLECTSUB');
// The zones cover all of Peel, so the city's own outline is needed to reject its neighbours.
const city = await fetchFeatures('Municipal_Boundary', "MUN_NAME='Mississauga'", 'MUN_NAME');

const areas = zones.map(({ geometry, properties }) => {
	const day = days.indexOf(properties.COLLECTDAY) + 1;
	if (!day) throw new Error(`Unknown day: ${properties.COLLECTDAY}`);
	if (!['A', 'B'].includes(properties.COLLECTSUB)) {
		throw new Error(`Unknown group: ${properties.COLLECTSUB}`);
	}
	return { day, group: properties.COLLECTSUB, polygons: toPolygons(geometry) };
});
const boundary = city.flatMap(({ geometry }) => toPolygons(geometry));

// Written only once both have loaded, so that they are updated together.
const save = (file, text) =>
	writeFile(new URL(`../../src/lib/cities/mississauga/${file}`, import.meta.url), text);

// One area per line, in a fixed order, so that changes show up in a diff.
await save(
	'zones.json',
	`[\n${areas
		.map((area) => JSON.stringify(area))
		.sort()
		.join(',\n')}\n]\n`
);
// One point per line, for the same reason.
await save('boundary.json', `${JSON.stringify(boundary).replaceAll('],[', '],\n[')}\n`);
console.log(`Saved ${areas.length} areas and the city boundary`);
