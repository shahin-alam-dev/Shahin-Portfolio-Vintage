import {
	buildCoastline,
	generateIslandGeometry,
	offsetCoastline,
	polygonToPath,
	smoothClosedPolygon,
	type Pt
} from '#lib/map/archipelago.js';
import type { SeaRoute, SkillIsland } from '#lib/types.js';

export interface RichSkillIsland extends SkillIsland {
	contourPaths: string[];
	ridgePath: string;
	skerries: { cx: number; cy: number; rx: number; ry: number; rot: number }[];
}

export interface DecorativeFeature {
	id: string;
	path: string;
	rings: string[];
	dashed?: boolean;
	label?: string;
	labelX?: number;
	labelY?: number;
}

export interface EnhancedSeaRoute extends SeaRoute {
	x1: number;
	y1: number;
	x2: number;
	y2: number;
	label?: string;
	lx?: number;
	ly?: number;
}

function makeIsland(
	meta: Omit<SkillIsland, 'path'> & {
		base: Pt[];
		seed: number;
		depth?: number;
		roughness?: number;
		ridgeInset?: number;
		skerries?: { cx: number; cy: number; rx: number; ry: number; rot: number }[];
	}
): RichSkillIsland {
	const geo = generateIslandGeometry(meta.base, meta.seed, {
		depth: meta.depth ?? 2,
		roughness: meta.roughness ?? 0.25,
		contourOffsets: [6.5, 13.5, 21.5, 30],
		ridgeInset: meta.ridgeInset ?? 14
	});
	return {
		id: meta.id,
		name: meta.name,
		title: meta.title,
		sub: meta.sub,
		lx: meta.lx,
		ly: meta.ly,
		projects: meta.projects,
		tools: meta.tools,
		path: geo.shorePath,
		contourPaths: geo.contourPaths,
		ridgePath: geo.ridgePath,
		skerries: meta.skerries ?? []
	};
}

/**
 * 5 distinctly shaped cartographic islands (clockwise winding in SVG y-down coords)
 * — tall curved harbor isle, crescent atoll, swept peninsula cay, jagged L-reef,
 * and sculpted clover headland.
 */
