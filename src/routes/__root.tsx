import { createRootRouteWithContext, HeadContent, Outlet, Scripts } from '@tanstack/react-router';
import type { QueryClient } from '@tanstack/react-query';
import { themeScript } from '../ThemeSelect';
import '../style.css';
import '../layout.css';
export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
	component: () => (
		<html lang="de" suppressHydrationWarning>
			<head>
				<meta charSet="utf-8" />
				<meta name="viewport" content="width=device-width, initial-scale=1" />
				<title>BGF · Streamplan</title>
				<link rel="icon" href="/favicon.svg" type="image/svg+xml" />
				<script dangerouslySetInnerHTML={{ __html: themeScript }} />
				<HeadContent />
			</head>
			<body>
				<Outlet />
				<Scripts />
			</body>
		</html>
	),
});
