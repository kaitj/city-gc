import { expect, test } from '@playwright/test';

test.use({ timezoneId: 'America/Toronto' });

test('choose a zone and see the schedule', async ({ page }) => {
	await page.clock.setFixedTime(new Date('2026-12-29T12:00:00-05:00'));
	await page.goto('./');
	await expect(page).toHaveURL(/\/city-gc\/$/);
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('Waste collection');

	await page.getByRole('radio', { name: 'Monday' }).click();
	await expect(page.getByRole('radio', { name: /Garbage on Mon, Jan 4.*Group A/ })).toBeVisible();
	await page.getByRole('radio', { name: /Group A/ }).click();

	await expect(page.getByRole('heading', { name: 'This week' })).toBeVisible();
	await expect(page).toHaveURL(/\/city-gc\/mississauga\/$/);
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
	await expect(page).toHaveURL(/\/city-gc\/$/);

	// Cancelling keeps the old choice.
	await page.getByRole('button', { name: 'Cancel' }).click();
	await expect(page.getByRole('heading', { name: 'This week' })).toBeFocused();
	await expect(page.getByText('Monday, group A')).toBeVisible();
	await expect(page).toHaveURL(/\/city-gc\/mississauga\/$/);

	// A saved choice skips the selector.
	await page.goto('./');
	await expect(page).toHaveURL(/\/city-gc\/mississauga\/$/);
});

test('keeps the choice for the visit when storage is blocked', async ({ page }) => {
	await page.clock.setFixedTime(new Date('2026-12-29T12:00:00-05:00'));
	await page.addInitScript(() => {
		Storage.prototype.getItem = Storage.prototype.setItem = () => {
			throw new Error('blocked');
		};
	});
	await page.goto('./');
	await page.getByRole('radio', { name: 'Monday' }).click();
	await page.getByRole('radio', { name: /Group A/ }).click();

	await expect(page.getByRole('heading', { name: 'This week' })).toBeFocused();
	await expect(page).toHaveURL(/\/city-gc\/mississauga\/$/);
});

test('sends a visit to the schedule with no choice to the selector', async ({ page }) => {
	await page.goto('./mississauga/?from=a-link');

	await expect(page).toHaveURL(/\/city-gc\/\?from=a-link$/);
	await expect(page.getByRole('heading', { name: 'Choose your collection zone' })).toBeVisible();
});

test('adds no history entry after changing the zone', async ({ page }) => {
	await page.goto('about:blank');
	await page.goto('./');
	await page.getByRole('radio', { name: 'Monday' }).click();
	await page.getByRole('radio', { name: /Group A/ }).click();
	await page.getByRole('button', { name: 'Change' }).click();
	await page.getByRole('radio', { name: 'Tuesday' }).click();
	await page.getByRole('radio', { name: /Group A/ }).click();
	await expect(page.getByText('Tuesday, group A')).toBeVisible();

	await page.goBack();
	await expect(page).toHaveURL('about:blank');
});

