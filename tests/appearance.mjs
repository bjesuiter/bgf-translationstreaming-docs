import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const browser = await chromium.launch({ executablePath: process.env.CHROME });
try {
	const page = await browser.newPage({
		colorScheme: 'light',
		hasTouch: true,
		viewport: { width: 300, height: 640 },
	});
	page.setDefaultTimeout(5000);
	const errors = [];
	page.on('pageerror', (error) => errors.push(error.message));
	page.on('console', (message) => {
		if (message.type() === 'error') errors.push(message.text());
	});
	const theme = page.getByRole('combobox', { name: 'Farbschema' });
	const background = () =>
		page.locator('body').evaluate((el) => getComputedStyle(el).backgroundColor);
	const checkWidth = async (width) => {
		await page.setViewportSize({ width, height: 640 });
		const overflow = await page.evaluate(() => {
			const elements = document.querySelectorAll(
				'html, header, nav, .scroll, dialog[open], button, td, th',
			);
			return [...elements]
				.filter((el) => el.scrollWidth > el.clientWidth + 1)
				.map((el) => el.tagName);
		});
		assert.deepEqual(overflow, [], 'Überlauf bei ' + width + ' px');
	};

	await page.goto('http://localhost:5127/', { waitUntil: 'networkidle' });
	assert.equal(await theme.innerText(), 'System');
	const light = await background();
	await page.emulateMedia({ colorScheme: 'dark' });
	const dark = await background();
	assert.notEqual(light, dark);
	await theme.tap();
	const list = page.getByRole('listbox');
	await list.waitFor();
	assert.equal(await theme.locator('svg.lucide-monitor').count(), 1);
	assert.equal(await list.locator('svg:is(.lucide-monitor, .lucide-sun, .lucide-moon)').count(), 3);
	const bounds = await list.boundingBox();
	assert.ok(bounds.x >= 0 && bounds.x + bounds.width <= 300);
	await page.getByRole('option', { name: 'Hell' }).tap();
	assert.equal(await background(), light);
	await page.reload({ waitUntil: 'networkidle' });
	assert.equal(await theme.innerText(), 'Hell');
	assert.equal(await theme.locator('svg.lucide-sun').count(), 1);
	assert.equal(await background(), light);
	await page.emulateMedia({ colorScheme: 'light' });
	await theme.press('Enter');
	await list.waitFor();
	await page.locator('[role=option]:focus').waitFor();
	await page.keyboard.press('End');
	await page.locator('[data-highlighted]').filter({ hasText: 'Dunkel' }).waitFor();
	await page.keyboard.press('Enter');
	assert.equal(await background(), dark);
	assert.equal(await theme.locator('svg.lucide-moon').count(), 1);
	for (const width of [300, 320, 375, 414, 600, 768, 1024, 1440]) await checkWidth(width);
	await checkWidth(300);
	await page.getByRole('button', { name: 'Bearbeitung entsperren' }).click();
	await page.getByRole('dialog').waitFor();
	await checkWidth(300);
	await page.keyboard.press('Escape');
	await theme.click();
	await page.getByRole('option', { name: 'System' }).click();
	assert.equal(await background(), light);
	await page.goto('http://localhost:5127/2025', { waitUntil: 'networkidle' });
	assert.equal(await theme.innerText(), 'System');
	await checkWidth(300);
	assert.deepEqual(errors, []);
	console.log('Farbschema und Layout OK');
} finally {
	await browser.close();
}
