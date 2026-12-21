import { Select } from '@base-ui/react/select';
import { ThemeIcon, type Theme } from './ThemeIcon';
import { useEffect, useState } from 'react';

const themes = { system: 'System', light: 'Hell', dark: 'Dunkel' };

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

	function changeTheme(value: Theme | null) {
		if (!value) return;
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
		<Select.Root<Theme> value={theme} items={themes} onValueChange={changeTheme}>
			<Select.Trigger className="theme-select" aria-label="Farbschema">
				<ThemeIcon theme={theme} />
				<Select.Value />
				<Select.Icon aria-hidden="true">
					<svg
						width="14"
						height="14"
						viewBox="0 0 16 16"
						fill="none"
						stroke="currentColor"
						strokeWidth="1.75"
					>
						<path d="m3 6 5 5 5-5" />
					</svg>
				</Select.Icon>
			</Select.Trigger>
			<Select.Portal>
				<Select.Positioner align="end" sideOffset={6} alignItemWithTrigger={false}>
					<Select.Popup className="theme-menu">
						{(Object.keys(themes) as Theme[]).map((value) => (
							<Select.Item key={value} value={value} className="theme-option">
								<ThemeIcon theme={value} />
								<Select.ItemText>{themes[value]}</Select.ItemText>
								<Select.ItemIndicator className="theme-check" aria-hidden="true">
									✓
								</Select.ItemIndicator>
							</Select.Item>
						))}
					</Select.Popup>
				</Select.Positioner>
			</Select.Portal>
		</Select.Root>
	);
}
