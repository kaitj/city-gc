// The inline script in src/app.html repeats this logic for the first paint.
export type Theme = 'system' | 'light' | 'dark';

export const STORAGE_KEY = 'city-gc:theme';

export const systemDark = () => matchMedia('(prefers-color-scheme: dark)');

export function loadTheme(): Theme {
	try {
		const saved = localStorage.getItem(STORAGE_KEY);
		if (saved === 'light' || saved === 'dark') return saved;
	} catch {
		// Storage can be blocked. Follow the system.
	}
	return 'system';
}

export function saveTheme(theme: Theme) {
	try {
		if (theme === 'system') localStorage.removeItem(STORAGE_KEY);
		else localStorage.setItem(STORAGE_KEY, theme);
	} catch {
		// The choice then lasts for this visit.
	}
}

export const isDark = (theme: Theme, prefersDark: boolean) =>
	theme === 'dark' || (theme === 'system' && prefersDark);
