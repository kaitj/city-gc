import { expect, test, type Page } from '@playwright/test';
import points from '../lib/cities/mississauga/fixtures/points.json' with { type: 'json' };

const [mondayA] = points;

test.use({ geolocation: { latitude: mondayA.lat, longitude: mondayA.lng } });

// The real service is never called from tests.
async function mockSearch(page: Page, matches: unknown[]) {
	await page.route('https://nominatim.openstreetmap.org/**', (route) =>
		route.fulfill({ json: matches })
	);
}

test('find the zone by address', async ({ page }) => {
	await mockSearch(page, [
		{
			lat: String(mondayA.lat),
			lon: String(mondayA.lng),
			display_name: '100 Example Road',
			address: { house_number: '100' }
		}
	]);
	await page.goto('./mississauga');

	await page.getByLabel('Your address').fill('100 Example Road');
	await page.getByRole('button', { name: 'Search' }).click();
	await expect(page.getByText('Zone found: Monday, group A')).toBeVisible();
	await page.getByRole('button', { name: 'Use this zone' }).click();

	await expect(page.getByRole('button', { name: 'Change' })).toBeVisible();
	await expect(page.getByText('Monday, group A')).toBeVisible();
});

test('find the zone by location', async ({ page, context }) => {
	await context.grantPermissions(['geolocation']);
	await page.goto('./mississauga');

	await page.getByRole('button', { name: 'Use my location' }).click();
	await expect(page.getByText('Zone found: Monday, group A')).toBeVisible();
});

test('say when an address is not found', async ({ page }) => {
	await mockSearch(page, []);
	await page.goto('./mississauga');

	await page.getByLabel('Your address').fill('nowhere');
	await page.getByRole('button', { name: 'Search' }).click();
	await expect(page.getByText('That address was not found.')).toBeVisible();
});

async function search(page: Page) {
	await page.goto('./mississauga');
	await page.getByLabel('Your address').fill('100 Example Road');
	await page.getByRole('button', { name: 'Search' }).click();
}

test('warn about an approximate match and drop it when the address changes', async ({ page }) => {
	await mockSearch(page, [
		{ lat: String(mondayA.lat), lon: String(mondayA.lng), display_name: 'Example Road' }
	]);
	await search(page);

	await expect(page.getByText('This is only an approximate position.')).toBeVisible();
	await expect(page.getByRole('button', { name: 'Search' })).toBeFocused();

	await page.getByLabel('Your address').fill('200 Other Road');
	await expect(page.getByRole('button', { name: 'Use this zone' })).toBeHidden();
});

test('reject a place outside the city', async ({ page }) => {
	// Brampton City Hall: in the Peel zone data and the search box, but not the city.
	await mockSearch(page, [{ lat: '43.6853', lon: '-79.7599', display_name: 'Brampton' }]);
	await search(page);

	await expect(
		page.getByText('Collection data for this place is not available yet.')
	).toBeVisible();
	await expect(page.getByRole('link', { name: 'Open an issue to request it' })).toBeVisible();
});

test('keep the zone message for a place in the city with no zone', async ({ page }) => {
	// On the western edge, inside the outline but in no zone.
	await mockSearch(page, [{ lat: '43.575', lon: '-79.795', display_name: 'Edge' }]);
	await search(page);

	await expect(page.getByText('That place is not in a collection zone.')).toBeVisible();
});

test('say when the search fails', async ({ page }) => {
	await page.route('https://nominatim.openstreetmap.org/**', (route) =>
		route.fulfill({ status: 503 })
	);
	await search(page);

	await expect(page.getByText('The search did not work.')).toBeVisible();
});

test.describe('without location permission', () => {
	test.use({ permissions: [] });

	test('say that the location is not available', async ({ page }) => {
		await page.goto('./mississauga');
		await page.getByRole('button', { name: 'Use my location' }).click();

		await expect(page.getByText('Your location is not available.')).toBeVisible({
			timeout: 15_000
		});
	});
});
