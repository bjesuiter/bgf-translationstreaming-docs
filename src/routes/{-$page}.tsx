import { ThemeSelect } from '../ThemeSelect';
import { createFileRoute, notFound } from '@tanstack/react-router';
import { createServerFn } from '@tanstack/react-start';
import { queryOptions, useSuspenseQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';
import { z } from 'zod';
import { change, labels as legacyLabels, slots, type Item, type Slot } from '../model';
const fetchPlan = createServerFn()
	.validator(z.number().int().optional())
	.handler(async ({ data }) => (await import('../data.server')).read(data));
const unlock = createServerFn({ method: 'POST' })
	.validator(change.shape.pin)
	.handler(async ({ data }) => (await import('../data.server')).authorize(data));
const save = createServerFn({ method: 'POST' })
	.validator(change)
	.handler(async ({ data }) => (await import('../data.server')).write(data));
function options(page?: string) {
	const year = page && page !== 'admin' ? Number(page.replace('streamplan-', '')) : undefined;
	return queryOptions({
		queryKey: ['plan', year ?? 'latest'],
		queryFn: () => fetchPlan({ data: year }),
		staleTime: 15000,
		refetchInterval: 30000,
	});
}
export const Route = createFileRoute('/{-$page}')({
	loader: async ({ params: { page }, context }) => {
		if (page && !/^(admin|(?:streamplan-)?\d{4})$/.test(page)) throw notFound();
		await context.queryClient.ensureQueryData(options(page));
	},
	component: Schedule,
});
type Action = z.infer<typeof change>['action'];
function Schedule() {
	const { page } = Route.useParams();
	const {
		data: { year, years, plan, revision },
	} = useSuspenseQuery(options(page));
	const [day, setDay] = useState('');
	const [clock, setClock] = useState('');
	useEffect(() => {
		function tick() {
			setClock(new Date().toLocaleString('sv-SE', { timeZone: 'Europe/Berlin' }));
		}
		tick();
		const id = setInterval(tick, 15000);
		return () => clearInterval(id);
	}, []);
	const today = clock.slice(0, 10);
	const date =
		day && plan.dates.includes(day) ? day : plan.dates.includes(today) ? today : plan.dates[0];
	const time = clock.slice(11, 16);
	const [pin, setPin] = useState('');
	const pinDialog = useRef<HTMLDialogElement>(null);
	const login = useMutation({ mutationFn: () => unlock({ data: pin }) });
	function lock() {
		setPin('');
		login.reset();
		setEdit(undefined);
		pinDialog.current?.close();
	}
	const [edit, setEdit] = useState<{ action: Action; year: number; revision: number }>();
	const action = edit?.action;
	const client = useQueryClient();
	const mutation = useMutation({
		mutationFn: async () => {
			if (!edit) return;
			const error = await save({ data: { ...edit, pin } });
			if (error) throw Error(error);
		},
		onSuccess: async () => {
			setEdit(undefined);
			await client.invalidateQueries({ queryKey: ['plan'] });
		},
	});
	function open(action: Action) {
		mutation.reset();
		setEdit({ action, year, revision });
	}
	function patch(action: Action) {
		if (edit) setEdit({ ...edit, action });
	}
	const editing = !!login.data?.editor;
	const labels =
		year === 2026
			? {
					'aula-to-igr': 'Aula zu IGR',
					'igr-to-aula': 'IGR zu Aula',
					'igr-to-igr': 'IGR zu IGR',
					'aula-default': legacyLabels['aula-default'],
					none: legacyLabels.none,
				}
			: legacyLabels;
	const columns = Object.keys(slots) as Slot[];
	const activeSlot =
		today === date ? columns.find((_, i) => time < ['12:00', '17:00', '22:00'][i]) : undefined;
	function slotHeading(slot: Slot) {
		const starts = { morning: '09:00', afternoon: '15:00', evening: '19:30' };
		return (
			<>
				{slots[slot]}
				{slot === activeSlot && <small>{time >= starts[slot] ? 'Jetzt' : 'Als Nächstes'}</small>}
			</>
		);
	}
	return (
		<main>
			<header>
				<b>BGF / ÜBERSETZUNG</b>
				<ThemeSelect />
				{year === years[0] && (
					<button
						className="edit-toggle"
						aria-pressed={editing}
						aria-haspopup={editing ? undefined : 'dialog'}
						onClick={() => (editing ? lock() : pinDialog.current?.showModal())}
					>
						<svg
							width="18"
							height="18"
							viewBox="0 0 24 24"
							fill="none"
							stroke="currentColor"
							strokeWidth="2"
							strokeLinecap="round"
							aria-hidden="true"
						>
							<rect x="4" y="10" width="16" height="11" rx="2" />
							<path d={editing ? 'M8 10V7a4 4 0 0 1 8 0' : 'M8 10V7a4 4 0 0 1 8 0v3'} />
						</svg>
						{editing ? 'Bearbeitung sperren' : 'Bearbeitung entsperren'}
					</button>
				)}
			</header>
			<h1>
				Streamplan <span>{year}</span>
			</h1>
			<nav>
				{years.map((y) => (
					<a key={y} href={'/' + y}>
						{y}
					</a>
				))}{' '}
				· Stand {revision}
			</nav>
			<dialog className="unlock" ref={pinDialog} aria-labelledby="unlock-title" onCancel={lock}>
				<h2 id="unlock-title">Bearbeitung entsperren</h2>
				<form
					onSubmit={(e) => {
						e.preventDefault();
						login.mutate(undefined, {
							onSuccess(result) {
								if (result.editor) pinDialog.current?.close();
								else setPin('');
							},
						});
					}}
				>
					<label>
						Vierstellige PIN{' '}
						<input
							type="password"
							inputMode="numeric"
							autoComplete="off"
							maxLength={4}
							pattern="[0-9]{4}"
							required
							readOnly={login.isPending}
							value={editing ? '' : pin}
							onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
						/>
					</label>

					{login.data?.error && <p role="alert">{login.data.error}</p>}
					{login.error && <p role="alert">Anmeldung fehlgeschlagen. Bitte erneut versuchen.</p>}
					<footer>
						<button type="button" onClick={lock}>
							Abbrechen
						</button>
						<button type="submit" disabled={login.isPending || pin.length !== 4}>
							{login.isPending ? 'Prüfe …' : 'Entsperren'}
						</button>
					</footer>
				</form>
			</dialog>
			{editing && (
				<section>
					<button
						onClick={() =>
							open({
								type: 'create',
								start: year + 1 + plan.dates[0].slice(4),
								days: plan.dates.length,
								copy: false,
							})
						}
					>
						Neue Schulungswoche
					</button>
					<button
						onClick={() =>
							open({
								type: 'language',
								original: '',
								number: Math.min(
									99,
									1 + Math.max(...plan.languages.map((l) => Number(l.slice(1, 3)))),
								),
								name: '',
							})
						}
					>
						Sprache hinzufügen
					</button>
					{revision > 1 && (
						<button onClick={() => open({ type: 'undo' })}>Letzte Änderung zurücknehmen</button>
					)}
					<p>Du bearbeitest das neueste Jahr. Speichern veröffentlicht die Änderung sofort.</p>
				</section>
			)}
			<nav className="days" aria-label="Tag auswählen">
				{plan.dates.map((d) => (
					<button key={d} aria-pressed={d === date} onClick={() => setDay(d)}>
						{new Date(d).toLocaleDateString('de-DE', {
							weekday: 'short',
							day: 'numeric',
							month: 'short',
							timeZone: 'UTC',
						})}
					</button>
				))}
			</nav>
			<div className="scroll">
				<table className={year === 2026 ? 'plan-2026' : undefined}>
					<thead>
						<tr>
							<th scope="col">Sprache</th>
							{columns.map((slot) => (
								<th
									scope="col"
									key={slot}
									className={slot === activeSlot ? 'active-slot' : undefined}
								>
									{slotHeading(slot)}
								</th>
							))}
						</tr>
					</thead>
					<tbody>
						{plan.languages.map((l) => (
							<tr key={l}>
								<th scope="row">
									{editing ? (
										<button
											onClick={() =>
												open({
													type: 'language',
													original: l,
													number: Number(l.slice(1, 3)),
													name: l.slice(6),
												})
											}
										>
											{l}
										</button>
									) : (
										<>
											<small>{l.slice(0, 3)}</small> {l.slice(6)}
										</>
									)}
								</th>
								{columns.map((slot) => {
									const items = plan.schedules[l]?.[date]?.[slot] ?? [];
									const content = items.length
										? items.map((item, i) => (
												<div key={i} className={item.location}>
													{year === 2026 && item.location === 'igr-to-aula' && (
														<small className="special">Sondermodus</small>
													)}
													{labels[item.location]}
													{item.note && <small>{item.note}</small>}
												</div>
											))
										: '–';
									return (
										<td key={slot} className={slot === activeSlot ? 'active-slot' : undefined}>
											<b className="slot-label" aria-hidden="true">
												{slotHeading(slot)}
											</b>
											{editing ? (
												<button
													aria-label={l + ' ' + slots[slot]}
													onClick={() => open({ type: 'cell', language: l, date, slot, items })}
												>
													{content}
												</button>
											) : (
												content
											)}
										</td>
									);
								})}
							</tr>
						))}
					</tbody>
				</table>
			</div>
			{action && (
				<dialog
					ref={(el) => {
						if (el && !el.open) el.showModal();
					}}
					onCancel={() => setEdit(undefined)}
				>
					<form
						onSubmit={(e) => {
							e.preventDefault();
							mutation.mutate();
						}}
					>
						{action.type === 'cell' ? (
							<>
								<h2>{action.language}</h2>
								<p>
									{action.date} · {slots[action.slot]}
								</p>
								{action.items.map((item, i) => {
									function update(value: Item) {
										if (action?.type === 'cell')
											patch({
												...action,
												items: action.items.map((x, j) => (i === j ? value : x)),
											});
									}
									return (
										<fieldset key={i}>
											<select
												aria-label="Übertragungsweg"
												value={item.location}
												onChange={(e) =>
													update({ ...item, location: e.target.value as Item['location'] })
												}
											>
												{Object.entries(labels).map(([v, label]) => (
													<option key={v} value={v}>
														{label}
													</option>
												))}
											</select>
											<textarea
												placeholder="Uhrzeit oder Hinweis"
												maxLength={500}
												value={item.note ?? ''}
												onChange={(e) => update({ ...item, note: e.target.value })}
											/>
											<button
												type="button"
												onClick={() =>
													patch({ ...action, items: action.items.filter((_, j) => i !== j) })
												}
											>
												Entfernen
											</button>
										</fieldset>
									);
								})}
								<button
									type="button"
									disabled={action.items.length >= 12}
									onClick={() =>
										patch({
											...action,
											items: [
												...action.items,
												{ location: year === 2026 ? 'aula-to-igr' : 'igr-to-igr' },
											],
										})
									}
								>
									+ Eintrag
								</button>
							</>
						) : action.type === 'language' ? (
							<>
								<h2>Sprache und Stream</h2>
								<label>
									Streamnummer{' '}
									<input
										type="number"
										min="1"
										max="99"
										required
										value={action.number}
										onChange={(e) => patch({ ...action, number: Number(e.target.value) })}
									/>
								</label>
								<label>
									Sprache{' '}
									<input
										required
										maxLength={70}
										value={action.name}
										onChange={(e) => patch({ ...action, name: e.target.value })}
									/>
								</label>
							</>
						) : action.type === 'create' ? (
							<>
								<h2>Neue Schulungswoche</h2>
								<label>
									Beginn{' '}
									<input
										required
										type="date"
										value={action.start}
										onChange={(e) => patch({ ...action, start: e.target.value })}
									/>
								</label>
								<label>
									Tage{' '}
									<input
										required
										type="number"
										min="1"
										max="31"
										value={action.days}
										onChange={(e) => patch({ ...action, days: Number(e.target.value) })}
									/>
								</label>
								<label>
									<input
										type="checkbox"
										checked={action.copy}
										onChange={(e) => patch({ ...action, copy: e.target.checked })}
									/>{' '}
									Einträge und Hinweise tageweise kopieren
								</label>
								<p>Das neueste Jahr erscheint sofort auf der Startseite.</p>
							</>
						) : (
							<h2>Vorherigen Stand wiederherstellen?</h2>
						)}

						{mutation.error && <p role="alert">{mutation.error.message}</p>}
						<footer>
							<button type="button" onClick={() => setEdit(undefined)}>
								Abbrechen
							</button>
							<button disabled={mutation.isPending} aria-pressed="true">
								Veröffentlichen
							</button>
						</footer>
					</form>
				</dialog>
			)}
		</main>
	);
}
