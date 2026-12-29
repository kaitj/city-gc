import { expect, test } from '@playwright/test';

test.use({ timezoneId: 'America/Toronto' });

test.beforeEach(async ({ page }) => {
	await page.clock.setFixedTime(new Date('2026-12-29T12:00:00-05:00'));
	await page.goto('./mississauga');
	await page.getByRole('radio', { name: 'Monday' }).click();
	await page.getByRole('radio', { name: /Group A/ }).click();
});

test('offers a calendar for the zone', async ({ page, request }) => {
	await expect(page.getByRole('link', { name: 'Subscribe' })).toHaveAttribute(
		'href',
		'webcal://localhost:4173/city-gc/mississauga/calendar/peel-1-A.ics'
	);

	const download = page.getByRole('link', { name: 'Download' });
	const response = await request.get((await download.getAttribute('href'))!);
	expect(response.headers()['content-type']).toContain('text/calendar');
	expect(await response.text()).toContain('SUMMARY:Organics\\, Garbage');
});

test('works offline once visited', async ({ page, context }) => {
	await page.evaluate(() => navigator.serviceWorker.ready);
	// The first load happened before the worker took control.
	await page.reload();

	await context.setOffline(true);
	await page.reload();

	await expect(page.getByRole('heading', { name: 'This week' })).toBeVisible();
	await page.getByRole('tab', { name: 'Month' }).click();
	await expect(page.getByRole('heading', { name: 'December 2026' })).toBeVisible();
});

test('works offline from a link with a query string or no trailing slash', async ({
	page,
	context
}) => {
	await page.evaluate(() => navigator.serviceWorker.ready);
	await page.reload();
	await context.setOffline(true);

	const week = page.getByRole('heading', { name: 'This week' });
	await page.goto('./mississauga/?from=a-link');
	await expect(week).toBeVisible();

	await page.goto('./mississauga');
	await expect(page).toHaveURL(/\/city-gc\/mississauga\/$/);
	await expect(week).toBeVisible();
});

test('says when copying fails', async ({ page }) => {
	await page.evaluate(() => {
		navigator.clipboard.writeText = () => Promise.reject(new Error('blocked'));
	});
	await page.getByRole('button', { name: 'Copy link' }).click();

	await expect(page.getByText('Copying did not work.')).toBeVisible();
});
