import { test, expect } from 'bun:test';
import { newPlan, change, type Plan } from '../src/model';
const plan: Plan = {
	languages: ['S01 – Deutsch'],
	dates: ['2025-01-01'],
	schedules: { 'S01 – Deutsch': { '2025-01-01': { morning: [{ location: 'none' }] } } },
};
test('Jahreswechsel ohne implizite Einträge', () => {
	const fresh = newPlan(plan, '2026-12-31', 2, false);
	expect(fresh.dates).toEqual(['2026-12-31', '2027-01-01']);
	expect(fresh.schedules[plan.languages[0]]['2026-12-31']).toEqual({});
});
test('Kopie nach Tagesposition', () => {
	expect(newPlan(plan, '2026-12-31', 2, true).schedules[plan.languages[0]]['2026-12-31']).toEqual({
		morning: [{ location: 'none' }],
	});
});
test('Ungültiger Tag wird abgelehnt', () => {
	expect(
		change.safeParse({
			pin: '123456',
			year: 2025,
			revision: 1,
			action: { type: 'create', start: '2026-02-29', days: 1, copy: false },
		}).success,
	).toBe(false);
});
