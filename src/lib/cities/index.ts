import { mississauga } from './mississauga/config';
import type { City } from './types';

export const cities: Record<string, City> = { mississauga };
export const defaultCity = mississauga.id;
