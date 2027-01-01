import type { ActivityYearData } from '#lib/types.js';

export const MONTHS = [
	'JAN',
	'FEB',
	'MAR',
	'APR',
	'MAY',
	'JUN',
	'JUL',
	'AUG',
	'SEP',
	'OCT',
	'NOV',
	'DEC'
] as const;

export const ACTIVITY_DATA: Record<number, ActivityYearData> = {
	2026: {
		total: 842,
		longestStreak: '34 Days',
		currentStreak: '12 Days',
		mostActiveDay: 'Wednesday',
		topLanguage: 'TypeScript / JS',
		publicRepos: '24',
		languages: [
			{ name: 'TypeScript', pct: 46, color: 'var(--accent)' },
			{ name: 'JavaScript', pct: 32, color: 'var(--brass)' },
			{ name: 'CSS / HTML', pct: 14, color: 'var(--terracotta)' },
			{ name: 'Other', pct: 8, color: 'var(--sand)' }
		],
		weeks: [
			8, 12, 14, 9, 16, 21, 18, 11, 15, 24, 19, 13, 28, 32, 22, 14, 17, 12, 19, 15, 10, 14, 22, 26,
			18, 12, 16, 29, 34, 25, 19, 13, 11, 17, 21, 15, 23, 27, 19, 14, 16, 24, 31, 26, 18, 15, 20,
			16, 12, 14, 18, 11
		]
	},
	2025: {
		total: 694,
		longestStreak: '26 Days',
		currentStreak: '—',
		mostActiveDay: 'Tuesday',
		topLanguage: 'JavaScript',
		publicRepos: '19',
		languages: [
			{ name: 'JavaScript', pct: 52, color: 'var(--brass)' },
			{ name: 'TypeScript', pct: 24, color: 'var(--accent)' },
			{ name: 'CSS / HTML', pct: 16, color: 'var(--terracotta)' },
			{ name: 'Other', pct: 8, color: 'var(--sand)' }
		],
		weeks: [
			6, 10, 9, 14, 12, 16, 11, 8, 13, 18, 15, 10, 20, 24, 17, 12, 14, 9, 15, 11, 13, 18, 22, 16,
			14, 10, 19, 25, 21, 14, 12, 9, 15, 18, 12, 16, 20, 14, 11, 13, 17, 22, 16, 12, 10, 14, 11, 9,
			12, 10, 8, 7
		]
	}
};
