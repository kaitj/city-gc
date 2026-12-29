import { defineConfig } from '@playwright/test';

export default defineConfig({
	// Served under a base path, as on GitHub Pages.
	use: { baseURL: 'http://localhost:4173/city-gc/' },
	webServer: {
		command: 'npm run build && npm run preview',
		port: 4173,
		env: { BASE_PATH: '/city-gc' }
	},
	testMatch: '**/*.e2e.{ts,js}'
});
