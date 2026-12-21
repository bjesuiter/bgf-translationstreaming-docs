import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const browser = await chromium.launch({ executablePath: process.env.CHROME });
try {
	const page = await browser.newPage({ baseURL: process.env.BASE_URL ?? 'http://localhost:5127' });
	page.setDefaultTimeout(8000);
	await page.clock.install();
	const isServerCall = (request) => new URL(request.url()).pathname.startsWith('/_serverFn/');
	const requests = [];
	page.on('request', (request) => {
		if (isServerCall(request)) requests.push(request);
	});
	const response = await page.goto('/', { waitUntil: 'networkidle' });
	assert.equal(response.status(), 200);
	const html = await response.text();
	assert.match(html, /<tbody>.*?<td[ >]/s, 'Streamplan fehlt im Server-HTML');
	assert.ok(html.includes('["plan","latest"]'), 'Query-Cache fehlt im Server-HTML');

	// Check interactivity before counting requests, so a failed hydration cannot pass.
	await page.getByRole('button', { name: 'Bearbeitung entsperren' }).click();
	await page.getByRole('dialog').waitFor();
	await page.keyboard.press('Escape');
	assert.equal(requests.length, 0, 'Doppelter Abruf beim Hydrieren');

	const refresh = page.waitForResponse((response) => isServerCall(response.request()));
	await page.clock.fastForward(30_000);
	assert.ok((await refresh).ok());
	assert.equal(requests.length, 1, 'Genau ein Abruf nach 30 Sekunden erwartet');
	console.log('SSR, Hydrierung und automatische Aktualisierung OK');
} finally {
	await browser.close();
}
