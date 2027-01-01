import type { NavStop } from '#lib/types.js';

export const NAV_STOPS: NavStop[] = [
	{
		id: 'base-camp',
		label: '01 · Base Camp',
		x: 44,
		y: 24,
		icon: `<path d="M12 3 3 19h18L12 3Zm0 7.5 3.5 8.5h-7L12 10.5Z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>`
	},
	{
		id: 'skills',
		label: '02 · Stack Map',
		x: 28,
		y: 94,
		icon: `<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2V6Zm6-2v14m6-12v14" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>`
	},
	{
		id: 'projects',
		label: '03 · Projects',
		x: 60,
		y: 164,
		icon: `<path d="M2 5h7a3 3 0 0 1 3 3v12a2.5 2.5 0 0 0-2.5-2.5H2V5Zm20 0h-7a3 3 0 0 0-3 3v12a2.5 2.5 0 0 1 2.5-2.5H22V5Z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>`
	},
	{
		id: 'experience',
		label: '04 · Experience',
		x: 28,
		y: 234,
		icon: `<path d="M5 21V4m0 0h11l-2.5 4L16 12H5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>`
	},
	{
		id: 'activity',
		label: '05 · Activity',
		x: 60,
		y: 304,
		icon: `<circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M12 7v5l3.5 2" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>`
	},
	{
		id: 'endorsements',
		label: '06 · Endorsements',
		x: 28,
		y: 374,
		icon: `<path d="M4 5h16v11H8l-4 4V5Z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M8 9.5h8M8 12.5h5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>`
	},
	{
		id: 'contact',
		label: '07 · Contact',
		x: 44,
		y: 444,
		icon: `<rect x="3" y="5" width="18" height="14" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="m3 7 9 6 9-6" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>`
	}
];

export const TRAIL_PATH_D =
	'M 44 24 C 44 50, 28 60, 28 94 C 28 128, 60 138, 60 164 C 60 190, 28 200, 28 234 C 28 268, 60 278, 60 304 C 60 330, 28 340, 28 374 C 28 408, 44 418, 44 444';
