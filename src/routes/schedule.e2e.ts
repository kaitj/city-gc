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

	await page.getByRole('tab', { name: 'Year' }).click();
	await expect(page.getByRole('heading', { name: '2026', exact: true })).toBeVisible();
	await expect(page.getByRole('table')).toHaveCount(12);
	await page.getByRole('button', { name: 'Next year' }).click();
	await expect(page.getByRole('heading', { name: '2027', exact: true })).toBeVisible();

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

test('see a year of pickups', async ({ page }) => {
	await page.clock.setFixedTime(new Date('2026-12-29T12:00:00-05:00'));
	await page.goto('./');
	await page.getByRole('radio', { name: 'Monday' }).click();
	await page.getByRole('radio', { name: /Group A/ }).click();
	await expect(page.getByRole('table')).toHaveCount(0);

	await page.getByRole('tab', { name: 'Year' }).click();
	const december = page.getByRole('table', { name: 'December' });
	await expect(december.getByText(/Recycling moved from Monday, December 28\./)).toBeAttached();
	await expect(december.getByText(/Monday, December 7\s*:.*Garbage/)).toBeAttached();
	await expect(page.getByRole('button', { name: 'Previous year' })).toBeDisabled();
	await expect(page.getByText('No published schedule')).toHaveCount(0);

	// The schedule ends in September 2027.
	await page.getByRole('button', { name: 'Next year' }).click();
	await expect(page.getByRole('button', { name: 'Next year' })).toBeDisabled();
	await expect(page.getByText('No published schedule')).toHaveCount(3);

	// The year is kept while another tab is open.
	await page.getByRole('tab', { name: 'Upcoming' }).click();
	await page.getByRole('tab', { name: 'Year' }).click();
	await expect(page.getByRole('heading', { name: '2027', exact: true })).toBeVisible();
});

test('the year view opens at the current month on a phone', async ({ page }) => {
	await page.setViewportSize({ width: 360, height: 700 });
	await page.clock.setFixedTime(new Date('2026-12-29T12:00:00-05:00'));
	await page.goto('./');
	await page.getByRole('radio', { name: 'Monday' }).click();
	await page.getByRole('radio', { name: /Group A/ }).click();
	await page.getByRole('tab', { name: 'Year' }).click();
	await expect(page.getByRole('heading', { name: 'December', exact: true })).toBeInViewport();
});
