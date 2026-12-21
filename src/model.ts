import { z } from 'zod';
export const labels = {
	'igr-to-igr': 'von IGR für IGR',
	'aula-to-igr': 'von Aula für IGR',
	'igr-to-aula': 'von IGR für Aula',
	'aula-default': 'von Aula, bis Meldung',
	none: 'Kein Stream',
};
export const slots = { morning: 'Vormittag', afternoon: 'Nachmittag', evening: 'Abend' };
export type Slot = keyof typeof slots;
const item = z.object({ location: z.enum(labelsKeys()), note: z.string().max(500).optional() });
function labelsKeys() {
	return Object.keys(labels) as (keyof typeof labels)[];
}
export type Item = z.infer<typeof item>;
export interface Plan {
	languages: string[];
	dates: string[];
	schedules: Record<string, Record<string, Partial<Record<Slot, Item[]>>>>;
}
export const change = z.object({
	year: z.number().int().min(2000).max(2100),
	revision: z.number().int().positive(),
	pin: z.string().regex(/^\d{4}$/),
	action: z.discriminatedUnion('type', [
		z.object({
			type: z.literal('cell'),
			language: z.string(),
			date: z.iso.date(),
			slot: z.enum(['morning', 'afternoon', 'evening']),
			items: z.array(item).max(12),
		}),
		z.object({
			type: z.literal('create'),
			start: z.iso.date(),
			days: z.number().int().min(1).max(31),
			copy: z.boolean(),
		}),
		z.object({
			type: z.literal('language'),
			original: z.string(),
			number: z.number().int().min(1).max(99),
			name: z.string().trim().min(1).max(70),
		}),
		z.object({ type: z.literal('undo') }),
	]),
});
export function newPlan(plan: Plan, start: string, days: number, copy: boolean): Plan {
	const dates = Array.from({ length: days }, (_, i) =>
		new Date(Date.parse(start) + 86400000 * i).toISOString().slice(0, 10),
	);
	return {
		languages: plan.languages,
		dates,
		schedules: Object.fromEntries(
			plan.languages.map((l) => [
				l,
				Object.fromEntries(
					dates.map((date, i) => [date, copy ? (plan.schedules[l]?.[plan.dates[i]] ?? {}) : {}]),
				),
			]),
		),
	};
}
