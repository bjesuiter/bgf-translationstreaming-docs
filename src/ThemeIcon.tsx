const icons = {
	system: (
		<>
			<rect x="2.5" y="4" width="19" height="13" rx="2" />
			<path d="M12 17v3.5M8 20.5h8" />
		</>
	),
	light: (
		<>
			<circle cx="12" cy="12" r="4" />
			<path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5" />
		</>
	),
	dark: <path d="M20.8 14.2A9 9 0 0 1 9.8 3.2a9 9 0 1 0 11 11Z" />,
};

export type Theme = keyof typeof icons;

export function ThemeIcon({ theme }: { theme: Theme }) {
	return (
		<svg
			aria-hidden="true"
			width="18"
			height="18"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth="1.8"
			strokeLinecap="round"
			strokeLinejoin="round"
		>
			{icons[theme]}
		</svg>
	);
}