export const SKILL_ISLANDS: RichSkillIsland[] = [
	makeIsland({
		id: 'frontend',
		name: 'FRONTEND ISLE',
		title: 'Frontend Isle',
		sub: 'UI & Client Architecture',
		// Tall asymmetric isle with northern cape, sweeping eastern harbor cove, wide western headland, tapering south point
		base: [
			[198, 72],
			[224, 62],
			[248, 78],
			[242, 108],
			[228, 128],
			[240, 152],
			[268, 168],
			[276, 198],
			[262, 228],
			[236, 250],
			[206, 244],
			[188, 222],
			[154, 224],
			[128, 206],
			[136, 178],
			[148, 162],
			[124, 142],
			[130, 114],
			[156, 98],
			[182, 92]
		],
		seed: 1011,
		roughness: 0.22,
		ridgeInset: 18,
		lx: 198,
		ly: 186,
		skerries: [
			{ cx: 266, cy: 84, rx: 4.2, ry: 2.6, rot: -22 },
			{ cx: 118, cy: 222, rx: 3.4, ry: 2.2, rot: 18 },
			{ cx: 256, cy: 256, rx: 2.8, ry: 1.9, rot: -35 }
		],
		projects: ['medishine', 'shinerlux', 'shinefix'],
		tools: [
			{ name: 'React', desc: 'Component-driven UI & hooks architecture.', icon: 'react' },
			{ name: 'Next.js', desc: 'SSR, routing & production React apps.', icon: 'next' },
			{ name: 'Svelte', desc: 'Compiler-first reactive web interfaces.', icon: 'svelte' },
			{ name: 'TypeScript', desc: 'Typed logic across frontend & APIs.', icon: 'ts' },
			{ name: 'JavaScript', desc: 'Modern ES6+ client & async patterns.', icon: 'js' },
			{ name: 'Redux', desc: 'Predictable global state management.', icon: 'redux' },
			{ name: 'Tailwind CSS', desc: 'Utility-first responsive design systems.', icon: 'tw' },
			{ name: 'Bootstrap', desc: 'Rapid grid & component prototyping.', icon: 'bootstrap' },
			{ name: 'HTML5 & CSS3', desc: 'Semantic markup & accessible layouts.', icon: 'html' }
		]
	}),
	makeIsland({
		id: 'backend',
		name: 'BACKEND ATOLL',
		title: 'Backend Atoll',
		sub: 'APIs, Auth & Real-Time',
		// Wide sweeping crescent atoll with a curved southern lagoon indentation and protruding eastern ridge
		base: [
			[352, 68],
			[384, 42],
			[428, 34],
			[466, 48],
			[504, 44],
			[532, 66],
			[540, 102],
			[526, 134],
			[504, 158],
			[472, 174],
			[446, 166],
			[432, 146],
			[404, 148],
			[374, 140],
			[346, 118],
			[336, 92]
		],
		seed: 2027,
		roughness: 0.23,
		ridgeInset: 16,
		lx: 438,
		ly: 112,
		skerries: [
			{ cx: 334, cy: 58, rx: 3.6, ry: 2.1, rot: -15 },
			{ cx: 548, cy: 132, rx: 3.2, ry: 2.3, rot: 28 },
			{ cx: 418, cy: 168, rx: 4.5, ry: 2.4, rot: 10 }
		],
		projects: ['medishine', 'shinerlux', 'shinefix'],
		tools: [
			{ name: 'Node.js', desc: 'Event-driven server runtime & services.', icon: 'node' },
			{ name: 'Express.js', desc: 'Modular middleware & RESTful routing.', icon: 'api' },
			{ name: 'NestJS', desc: 'Structured, scalable TypeScript backends.', icon: 'nestjs' },
			{ name: 'Socket.io', desc: 'Real-time bidirectional web events.', icon: 'socket' },
			{ name: 'Firebase', desc: 'Auth, hosting & cloud integrations.', icon: 'firebase' },
			{ name: 'JWT & Stripe Webhooks', desc: 'RBAC security & payment sync.', icon: 'lock' }
		]
	}),
	makeIsland({
		id: 'devops',
		name: 'DEVOPS CAY',
		title: 'DevOps Cay',
		sub: 'Cloud, Docker & Self-Hosting',
		// Dramatic slanted peninsula / boomerang cay with a tapering northern cape and recessed southeastern bay
		base: [
			[128, 306],
			[164, 282],
			[198, 288],
			[214, 314],
			[236, 326],
			[266, 344],
			[268, 376],
			[248, 398],
			[214, 396],
			[188, 384],
			[158, 404],
			[122, 412],
			[94, 392],
			[96, 362],
			[116, 342],
			[112, 322]
		],
		seed: 3037,
		roughness: 0.24,
		ridgeInset: 15,
		lx: 178,
		ly: 370,
		skerries: [
			{ cx: 88, cy: 336, rx: 4.0, ry: 2.2, rot: -40 },
			{ cx: 184, cy: 416, rx: 3.5, ry: 2.0, rot: 12 },
			{ cx: 256, cy: 316, rx: 2.7, ry: 1.8, rot: 32 }
		],
		projects: ['medishine', 'shinerlux'],
		tools: [
			{ name: 'Coolify', desc: 'Self-hosted PaaS deployments & app stacks.', icon: 'coolify' },
			{ name: 'Docker', desc: 'Containerized builds & reproducible infra.', icon: 'docker' },
			{ name: 'Git & GitHub', desc: 'Branching strategy, PR reviews & history.', icon: 'git' },
			{ name: 'Vercel', desc: 'Preview environments & edge deployment.', icon: 'cloud' },
			{ name: 'CI/CD Pipelines', desc: 'Automated checks & reliable releases.', icon: 'bolt' }
		]
	}),
	makeIsland({
		id: 'database',
		name: 'DATA REEF',
		title: 'Data Reef',
		sub: 'Databases, ORMs & Storage',
		// Rugged multi-lobed ridge island with a deep northwest fjord bite and sweeping southern spit
		base: [
			[362, 260],
			[392, 240],
			[426, 238],
			[454, 254],
			[484, 262],
			[496, 288],
			[482, 316],
			[456, 330],
			[444, 356],
			[414, 376],
			[382, 370],
			[352, 382],
			[322, 368],
			[314, 336],
			[332, 316],
			[324, 290],
			[346, 276]
		],
		seed: 4049,
		roughness: 0.25,
		ridgeInset: 16,
		lx: 406,
		ly: 316,
		skerries: [
			{ cx: 498, cy: 248, rx: 3.6, ry: 2.0, rot: -18 },
			{ cx: 306, cy: 314, rx: 2.8, ry: 1.9, rot: 25 },
			{ cx: 462, cy: 368, rx: 4.2, ry: 2.1, rot: -28 }
		],
		projects: ['medishine', 'shinerlux', 'shinefix'],
		tools: [
			{ name: 'PostgreSQL', desc: 'Relational modeling & SQL performance.', icon: 'postgres' },
			{ name: 'MongoDB', desc: 'Document modeling & aggregation pipelines.', icon: 'db' },
			{ name: 'Mongoose', desc: 'Schema validation, hooks & population.', icon: 'db' },
			{ name: 'Prisma', desc: 'Type-safe ORM & database migrations.', icon: 'prisma' },
			{ name: 'Supabase', desc: 'Hosted Postgres, auth & realtime APIs.', icon: 'supabase' }
		]
	}),
	makeIsland({
		id: 'tools',
		name: 'UI & TOOLS',
		title: 'UI & Tools',
		sub: 'Design, CMS & Dev Tools',
		// Sculpted star-cape island with a sharp northeast headland, deep western notch, and angled southern tail
		base: [
			[568, 174],
			[598, 162],
			[624, 174],
			[648, 186],
			[654, 214],
			[640, 236],
			[646, 260],
			[622, 282],
			[588, 288],
			[560, 274],
			[544, 250],
			[552, 230],
			[536, 212],
			[548, 190]
		],
		seed: 5059,
		roughness: 0.25,
		ridgeInset: 13,
		lx: 598,
		ly: 238,
		skerries: [
			{ cx: 656, cy: 170, rx: 3.1, ry: 1.9, rot: -32 },
			{ cx: 540, cy: 274, rx: 3.0, ry: 1.8, rot: 20 }
		],
		projects: ['medishine', 'shinerlux', 'shinefix'],
		tools: [
			{ name: 'Figma', desc: 'Wireframes, spacing specs & design handoff.', icon: 'figma' },
			{ name: 'Postman', desc: 'API testing, collections & workflows.', icon: 'postman' },
			{ name: 'VS Code', desc: 'Primary editor, extensions & debugging.', icon: 'vscode' },
			{ name: 'NPM', desc: 'Package management & build scripts.', icon: 'npm' },
			{ name: 'WordPress', desc: 'Custom themes, sites & CMS delivery.', icon: 'wordpress' },
			{ name: 'Shopify', desc: 'Storefront setup & e-commerce builds.', icon: 'shopify' }
		]
	})
];

