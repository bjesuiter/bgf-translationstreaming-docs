import { PlanSelect } from './components/PlanSelect';
import { useEffect, useState } from 'react';

// Apply a saved override before the first paint. CSS follows the OS by default.
export const themeScript = `try {
	const theme = localStorage.getItem('streamplan-theme');
	if (theme === 'light' || theme === 'dark') document.documentElement.dataset.theme = theme;
} catch {}`;

export function ThemeSelect() {
	const [theme, setTheme] = useState('system');
	useEffect(() => {
		setTheme(document.documentElement.dataset.theme ?? 'system');
	}, []);

	function changeTheme(value: string) {
		setTheme(value);
		if (value === 'system') delete document.documentElement.dataset.theme;
		else document.documentElement.dataset.theme = value;

		try {
			if (value === 'system') localStorage.removeItem('streamplan-theme');
			else localStorage.setItem('streamplan-theme', value);
		} catch {
			// With storage blocked, the choice still applies to this page.
		}
	}

	return (
		<PlanSelect
			className="theme-select"
			label="Farbschema"
			value={theme}
			labels={{ system: 'System', light: 'Hell', dark: 'Dunkel' }}
			onChange={changeTheme}
		/>
	);
}
