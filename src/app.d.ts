// See https://svelte.dev/docs/kit/types#app.d.ts
// for information about these interfaces
declare global {
	namespace App {
		// interface Error {}
		// interface Locals {}
		// interface PageData {}
		interface PageState {
			/** The zone set to pick again, on the zone selector. */
			editing?: string;
		}
		// interface Platform {}
	}
}

export {};
