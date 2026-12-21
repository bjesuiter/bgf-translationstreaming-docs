import { Monitor, Moon, Sun } from 'lucide-react';
import { PlanSelect } from './components/PlanSelect';
import { useEffect, useState } from 'react';

const icons = {
	system: <Monitor className="theme-icon" size={16} aria-hidden="true" />,
	light: <Sun className="theme-icon" size={16} aria-hidden="true" />,
	dark: <Moon className="theme-icon" size={16} aria-hidden="true" />,
};
type Theme = keyof typeof icons;

// Apply a saved override before the first paint. CSS follows the OS by default.
export const themeScript = `try {
	const theme = localStorage.getItem('streamplan-theme');
	if (theme === 'light' || theme === 'dark') document.documentElement.dataset.theme = theme;
} catch {}`;

export function ThemeSelect() {
	const [theme, setTheme] = useState<Theme>('system');
	useEffect(() => {
		const saved = document.documentElement.dataset.theme;
		if (saved === 'light' || saved === 'dark') setTheme(saved);
	}, []);

	function changeTheme(value: Theme) {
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
			icons={icons}
			labels={{ system: 'System', light: 'Hell', dark: 'Dunkel' }}
			onChange={changeTheme}
		/>
	);
}
