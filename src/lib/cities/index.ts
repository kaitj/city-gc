import { mississauga } from './mississauga/config';
import { testville } from './testville/config';
import type { City } from './types';

/** The cities the site offers. New cities go here. */
const published: City[] = [mississauga];

/** Every city config, including the mock one. */
export const allCities: City[] = [...published, testville];

// Kept as one expression so that a normal build drops the mock city.
const offered = import.meta.env.VITE_MOCK_CITY === '1' ? allCities : published;

export const cities: Record<string, City> = Object.fromEntries(
	offered.map((city) => [city.id, city])
);

export const hasCityChoice = offered.length > 1;
