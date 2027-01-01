import type { LandmarkKind } from '#lib/types.js';

export const TOOL_ICONS: Record<string, string> = {
	react: `<circle cx="12" cy="12" r="2.2"/><ellipse cx="12" cy="12" rx="9" ry="3.8"/><ellipse cx="12" cy="12" rx="9" ry="3.8" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="9" ry="3.8" transform="rotate(120 12 12)"/>`,
	next: `<circle cx="12" cy="12" r="9"/><path d="M9 16V8l7 9M15 8v4"/>`,
	svelte: `<path d="M16.5 6.8a3.8 3.8 0 0 0-5.1-1.3L7.2 8.2a3.8 3.8 0 0 0 .5 6.7M7.5 17.2a3.8 3.8 0 0 0 5.1 1.3l4.2-2.7a3.8 3.8 0 0 0-.5-6.7"/><path d="M10.2 10.6c-1.2.8-1.1 2.7.3 3.3l3 1.2c1.4.6 1.5 2.5.3 3.3"/>`,
	redux: `<circle cx="12" cy="12" r="2"/><circle cx="7.5" cy="15.5" r="1.4"/><circle cx="16.5" cy="15.5" r="1.4"/><circle cx="12" cy="6.5" r="1.4"/><path d="M12 6.5c4.5 1.8 6.8 5.2 4.5 9M7.5 15.5c2.2 3.2 6.8 3.2 9 0M12 6.5C7.5 8.3 5.2 11.7 7.5 15.5"/>`,
	ts: `<rect x="3.5" y="3.5" width="17" height="17" rx="2"/><path d="M8 9.5h4.5M10.25 9.5V16M15.5 11.2c-.8-.6-2-.4-2.2.4-.2.8.6 1.1 1.4 1.4.8.3 1.4.7 1.2 1.6-.2.9-1.5 1.1-2.5.5"/>`,
	js: `<rect x="3.5" y="3.5" width="17" height="17" rx="2"/><path d="M10.5 9.5v5a1.5 1.5 0 0 1-3 0M16 11.2c-.7-.6-1.9-.4-2.1.4-.2.8.6 1.1 1.4 1.4.8.3 1.3.7 1.1 1.6-.2.9-1.5 1.1-2.4.5"/>`,
	tw: `<path d="M4 10c1.3-2.7 3-4 5-4 3 0 3.3 2.5 5 3 1.2.3 2.2-.2 3-1.5-1.3 2.7-3 4-5 4-3 0-3.3-2.5-5-3-1.2-.3-2.2.2-3 1.5Zm0 6c1.3-2.7 3-4 5-4 3 0 3.3 2.5 5 3 1.2.3 2.2-.2 3-1.5-1.3 2.7-3 4-5 4-3 0-3.3-2.5-5-3-1.2-.3-2.2.2-3 1.5Z"/>`,
	bootstrap: `<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M9 8h4a2 2 0 0 1 0 4H9zm0 4h4.5a2 2 0 0 1 0 4H9z"/>`,
	html: `<path d="M4.5 4h15l-1.4 13.5L12 20l-6.1-2.5L4.5 4Z"/><path d="M8.5 8.5h7l-.3 3H9l.2 2.5L12 15l2.8-1 .2-1.8"/>`,
	node: `<path d="M12 2.5 20.5 7.4v9.2L12 21.5 3.5 16.6V7.4L12 2.5Z"/>`,
	api: `<path d="M8 8 4 12l4 4m8-8 4 4-4 4m-3-10-2 12"/>`,
	nestjs: `<path d="M12 3.5c3.2 0 5.5 1.8 6.4 4.8-1.4-.6-2.8-.6-4.2.2 1.2 1.8 1.5 4.2.4 6.5-1.4 2.8-4.5 4.6-8.1 4.2 1.6-1.4 2.4-3.2 2.1-5.1-2-.2-3.5-1.6-3.9-3.6 1.5.2 2.8-.2 3.8-1.3-.3-2.8 1-5.7 3.5-5.7Z"/>`,
	socket: `<circle cx="12" cy="12" r="9"/><path d="m13 7-4 6h4l-2 4 4-6h-4l2-4Z"/>`,
	firebase: `<path d="M6.5 18 8.2 5.2l3.3 5.6L14.8 4l2.7 14L12 21l-5.5-3Z"/>`,
	lock: `<rect x="5" y="11" width="14" height="9" rx="1.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>`,
	card: `<rect x="3" y="6" width="18" height="12" rx="1.5"/><path d="M3 10h18"/>`,
	db: `<ellipse cx="12" cy="5.5" rx="7.5" ry="2.8"/><path d="M4.5 5.5v13c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8v-13M4.5 12c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8"/>`,
	postgres: `<path d="M12 4.5c4 0 7 2.4 7 5.8 0 3.2-2.2 5.6-5.2 6v3.2M12 4.5c-4 0-7 2.4-7 5.8 0 3.2 2.2 5.6 5.2 6v3.2"/><circle cx="9.8" cy="10" r="1"/><circle cx="14.2" cy="10" r="1"/><path d="M9.5 13.5c1.5.9 3.5.9 5 0"/>`,
	supabase: `<path d="M13 3.5 5 13.5h6.5L11 20.5l8-10h-6.5L13 3.5Z"/>`,
	prisma: `<path d="M11.6 3.5 4.2 16.8l5.6 3.7L19.8 17 11.6 3.5Z"/><path d="M11.6 3.5 9.8 20.5"/>`,
	docker: `<path d="M4 13.5h15.5c-.6 4-3.6 6-8 6-4.5 0-7.3-2-7.5-6Z"/><rect x="6.5" y="10" width="2.8" height="2.6"/><rect x="10" y="10" width="2.8" height="2.6"/><rect x="13.5" y="10" width="2.8" height="2.6"/><rect x="10" y="6.8" width="2.8" height="2.6"/>`,
	coolify: `<path d="M6.8 18h10.8a3.8 3.8 0 0 0 .6-7.5 5.4 5.4 0 0 0-10.3-1.6A4.2 4.2 0 0 0 6.8 18Z"/><path d="M12 10.5v5m-2.5-2.5h5"/>`,
	layers: `<path d="M12 3 3 8l9 5 9-5-9-5ZM3 12l9 5 9-5M3 16l9 5 9-5"/>`,
	bolt: `<path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z"/>`,
	git: `<circle cx="6" cy="6" r="2.2"/><circle cx="18" cy="6" r="2.2"/><circle cx="6" cy="18" r="2.2"/><path d="M6 8.2v7.6M18 8.2c0 4-6 3-12 7"/>`,
	cloud: `<path d="M6.5 18a4.5 4.5 0 0 1-.8-8.9A5.5 5.5 0 0 1 16.4 8a4 4 0 0 1 .6 10H6.5Z"/>`,
	figma: `<path d="M9 3h3v6H9a3 3 0 0 1 0-6Zm3 0h3a3 3 0 0 1 0 6h-3V3Zm0 6h3a3 3 0 0 1 0 6h-3V9Zm-3 0h3v6H9a3 3 0 0 1 0-6Zm0 6h3v3a3 3 0 1 1-3-3Z"/>`,
	postman: `<circle cx="12" cy="12" r="9"/><path d="m14.8 7.6-5.2 5.2 2.4 2.4 2.8-7.6Z"/>`,
	vscode: `<path d="m16.5 3.5 3.5 1.8v13.4l-3.5 1.8-9-7.8-3.5 2.7-1.5-1.2 2.8-2.2-2.8-2.2 1.5-1.2 3.5 2.7 9-7.8Z"/><path d="M16.5 3.5v17"/>`,
	npm: `<rect x="3.5" y="7.5" width="17" height="9" rx="1"/><path d="M7.5 16.5v-5h2v5m2.5-5v5h2v-5m-6.5 0h2m2.5 0h2.5"/>`,
	wordpress: `<circle cx="12" cy="12" r="9"/><path d="m6.2 9.2 3.2 8.2 2.6-7.2 2.6 7.2 3.2-8.2"/>`,
	shopify: `<path d="M6.5 8 5.2 19.5 18.8 19l-1.3-11H6.5Z"/><path d="M9.2 8a2.8 2.8 0 0 1 5.6 0"/><path d="M13 12c-.8-.6-2.2-.4-2.3.6-.1.9.9 1.1 1.6 1.5.7.4 1.1 1 .7 1.9-.5.9-1.9.9-2.8.2"/>`
};