test('keeps a new choice when storage stops taking writes', async ({ page }) => {
	await page.goto('./');
	await page.getByRole('radio', { name: 'Monday' }).click();
	await page.getByRole('radio', { name: /Group A/ }).click();
	await expect(page.getByText('Monday, group A')).toBeVisible();
	await page.evaluate(() => {
		Storage.prototype.setItem = () => {
			throw new Error('full');
		};
	});

	await page.getByRole('button', { name: 'Change' }).click();
	await page.getByRole('radio', { name: 'Tuesday' }).click();
	await page.getByRole('radio', { name: /Group A/ }).click();
	await expect(page.getByText('Tuesday, group A')).toBeVisible();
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

for (const [device, width, beside] of [
	['phone', 360, false],
	['tablet', 768, true]
] as const) {
	test(`lays out for a ${device}`, async ({ page }) => {
		await page.setViewportSize({ width, height: 900 });
		await page.clock.setFixedTime(new Date('2026-12-29T12:00:00-05:00'));
		await page.goto('./');
		await page.getByRole('radio', { name: 'Monday' }).click();
		await page.getByRole('radio', { name: /Group A/ }).click();

		const summary = (await page.getByRole('heading', { name: 'This week' }).boundingBox())!;
		const tabs = (await page.getByRole('tablist').boundingBox())!;
		expect(tabs.x > summary.x + summary.width).toBe(beside);

		for (const name of ['Upcoming', 'Month', 'Year']) {
			await page.getByRole('tab', { name }).click();
			const overflow = await page.evaluate(
				() => document.documentElement.scrollWidth - window.innerWidth
			);
			expect(overflow).toBeLessThanOrEqual(0);
		}
	});
}

test('centres the zone picker on a wide screen', async ({ page }) => {
	await page.setViewportSize({ width: 1280, height: 900 });
	await page.goto('./');
	await expect(page.getByRole('heading', { name: 'Choose your collection zone' })).toBeVisible();
	const card = (await page.locator('[data-slot="card"]').boundingBox())!;
	expect(Math.abs(card.x - (1280 - card.x - card.width))).toBeLessThanOrEqual(1);
	expect(card.width).toBeLessThan(600);

	// The header button ends where the page's content column does.
	const button = (await page
		.getByRole('button', { name: /Use (dark|light) theme/ })
		.boundingBox())!;
	const main = (await page.getByRole('main').boundingBox())!;
	expect(main.x + main.width - (button.x + button.width)).toBeCloseTo(16, 0);
});

test('keeps keyboard order matching two columns', async ({ page }) => {
	await page.setViewportSize({ width: 1024, height: 900 });
	await page.goto('./');
	await page.getByRole('radio', { name: 'Monday' }).click();
	await page.getByRole('radio', { name: /Group A/ }).click();

	const link = page.getByRole('button', { name: 'Copy link' });
	const tab = page.getByRole('tab', { name: 'Upcoming' });
	expect((await tab.boundingBox())!.x).toBeGreaterThan((await link.boundingBox())!.x);
	await link.focus();
	await page.keyboard.press('Tab');
	await expect(tab).toBeFocused();
});

test.describe('on a touch screen', () => {
	test.use({ viewport: { width: 360, height: 740 }, hasTouch: true, isMobile: true });

	test('has controls large enough to tap', async ({ page }) => {
		await page.goto('./');
		const tall = async (role: 'button' | 'radio' | 'tab' | 'textbox', name: string) =>
			expect((await page.getByRole(role, { name }).boundingBox())!.height).toBeGreaterThanOrEqual(
				44
			);
		await tall('textbox', 'Your address');
		await tall('button', 'Use my location');
		await tall('radio', 'Monday');
		await page.getByRole('radio', { name: 'Monday' }).click();
		for (const group of await page.getByRole('radio', { name: /Group/ }).all()) {
			expect((await group.boundingBox())!.height).toBeGreaterThanOrEqual(44);
		}
		await page.getByRole('radio', { name: /Group A/ }).click();
		await tall('button', 'Change');
		await tall('button', 'Copy link');
		await tall('tab', 'Month');
	});
});

test('asks for the group by name when there are no pickups to compare', async ({ page }) => {
	// After the published schedule ends.
	await page.clock.setFixedTime(new Date('2027-10-15T12:00:00-04:00'));
	await page.goto('./');
	await page.getByRole('radio', { name: 'Monday' }).click();

	const groups = page.getByRole('radiogroup', { name: 'Which group are you in?' });
	await expect(
		groups.or(page.getByRole('group', { name: 'Which group are you in?' }))
	).toBeVisible();
	await expect(page.getByRole('radio')).toHaveText([
		'Monday',
		'Tuesday',
		'Wednesday',
		'Thursday',
		'Group A',
		'Group B'
	]);
});
