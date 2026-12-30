import type { StreamId } from '#lib/core/types.js';

const streams: Record<StreamId, string> = {
	garbage: 'Garbage',
	recycling: 'Recycling',
	organics: 'Organics',
	yardwaste: 'Yard waste',
	bulk: 'Bulk items'
};

// Short marks for the calendar views, so streams do not rely on colour alone.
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
	useDarkTheme: 'Use dark theme',
	useLightTheme: 'Use light theme',
	thisWeek: 'This week',
	nextPickup: 'Next pickup',
	today: 'Today',
	tomorrow: 'Tomorrow',
	movedFrom: (streams: string, date: string) => `${streams} moved from ${date}`,
	past: 'Earlier this week',
	cancel: 'Cancel',
	chooseCity: 'Choose your city',
	description: (city: string) =>
		`See which bins go out this week in ${city}, look ahead at the pickup schedule and add it to your calendar.`,
	homeDescription: 'Find your weekly waste collection schedule.',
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
	yearTab: 'Year',
	previousYear: 'Previous year',
	nextYear: 'Next year',
	unpublished: 'No published schedule',
	chooseZone: 'Choose your collection zone',
	chooseZoneHelp: 'Your zone sets which bins go out each week.',
	groupOnly: 'Which group are you in?',
	chooseByHand: 'Or choose it yourself',
	day: 'Which day are your bins collected?',
	group: 'Which of these matches your pickups?',
	groupName: (group: string) => `Group ${group}`,
	groupHint: (streams: string, date: string) => `${streams} on ${date}`,
	lookup: 'Not sure? Look up your address on the official calendar.',
	yourZone: (day: string, group?: string) => (group ? `${day}, group ${group}` : day),
	changeZone: 'Change',
	sources: 'Schedule data:',
	addToCalendar: 'Add to your calendar',
	addNewCalendar: (date: string) => `Calendar for your new zone, from ${date}`,
	subscribe: 'Subscribe',
	download: 'Download',
	copyLink: 'Copy link',
	copied: 'Link copied.',
	copyFailed: 'Copying did not work. Select the address above and copy it.',
	calendarHelp:
		'Subscribing keeps your calendar up to date. A download does not change later. For Google Calendar, copy the link and add it under “From URL”. If you change zones, subscribe again.',
	address: 'Your address',
	search: 'Search',
	useLocation: 'Use my location',
	searching: 'Searching…',
	searchPrivacy:
		'Searching sends the address to OpenStreetMap. Your location stays on this device.',
	searchCredit: '© OpenStreetMap contributors',
	found: (zone: string) => `Zone found: ${zone}`,
	useZone: 'Use this zone',
	inexact: 'This is only an approximate position. Check the zone before using it.',
	boundary: 'Homes near a zone boundary can differ. You can also choose below.',
	addressNotFound: 'That address was not found.',
	outsideZones: 'That place is not in a collection zone. Choose your zone below.',
	zonesFailed: 'Zone data did not load. Reload the page, or choose your zone below.',
	searchFailed: 'The search did not work. Try again, or choose your zone below.',
	locationFailed: 'Your location is not available. Search for your address instead.'
};
