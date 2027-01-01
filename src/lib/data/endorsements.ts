import type { EndorsementItem } from '#lib/types.js';

export const ENDORSEMENTS: EndorsementItem[] = [
	{
		id: 'disp-01',
		code: 'WAYPOINT 01',
		camp: 'MEDISHINE BASE',
		landmark: 'tent',
		distance: '0 km',
		cx: 176,
		cy: 112,
		progFraction: 0.2,
		stamp: 'VERIFIED',
		author: 'Tariqul Islam',
		initials: 'TI',
		role: 'Chief Technology Officer',
		company: 'MediShine',
		date: 'OCT 2025',
		projectId: 'medishine',
		quote:
			'Shahin transformed our clinic sync into a resilient MEARN architecture. He is fast, thorough, and technically fearless under pressure.'
	},
	{
		id: 'disp-02',
		code: 'WAYPOINT 02',
		camp: 'ERP ARCHIPELAGO',
		landmark: 'cairn',
		distance: '14 km',
		cx: 500,
		cy: 62,
		progFraction: 0.52,
		stamp: 'VOUCHED',
		author: 'Anika Rahman',
		initials: 'AR',
		role: 'Principal Product Architect',
		company: 'ERP Systems',
		date: 'JAN 2026',
		projectId: 'shinefix',
		quote:
			'A rare engineer who thinks in system geography and data flow. Delivered our core ERP dispatch engine ahead of schedule with clean documentation.'
	},
	{
		id: 'disp-03',
		code: 'WAYPOINT 03',
		camp: 'SHINERLUX OUTPOST',
		landmark: 'tower',
		distance: '28 km',
		cx: 824,
		cy: 102,
		progFraction: 0.87,
		stamp: 'COMMENDED',
		author: 'Zahid Hasan',
		initials: 'ZH',
		role: 'Founder & CEO',
		company: 'ShinerLux',
		date: 'MAY 2026',
		projectId: 'shinerlux',
		quote:
			'Exceptional full-stack execution from blueprint to production. Shahin built our complete SaaS MVP with clean, scalable API structures.'
	},
	{
		id: 'disp-04',
		code: 'ARCHIVE 04',
		camp: 'API RELAY STATION',
		landmark: 'tent',
		distance: '36 km',
		stamp: 'VERIFIED',
		author: 'Mahmudul Karim',
		initials: 'MK',
		role: 'Senior Backend Lead',
		company: 'Cloud Systems BD',
		date: 'AUG 2026',
		projectId: 'medishine',
		quote:
			'Zero regressions during our Stripe webhook migration. His defensive edge-case checks saved our support team dozens of hours during launch week.'
	},
	{
		id: 'disp-05',
		code: 'ARCHIVE 05',
		camp: 'DESIGN HAVEN',
		landmark: 'cairn',
		distance: '44 km',
		stamp: 'VOUCHED',
		author: 'Nusrat Jahan',
		initials: 'NJ',
		role: 'Lead Product Designer',
		company: 'Shinefix Studio',
		date: 'NOV 2026',
		projectId: 'shinefix',
		quote:
			'Handoffs with Shahin feel effortless—he catches spacing, focus states, and mobile overflow bugs before they ever reach QA.'
	}
];
