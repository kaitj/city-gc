# Mississauga schedule data

`zones.json` holds the collection zone boundaries for address and location lookup, and `boundary.json` the city outline. A monthly workflow opens a pull request when either changes. To update it by hand, run `node scripts/update-cities.mjs mississauga`. The schedule is not updated automatically.

The schedule is in `schedule.ts`. Its tests compare it with dates taken from the Region of Peel and Circular Materials collection calendars, saved in `fixtures/official.json`. It covers 2026-01-01 to 2027-09-30, but recycling is only checked for 2026. Recycling dates in 2027 are projected from the alternating pattern and Peel's holiday shifts. The City of Mississauga takes over collection on 2027-10-01.
