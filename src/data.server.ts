import { getRequestHeader } from '@tanstack/react-start/server';
import { env } from 'cloudflare:workers';
import { drizzle } from 'drizzle-orm/d1';
import { sql } from 'drizzle-orm';
import { newPlan, type Plan, type change } from './model';
import type { z } from 'zod';
const bindings = env as unknown as { DB: D1Database; EDITORS?: string };
const db = () => drizzle(bindings.DB);
export async function read(year?: number) {
	const years = (
		await db().all<{ year: number }>(sql`SELECT DISTINCT year FROM plans ORDER BY year DESC`)
	).map((r) => r.year);
	const selected = year ?? years[0];
	const row = await db().get<{ revision: number; data: string }>(
		sql`SELECT revision,data FROM plans WHERE year=${selected} ORDER BY revision DESC LIMIT 1`,
	);
	if (!row) throw Error('Plan fehlt');
	return { year: selected, years, revision: row.revision, plan: JSON.parse(row.data) as Plan };
}
export async function authorize(pin: string) {
	const ip = getRequestHeader('cf-connecting-ip') ?? 'local';
	const database = db();
	await database.run(sql`DELETE FROM pin_attempts WHERE expires<=unixepoch()`);
	const attempt = await database.get<{ attempts: number }>(sql`
INSERT INTO pin_attempts VALUES(${ip},unixepoch()+300,1)
ON CONFLICT(ip) DO UPDATE SET attempts=attempts+1 WHERE attempts<5
RETURNING attempts`);
	if (!attempt) return { error: 'Zu viele Versuche. Bitte in fünf Minuten erneut versuchen.' };
	const editors = Object.entries(JSON.parse(bindings.EDITORS ?? '{}')).filter(([, v]) => v === pin);
	if (editors.length !== 1 || !editors[0][0]) return { error: 'PIN ungültig.' };
	await database.run(sql`DELETE FROM pin_attempts WHERE ip=${ip}`);
	return { editor: editors[0][0] };
}
export async function write({ year, revision, pin, action }: z.infer<typeof change>) {
	const { editor, error } = await authorize(pin);
	if (!editor) return error ?? 'PIN ungültig.';
	const current = await read(year);
	const conflict = 'Der Plan wurde inzwischen geändert. Bitte neu laden.';
	if (current.revision !== revision) return conflict;
	let plan = current.plan;
	let next = revision + 1;
	if (action.type === 'cell') {
		const { language, date, slot, items } = action;
		if (!plan.languages.includes(language) || !plan.dates.includes(date)) return 'Ungültiges Feld.';
		const day = (plan.schedules[language][date] ??= {});
		if (items.length) day[slot] = items;
		else delete day[slot];
	} else if (action.type === 'language') {
		const { original, number, name } = action;
		if (original && !plan.languages.includes(original)) return 'Unbekannte Sprache.';
		const id = 'S' + String(number).padStart(2, '0');
		if (plan.languages.some((l) => l !== original && l.startsWith(id + ' ')))
			return 'Streamnummer bereits vergeben.';
		const label = id + ' – ' + name;
		const entries = original ? plan.schedules[original] : {};
		if (original) delete plan.schedules[original];
		plan.schedules[label] = entries;
		plan.languages = [...plan.languages.filter((l) => l !== original), label].sort();
	} else if (action.type === 'create') {
		year = Number(action.start.slice(0, 4));
		if (year < 2000 || year > 2100 || current.years.includes(year))
			return 'Bitte ein freies Jahr zwischen 2000 und 2100 wählen.';
		plan = newPlan(plan, action.start, action.days, action.copy);
		next = 1;
	} else {
		const old = await db().get<{ data: string }>(
			sql`SELECT data FROM plans WHERE year=${year} AND revision=${revision - 1}`,
		);
		if (!old) return 'Keine frühere Version vorhanden.';
		plan = JSON.parse(old.data);
	}
	const result = await db().run(
		sql`INSERT INTO plans VALUES(${year},${next},${JSON.stringify(plan)},${editor}) ON CONFLICT DO NOTHING`,
	);
	return result.meta.changes ? null : conflict;
}
