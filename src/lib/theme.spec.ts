import { afterEach, describe, expect, it, vi } from 'vitest';
import { isDark, loadTheme, saveTheme, STORAGE_KEY } from './theme';

function stubStorage(saved?: string) {
	const items = new Map(saved === undefined ? [] : [[STORAGE_KEY, saved]]);
	vi.stubGlobal('localStorage', {
		getItem: (key: string) => items.get(key) ?? null,
		setItem: (key: string, value: string) => items.set(key, value),
		removeItem: (key: string) => items.delete(key)
	});
	return items;
}

afterEach(() => vi.unstubAllGlobals());

describe('theme', () => {
	it('loads a saved choice, and otherwise follows the system', () => {
		for (const [saved, theme] of [
			['dark', 'dark'],
			['light', 'light'],
			['purple', 'system'],
			[undefined, 'system']
		]) {
			stubStorage(saved);
			expect(loadTheme()).toBe(theme);
		}
	});

	it('saves a choice, and forgets it for the system theme', () => {
		const items = stubStorage();
		saveTheme('dark');
		expect(items.get(STORAGE_KEY)).toBe('dark');
		saveTheme('system');
		expect(items.has(STORAGE_KEY)).toBe(false);
	});

	it('copes with blocked storage', () => {
		const blocked = () => {
			throw new Error('blocked');
		};
		vi.stubGlobal('localStorage', { getItem: blocked, setItem: blocked, removeItem: blocked });
		expect(loadTheme()).toBe('system');
		expect(() => saveTheme('dark')).not.toThrow();
		expect(() => saveTheme('system')).not.toThrow();
	});

	it('uses the system preference only for the system theme', () => {
		expect(isDark('system', true)).toBe(true);
		expect(isDark('system', false)).toBe(false);
		expect(isDark('dark', false)).toBe(true);
		expect(isDark('light', true)).toBe(false);
	});
});
