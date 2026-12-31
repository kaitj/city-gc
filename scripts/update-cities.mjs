// Refreshes city data from its official sources.
// `node scripts/update-cities.mjs` updates every city with a script in scripts/cities/.
// `node scripts/update-cities.mjs mississauga toronto` updates only those named.
import { readdir } from 'node:fs/promises';

const available = (await readdir(new URL('cities/', import.meta.url)))
	.filter((file) => file.endsWith('.mjs'))
	.map((file) => file.slice(0, -'.mjs'.length))
	.sort();
const requested = process.argv.slice(2).flatMap((arg) => arg.split(/[\s,]+/).filter(Boolean));

const unknown = requested.filter((city) => !available.includes(city));
if (unknown.length) {
	throw new Error(`No update script for: ${unknown.join(', ')}. Have: ${available.join(', ')}`);
}

for (const city of requested.length ? requested : available) {
	console.log(`Updating ${city}`);
	try {
		await import(`./cities/${city}.mjs`);
	} catch (error) {
		// Carry on with the other cities, then fail the run.
		console.error(`Failed to update ${city}:`, error);
		process.exitCode = 1;
	}
}
