import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const browser = await chromium.launch({ executablePath: process.env.CHROME });
try {
	const page = await browser.newPage({
		colorScheme: 'light',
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
	assert.equal(await theme.inputValue(), 'system');
	const light = await background();
	await page.emulateMedia({ colorScheme: 'dark' });
	const dark = await background();
	assert.notEqual(light, dark);
	await theme.selectOption('light');
	assert.equal(await background(), light);
	await page.reload({ waitUntil: 'networkidle' });
	assert.equal(await theme.inputValue(), 'light');
	assert.equal(await background(), light);
	await page.emulateMedia({ colorScheme: 'light' });
	await theme.selectOption('dark');
	assert.equal(await background(), dark);
	for (const width of [300, 320, 375, 414, 600, 768, 1024, 1440]) await checkWidth(width);
	await checkWidth(300);
	await page.getByRole('button', { name: 'Bearbeitung entsperren' }).click();
	await page.getByRole('dialog').waitFor();
	await checkWidth(300);
	await page.keyboard.press('Escape');
	await theme.selectOption('system');
	assert.equal(await background(), light);
	await page.goto('http://localhost:5127/2025', { waitUntil: 'networkidle' });
	assert.equal(await theme.inputValue(), 'system');
	await checkWidth(300);
	assert.deepEqual(errors, []);
	console.log('Farbschema und Layout OK');
} finally {
	await browser.close();
}
