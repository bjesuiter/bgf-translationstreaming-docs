import { chromium } from 'playwright';
import { parseEnv } from 'node:util';
import { readFileSync } from 'node:fs';
const code = parseEnv(readFileSync('.dev.vars', 'utf8')).EDITOR_PIN;
const browser = await chromium.launch({ executablePath: process.env.CHROME });
try {
	const page = await browser.newPage();
	page.setDefaultTimeout(4000);
	page.on('pageerror', (e) => console.log(e.message.slice(0, 200)));
	await page.goto('http://localhost:5127/admin', { waitUntil: 'networkidle' });
	const click = (text) => page.getByText(text, { exact: true }).first().click();
	const input = page.locator('input[type=password]');
	const cell = page.locator('td button').first();
	await input.fill(code === '0000' ? '1111' : '0000');
	await click('Freischalten');
	await page.getByText('PIN ungültig.').waitFor();
	await input.fill(code);
	await click('Freischalten');
	const other = await browser.newPage();
	await other.goto('http://localhost:5127/admin', { waitUntil: 'networkidle' });
	await other.locator('input[type=password]').fill(code);
	await other.getByText('Freischalten').click();
	await other.locator('td button').first().click();
	await cell.click();
	await page.locator('textarea').first().fill('Testhinweis');
	await click('Veröffentlichen');
	await cell.getByText('Testhinweis').waitFor();
	await other.getByText('Veröffentlichen', { exact: true }).click();
	await other.getByText(/inzwischen geändert/).waitFor();
	await click('Letzte Änderung zurücknehmen');
	await click('Veröffentlichen');
	await cell.getByText('Testhinweis').waitFor({ state: 'hidden' });
	await click('Sperren');
	await input.waitFor();
	if ((await input.inputValue()) || (await cell.count())) throw Error('Sperren fehlgeschlagen');
	console.log('OK');
} finally {
	await browser.close();
}
