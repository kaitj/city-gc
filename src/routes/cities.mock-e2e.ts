import { expect, test } from '@playwright/test';

test('pick a city and switch to another', async ({ page, context }) => {
	await page.clock.setFixedTime(new Date('2026-06-01T12:00:00-07:00'));
	await page.goto('./');
	await expect(page.getByRole('heading', { name: 'Choose your city' })).toBeVisible();

	await page.getByRole('link', { name: 'Testville' }).click();
	await expect(page).toHaveURL(/\/city-gc\/testville\/$/);
	// Lookup also works for a city without groups.
	await context.grantPermissions(['geolocation']);
	await context.setGeolocation({ latitude: 49.05, longitude: -122.95 });
	await page.getByRole('button', { name: 'Use my location' }).click();
	await expect(page.getByText('Zone found: Friday')).toBeVisible();

	await page.getByRole('radio', { name: 'Friday' }).click();
	await expect(page.getByRole('tab', { name: 'Upcoming' })).toBeVisible();

	// A schedule with no end date and its own stream.
	await page.getByRole('tab', { name: 'Year' }).click();
	await expect(page.getByRole('table')).toHaveCount(12);
	await expect(page.getByRole('listitem').filter({ hasText: 'Bulk items' }).last()).toBeVisible();
	await page.getByRole('button', { name: 'Next year' }).click();
	await expect(page.getByRole('button', { name: 'Next year' })).toBeEnabled();
	await expect(page.getByText('No published schedule')).toHaveCount(0);

	await page.getByRole('link', { name: 'Change city' }).click();
	await page.getByRole('link', { name: 'Mississauga' }).click();
	await expect(page).toHaveURL(/\/city-gc\/mississauga\/$/);
	await expect(page.getByRole('heading', { name: 'Choose your collection zone' })).toBeVisible();
});
