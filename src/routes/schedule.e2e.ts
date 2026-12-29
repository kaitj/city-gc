import { expect, test } from '@playwright/test';

test.use({ timezoneId: 'America/Toronto' });

test('choose a zone and see the schedule', async ({ page }) => {
	await page.clock.setFixedTime(new Date('2026-12-29T12:00:00-05:00'));
	await page.goto('./');
	await expect(page).toHaveURL(/\/city-gc\/mississauga\/$/);

	await page.getByRole('radio', { name: 'Monday' }).click();
	await expect(page.getByRole('radio', { name: /Group A.*Garbage on Mon, Jan 4/ })).toBeVisible();
	await page.getByRole('radio', { name: /Group A/ }).click();

	await expect(page.getByRole('heading', { name: 'This week' })).toBeVisible();
	await expect(page.getByText('Today, Tuesday, December 29')).toBeVisible();
	await expect(page.getByText('Earlier this week')).toBeVisible();
	await expect(page.getByText('Recycling moved from Mon, Dec 28')).toBeVisible();

	await page.getByRole('tab', { name: 'Month' }).click();
	await expect(page.getByText('Recycling moved from Monday, December 28.')).toBeAttached();
	await page.getByRole('button', { name: 'Next month' }).click();
	await expect(page.getByRole('heading', { name: 'January 2027' })).toBeVisible();

	// The choice survives a reload.
	await page.reload();
	await expect(page.getByText('Monday, group A')).toBeVisible();
	await page.getByRole('button', { name: 'Change' }).click();
	await expect(page.getByRole('heading', { name: 'Choose your collection zone' })).toBeFocused();

	// Cancelling keeps the old choice.
	await page.getByRole('button', { name: 'Cancel' }).click();
	await expect(page.getByRole('heading', { name: 'This week' })).toBeFocused();
	await expect(page.getByText('Monday, group A')).toBeVisible();
});
