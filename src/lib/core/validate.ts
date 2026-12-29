import { toDayNumber } from './dates';
import type { ScheduleVersion } from './types';

/**
 * Finds config mistakes that would otherwise silently drop pickups. Returns one
 * message per problem.
 */
export function validateVersions(versions: ScheduleVersion[]): string[] {
	const problems: string[] = [];

	versions.forEach((version, index) => {
		const report = (message: string) => problems.push(`version ${index}: ${message}`);
		const checkDate = (date: string, field: string) => {
			if (!isDate(date)) report(`${field} is not a date: ${date}`);
		};

		checkDate(version.validFrom, 'validFrom');
		if (version.validTo !== undefined) {
			checkDate(version.validTo, 'validTo');
			if (version.validTo < version.validFrom) report('validTo is before validFrom');
		}

		for (const rule of version.rules) {
			if ('dates' in rule) {
				rule.dates.forEach((date) => checkDate(date, `${rule.stream} date`));
				continue;
			}
			checkDate(rule.anchor, `${rule.stream} anchor`);
			if (!Number.isInteger(rule.intervalWeeks) || rule.intervalWeeks < 1) {
				report(`${rule.stream} intervalWeeks must be a positive whole number`);
			}
			for (const bound of rule.season ? [rule.season.from, rule.season.to] : []) {
				// A leap year, so that 02-29 is accepted.
				if (!isDate(`2000-${bound}`)) report(`${rule.stream} season is not MM-DD: ${bound}`);
			}
		}

		const streams = new Set(version.rules.map((rule) => rule.stream));
		for (const shift of version.exceptions) {
			checkDate(shift.from, 'exception from');
			if (shift.to !== null) checkDate(shift.to, 'exception to');
			for (const stream of shift.streams ?? []) {
				if (!streams.has(stream)) report(`exception names an unknown stream: ${stream}`);
			}
		}
	});

	return problems;
}

function isDate(date: string): boolean {
	try {
		toDayNumber(date);
		return true;
	} catch {
		return false;
	}
}
