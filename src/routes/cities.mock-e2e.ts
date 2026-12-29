import { expect, test } from '@playwright/test';

test('pick a city and switch to another', async ({ page }) => {
	await page.goto('./');
	await expect(page.getByRole('heading', { name: 'Choose your city' })).toBeVisible();

	await page.getByRole('link', { name: 'Testville' }).click();
	await expect(page).toHaveURL(/\/city-gc\/testville$/);
	await page.getByRole('radio', { name: 'Friday' }).click();
	await expect(page.getByRole('tab', { name: 'Upcoming' })).toBeVisible();

	await page.getByRole('link', { name: 'Change city' }).click();
	await page.getByRole('link', { name: 'Mississauga' }).click();
	await expect(page).toHaveURL(/\/city-gc\/mississauga$/);
	await expect(page.getByRole('heading', { name: 'Choose your collection zone' })).toBeVisible();
});
