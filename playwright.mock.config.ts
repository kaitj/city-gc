import { defineConfig } from '@playwright/test';

// A second build with the mock city, for what only shows with more than one city.
// Run after the main tests, not alongside them: both builds use the same directories.
export default defineConfig({
	use: { baseURL: 'http://localhost:4174/city-gc/' },
	webServer: {
		command: 'npm run build && npm run preview -- --port 4174',
		port: 4174,
		env: { BASE_PATH: '/city-gc', VITE_MOCK_CITY: '1' }
	},
	testMatch: '**/*.mock-e2e.ts'
});
