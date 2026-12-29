import type { StreamId } from '#lib/core/types.js';

const streams: Record<StreamId, string> = {
	garbage: 'Garbage',
	recycling: 'Recycling',
	organics: 'Organics',
	yardwaste: 'Yard waste',
	bulk: 'Bulk items'
};

// Short marks for the month view, so streams do not rely on colour alone.
const marks: Record<StreamId, string> = {
	garbage: 'G',
	recycling: 'R',
	organics: 'O',
	yardwaste: 'Y',
	bulk: 'B'
};

export const messages = {
	mark: (id: StreamId) => marks[id] ?? id.charAt(0).toUpperCase(),
	title: (city: string) => `${city} waste collection`,
	stream: (id: StreamId) => streams[id] ?? id,
	thisWeek: 'This week',
	nextPickup: 'Next pickup',
	today: 'Today',
	tomorrow: 'Tomorrow',
	movedFrom: (streams: string, date: string) => `${streams} moved from ${date}`,
	past: 'Earlier this week',
	cancel: 'Cancel',
	chooseCity: 'Choose your city',
	changeCity: 'Change city',
	zonesChange: (date: string) => `Collection zones change on ${date}.`,
	chooseNewZone: 'Choose your new zone',
	needsScript: 'Turn on JavaScript to see your collection schedule.',
	moved: 'Moved',
	noSchedule: 'There is no published schedule for the coming weeks.',
	publishedThrough: (date: string) => `The schedule is published through ${date}.`,
	listTab: 'Upcoming',
	monthTab: 'Month',
	previousMonth: 'Previous month',
	nextMonth: 'Next month',
	chooseZone: 'Choose your collection zone',
	day: 'Collection day',
	group: 'Group',
	groupName: (group: string) => `Group ${group}`,
	groupHint: (streams: string, date: string) => `${streams} on ${date}`,
	lookup: 'Not sure? Look up your address on the official calendar.',
	yourZone: (day: string, group?: string) => (group ? `${day}, group ${group}` : day),
	changeZone: 'Change',
	sources: 'Schedule data:'
};
