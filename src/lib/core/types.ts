/** A calendar date as `YYYY-MM-DD`, with no time or timezone. */
export type LocalDate = string;

/** ISO weekday: 1 is Monday, 7 is Sunday. */
export type Weekday = 1 | 2 | 3 | 4 | 5 | 6 | 7;

/** Stable identifier such as `garbage` or `organics`, not a display name. */
export type StreamId = string;

export interface Zone {
	day: Weekday;
	/** For cities that split a weekday into alternating groups. */
	group?: string;
}

interface BaseRule {
	stream: StreamId;
	/** Limits the rule to one group. Without it the rule applies to every group. */
	group?: string;
}

export interface IntervalRule extends BaseRule {
	intervalWeeks: number;
	/** Any date in a week that has this pickup. Weeks start on Monday. */
	anchor: LocalDate;
	/** Inclusive `MM-DD` bounds. `from` may be after `to` to wrap the new year. */
	season?: { from: string; to: string };
}

/** For schedules that do not follow a fixed interval. */
export interface DatesRule extends BaseRule {
	/** Restricts the dates to one weekday's zones. */
	day?: Weekday;
	dates: LocalDate[];
}

export type StreamRule = IntervalRule | DatesRule;

/**
 * Moves or cancels the pickups scheduled on one date, typically for a holiday.
 * The first shift that matches a stream applies.
 */
export interface DateShift {
	from: LocalDate;
	/** `null` cancels the pickup. */
	to: LocalDate | null;
	/** Without it the shift applies to every stream. */
	streams?: StreamId[];
}

export interface ScheduleVersion {
	validFrom: LocalDate;
	/** Inclusive. Without it the version has no end. */
	validTo?: LocalDate;
	/** Names the zone set. A new set means residents choose their zone again. */
	zones: string;
	rules: StreamRule[];
	exceptions: DateShift[];
}

/** The resident's zone in each zone set. */
export type ZoneSelection = Record<string, Zone>;

/**
 * One scheduled date's collection. Shifts can give two pickups the same `scheduled`
 * date, or the same `date`.
 */
export interface Pickup {
	date: LocalDate;
	/** The date before any shift. Stable, so it can identify calendar events. */
	scheduled: LocalDate;
	streams: StreamId[];
}

/** The choices a resident has within one zone set. */
export interface ZoneOptions {
	days: Weekday[];
	groups?: string[];
	/** Where residents can look up their zone. */
	lookupUrl: string;
}

export interface PickupDay {
	date: LocalDate;
	streams: StreamId[];
	/** The streams that were shifted onto this date. */
	moved: { from: LocalDate; streams: StreamId[] }[];
}