export const SEA_ROUTES: EnhancedSeaRoute[] = [
	{
		from: 'frontend',
		to: 'backend',
		x1: 236,
		y1: 122,
		x2: 356,
		y2: 96,
		d: 'M 236 122 C 276 102, 314 96, 356 96',
		label: '8 nm',
		lx: 298,
		ly: 116
	},
	{
		from: 'frontend',
		to: 'devops',
		x1: 204,
		y1: 236,
		x2: 176,
		y2: 300,
		d: 'M 204 236 C 184 256, 176 276, 176 300',
		label: '8 nm',
		lx: 198,
		ly: 266
	},
	{
		from: 'frontend',
		to: 'database',
		x1: 266,
		y1: 206,
		x2: 368,
		y2: 266,
		d: 'M 266 206 C 314 212, 348 234, 368 266'
	},
	{
		from: 'devops',
		to: 'database',
		x1: 256,
		y1: 374,
		x2: 344,
		y2: 348,
		d: 'M 256 374 C 288 386, 320 376, 344 348',
		label: '12 nm',
		lx: 300,
		ly: 366
	},
	{
		from: 'backend',
		to: 'database',
		x1: 468,
		y1: 162,
		x2: 446,
		y2: 254,
		d: 'M 468 162 C 446 196, 438 224, 446 254'
	},
	{
		from: 'database',
		to: 'tools',
		x1: 472,
		y1: 296,
		x2: 552,
		y2: 256,
		d: 'M 472 296 C 506 298, 534 282, 552 256'
	}
];

function makeDeco(
	id: string,
	base: Pt[],
	seed: number,
	opts: { dashed?: boolean; offsets?: number[]; label?: string; labelX?: number; labelY?: number } = {}
): DecorativeFeature {
	const raw = smoothClosedPolygon(buildCoastline(base, 1, 0.24, seed), 1, 0.25);
	const rings = (opts.offsets ?? []).map((dist) =>
		polygonToPath(offsetCoastline(raw, dist, 3))
	);
	return {
		id,
		path: polygonToPath(raw),
		rings,
		dashed: opts.dashed,
		label: opts.label,
		labelX: opts.labelX,
		labelY: opts.labelY
	};
}

export const DECORATIVE_FEATURES: DecorativeFeature[] = [
	makeDeco(
		'islet-nw',
		[
			[108, 66],
			[126, 48],
			[144, 52],
			[138, 72],
			[118, 86],
			[100, 82]
		],
		7001,
		{ offsets: [5.5, 11.5] }
	),
	makeDeco(
		'sandbar-w',
		[
			[60, 198],
			[74, 184],
			[84, 198],
			[86, 224],
			[102, 246],
			[94, 272],
			[74, 276],
			[60, 258],
			[56, 228]
		],
		7019,
		{ label: '-2nm', labelX: 78, labelY: 248 }
	),
	makeDeco(
		'shoal-ne',
		[
			[554, 42],
			[572, 28],
			[588, 44],
			[592, 70],
			[612, 92],
			[616, 114],
			[596, 122],
			[578, 104],
			[568, 78],
			[550, 62]
		],
		7043,
		{ dashed: true }
	),
	makeDeco(
		'shoal-se',
		[
			[518, 354],
			[548, 336],
			[580, 342],
			[594, 364],
			[578, 386],
			[544, 392],
			[510, 404],
			[476, 422],
			[454, 410],
			[468, 388],
			[496, 372]
		],
		7079,
		{ dashed: true, label: '-16m', labelX: 548, labelY: 372 }
	)
];

export const SHIP_SPOTS: Record<string, [number, number]> = {
	frontend: [292, 294],
	backend: [314, 174],
	database: [302, 266],
	devops: [292, 304],
	tools: [518, 206]
};
