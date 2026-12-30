import { expect, test } from '@playwright/test';

test('follows the system theme until the button overrides it', async ({ page }) => {
	await page.emulateMedia({ colorScheme: 'dark' });
	await page.goto('./');
	const root = page.locator('html');
	const toLight = page.getByRole('button', { name: 'Use light theme' });
	const toDark = page.getByRole('button', { name: 'Use dark theme' });
	await expect(toLight).toBeVisible();
	await expect(root).toContainClass('dark');

	await page.emulateMedia({ colorScheme: 'light' });
	await expect(toDark).toBeVisible();
	await expect(root).not.toContainClass('dark');

	// A choice wins over the system, and survives a reload.
	await toDark.click();
	await page.reload();
	await expect(toLight).toBeVisible();
	await expect(root).toContainClass('dark');

	// Switching back to what the system uses follows it again.
	await toLight.click();
	await expect(root).not.toContainClass('dark');
	await page.emulateMedia({ colorScheme: 'dark' });
	await expect(root).toContainClass('dark');
});

test.describe('before the app loads', () => {
	test.use({ serviceWorkers: 'block' });

	test('paints the saved theme, or else the system one', async ({ page }) => {
		// Without the app's scripts, only the inline one in app.html can set the class.
		await page.route('**/*.js', (route) => route.abort());
		await page.emulateMedia({ colorScheme: 'light' });
		await page.goto('./mississauga/');
		const root = page.locator('html');
		await expect(root).not.toContainClass('dark');

		await page.evaluate(() => localStorage.setItem('city-gc:theme', 'dark'));
		await page.reload();
		await expect(root).toContainClass('dark');

		await page.emulateMedia({ colorScheme: 'dark' });
		await page.evaluate(() => localStorage.setItem('city-gc:theme', 'light'));
		await page.reload();
		await expect(root).not.toContainClass('dark');

		await page.evaluate(() => localStorage.removeItem('city-gc:theme'));
		await page.reload();
		await expect(root).toContainClass('dark');
	});
});

test('follows a choice made in another tab', async ({ page, context }) => {
	await page.emulateMedia({ colorScheme: 'light' });
	await page.goto('./mississauga/');
	await expect(page.getByRole('button', { name: 'Use dark theme' })).toBeVisible();

	const other = await context.newPage();
	await other.emulateMedia({ colorScheme: 'light' });
	await other.goto('./mississauga/');
	await other.getByRole('button', { name: 'Use dark theme' }).click();

	await expect(page.locator('html')).toContainClass('dark');
});