export const LANDMARK_SVGS: Record<LandmarkKind, string> = {
	tent: `<path d="M-20 12 L-2 -14 L16 12 Z" fill="var(--surface)" stroke="var(--ink)" stroke-width="1.4" stroke-linejoin="round"/>
		<path d="M-2 -14 L4 12 M-2 2 L3 12 H-7 Z" fill="var(--accent-tint)" stroke="var(--ink)" stroke-width="1.1"/>
		<line x1="18" y1="12" x2="18" y2="-16" stroke="var(--ink)" stroke-width="1.2"/>
		<path d="M18 -16 L30 -11 L18 -6 Z" fill="var(--accent)" stroke="var(--ink)" stroke-width="0.9"/>`,
	cairn: `<ellipse cx="-2" cy="10" rx="14" ry="4.5" fill="var(--surface)" stroke="var(--ink)" stroke-width="1.2"/>
		<ellipse cx="-2" cy="4.5" rx="10" ry="3.8" fill="var(--surface-2)" stroke="var(--ink)" stroke-width="1.2"/>
		<ellipse cx="-2" cy="-1.5" rx="7" ry="3" fill="var(--surface)" stroke="var(--ink)" stroke-width="1.2"/>
		<circle cx="-2" cy="-9.5" r="3.8" fill="var(--surface)" stroke="var(--ink)" stroke-width="1.1"/>
		<line x1="16" y1="12" x2="16" y2="-16" stroke="var(--ink)" stroke-width="1.2"/>
		<path d="M16 -16 L28 -11 L16 -6 Z" fill="var(--brass)" stroke="var(--ink)" stroke-width="0.9"/>`,
	tower: `<path d="M-12 12 L-7 -10 H7 L12 12" fill="none" stroke="var(--ink)" stroke-width="1.3"/>
		<line x1="-10" y1="2" x2="10" y2="2" stroke="var(--ink)" stroke-width="1"/>
		<line x1="-8.5" y1="-4" x2="8.5" y2="-4" stroke="var(--ink)" stroke-width="1"/>
		<line x1="-9" y1="12" x2="8" y2="-4" stroke="var(--ink)" stroke-width="0.9" opacity="0.7"/>
		<line x1="9" y1="12" x2="-8" y2="-4" stroke="var(--ink)" stroke-width="0.9" opacity="0.7"/>
		<rect x="-11" y="-18" width="22" height="8" rx="1" fill="var(--surface)" stroke="var(--ink)" stroke-width="1.2"/>
		<path d="M-14 -18 L0 -26 L14 -18 Z" fill="var(--accent-tint)" stroke="var(--ink)" stroke-width="1.2" stroke-linejoin="round"/>
		<line x1="18" y1="12" x2="18" y2="-12" stroke="var(--ink)" stroke-width="1.2"/>
		<path d="M18 -12 L29 -7 L18 -2 Z" fill="var(--accent)" stroke="var(--ink)" stroke-width="0.9"/>`
};
