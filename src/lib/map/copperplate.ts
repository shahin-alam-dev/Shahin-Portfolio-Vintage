import { line as d3Line, curveCatmullRom, curveCatmullRomClosed } from 'd3-shape';
import type { Feature } from 'geojson';
import {
	BD_CITIES,
	BD_ISLANDS,
	BD_LAKES,
	BD_TRIBUTARIES,
	BRAIDED_TRUNKS,
	NEIGHBOR_STUBS,
	type BraidedTrunk,
	type Tributary
} from '#lib/data/bd-atlas.js';
import { PROFILE } from '#lib/data/profile.js';
import { fracturePolyline, mulberry32, resamplePolyline } from '#lib/map/geometry.js';

export type ProjectionFn = (coords: [number, number]) => [number, number];

export interface ZoomState {
	x: number;
	y: number;
	k: number;
}

export interface AtlasRenderOptions {
	svg: SVGSVGElement;
	feature: Feature;
	sourceLabel: string;
	showOfflineIslands: boolean;
	showPinOverlay: boolean;
	isDark: boolean;
	reducedMotion: boolean;
	transform: ZoomState;
	borderAlreadyAnimated: boolean;
	onCityFly: (cx: number, cy: number) => void;
	onPinClick: () => void;
	onPortraitClick: () => void;
	onShowTooltip: (text: string, clientX: number, clientY: number) => void;
	onHideTooltip: () => void;
}

export function ptsToSmoothPath(pts: [number, number][], closed = false): string {
	if (!pts || pts.length < 2) return '';
	const curve = closed ? curveCatmullRomClosed.alpha(0.5) : curveCatmullRom.alpha(0.5);
	return d3Line<[number, number]>().curve(curve)(pts) || '';
}

export function elSVG<K extends keyof SVGElementTagNameMap>(
	tag: K,
	attrs: Record<string, string | number> = {},
	parent: Element | null = null
): SVGElementTagNameMap[K] {
	const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
	for (const [k, v] of Object.entries(attrs)) {
		node.setAttribute(k, String(v));
	}
	if (parent) parent.appendChild(node);
	return node;
}

export function createBDProjection(): ProjectionFn {
	const lonMin = 87.92;
	const lonMax = 92.82;
	const latMin = 20.58;
	const latMax = 26.68;
	const mercY = (lat: number) => Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360));
	const yMin = mercY(latMin);
	const yMax = mercY(latMax);
	const padLeft = 178;
	const padTop = 42;
	const targetH = 668;
	const scale = targetH / (yMax - yMin);
	// Suppress unused lonMax warning while keeping exact framing constants
	void lonMax;
	return ([lon, lat]) => [
		padLeft + (((lon - lonMin) * Math.PI) / 180) * scale,
		padTop + (yMax - mercY(lat)) * scale
	];
}

function geoRingToLinearPath(ring: number[][], proj: ProjectionFn): string {
	if (!ring || ring.length < 3) return '';
	const first = proj([ring[0][0], ring[0][1]]);
	let d = `M ${first[0].toFixed(2)} ${first[1].toFixed(2)}`;
	for (let i = 1; i < ring.length; i++) {
		const pt = proj([ring[i][0], ring[i][1]]);
		d += ` L ${pt[0].toFixed(2)} ${pt[1].toFixed(2)}`;
	}
	return d + ' Z';
}

export function geoFeatureToPath(feature: Feature, proj: ProjectionFn): string {
	const geom = feature.geometry;
	if (!geom) return '';
	if (geom.type === 'Polygon') {
		return geom.coordinates.map((r) => geoRingToLinearPath(r, proj)).join(' ');
	}
	if (geom.type === 'MultiPolygon') {
		return geom.coordinates
			.map((p) => p.map((r) => geoRingToLinearPath(r, proj)).join(' '))
			.join(' ');
	}
	return '';
}

export function getDhakaTimeText(): string {
	try {
		const t = new Date().toLocaleTimeString('en-GB', {
			timeZone: 'Asia/Dhaka',
			hour: '2-digit',
			minute: '2-digit',
			hour12: false
		});
		return `NARAYANGANJ • ${t} BST`;
	} catch {
		return 'NARAYANGANJ • UTC+6';
	}
}

function makeOrganicContour(
	cx: number,
	cy: number,
	rx: number,
	ry: number,
	rotDeg: number,
	seed: number
): string {
	const rand = mulberry32(seed);
	const p1 = rand() * Math.PI * 2;
	const p2 = rand() * Math.PI * 2;
	const p3 = rand() * Math.PI * 2;
	const rad = (rotDeg * Math.PI) / 180;
	const cosR = Math.cos(rad);
	const sinR = Math.sin(rad);
	const pts: [number, number][] = [];
	for (let i = 0; i < 42; i++) {
		const a = (i / 42) * Math.PI * 2;
		const wob =
			1 +
			0.14 * Math.sin(2 * a + p1) +
			0.08 * Math.cos(3 * a + p2) +
			0.045 * Math.sin(5 * a + p3);
		const lx = Math.cos(a) * rx * wob;
		const ly = Math.sin(a) * ry * wob;
		pts.push([cx + lx * cosR - ly * sinR, cy + lx * sinR + ly * cosR]);
	}
	return ptsToSmoothPath(pts, true);
}

function bindTooltip(
	el: Element,
	text: string,
	onShow: (text: string, x: number, y: number) => void,
	onHide: () => void
) {
	el.addEventListener('mouseenter', (ev) => {
		const me = ev as MouseEvent;
		onShow(text, me.clientX, me.clientY);
	});
	el.addEventListener('mousemove', (ev) => {
		const me = ev as MouseEvent;
		onShow(text, me.clientX, me.clientY);
	});
	el.addEventListener('mouseleave', onHide);
	el.addEventListener('blur', onHide);
}

export function renderBDScaleBar(svg: SVGSVGElement, proj: ProjectionFn, transform: ZoomState) {
	const g = svg.querySelector('#bd-scale-bar');
	if (!g) return;
	g.innerHTML = '';
	const pxPerDegLon = Math.abs(proj([91, 23.8])[0] - proj([90, 23.8])[0]);
	const pxPerKm = (pxPerDegLon / 101.8) * transform.k;
	const kmSpan = transform.k > 2.4 ? 50 : transform.k > 1.4 ? 80 : 100;
	const barPx = Math.max(46, Math.min(126, kmSpan * pxPerKm));
	const half = barPx / 2;

	elSVG('line', { x1: 0, y1: 0, x2: barPx, y2: 0, stroke: 'var(--map-ink)', 'stroke-width': 1.2 }, g);
	elSVG('rect', { x: 0, y: -3.5, width: half, height: 3.5, fill: 'var(--map-ink)' }, g);
	elSVG(
		'rect',
		{
			x: half,
			y: -3.5,
			width: half,
			height: 3.5,
			fill: 'var(--surface)',
			stroke: 'var(--map-ink)',
			'stroke-width': 0.7
		},
		g
	);
	elSVG('line', { x1: 0, y1: -5, x2: 0, y2: 4, stroke: 'var(--map-ink)', 'stroke-width': 1 }, g);
	elSVG(
		'line',
		{ x1: half, y1: -5, x2: half, y2: 3, stroke: 'var(--map-ink)', 'stroke-width': 0.9 },
		g
	);
	elSVG(
		'line',
		{ x1: barPx, y1: -5, x2: barPx, y2: 4, stroke: 'var(--map-ink)', 'stroke-width': 1 },
		g
	);
	elSVG(
		'text',
		{ x: 0, y: 14, 'font-family': "'IBM Plex Mono', monospace", 'font-size': 7.5, fill: 'var(--muted)' },
		g
	).textContent = '0';
	elSVG(
		'text',
		{
			x: half,
			y: 14,
			'text-anchor': 'middle',
			'font-family': "'IBM Plex Mono', monospace",
			'font-size': 7.5,
			fill: 'var(--muted)'
		},
		g
	).textContent = String(kmSpan / 2);
	elSVG(
		'text',
		{
			x: barPx,
			y: 14,
			'text-anchor': 'end',
			'font-family': "'IBM Plex Mono', monospace",
			'font-size': 7.5,
			fill: 'var(--muted)'
		},
		g
	).textContent = `${kmSpan} km`;
}

export function renderBDGraticuleLabels(
	svg: SVGSVGElement,
	proj: ProjectionFn,
	transform: ZoomState
) {
	const gLbl = svg.querySelector('#bd-layer-graticule-labels');
	if (!gLbl) return;
	gLbl.innerHTML = '';
	const { k, x: tx, y: ty } = transform;
	const toScreen = ([x, y]: [number, number]): [number, number] => [x * k + tx, y * k + ty];

	for (const lat of [21, 22, 23, 24, 25, 26]) {
		const [, sy] = toScreen(proj([90.4, lat]));
		if (sy > 32 && sy < 712) {
			elSVG(
				'text',
				{
					x: 18,
					y: sy - 5,
					'font-family': "'IBM Plex Mono', monospace",
					'font-size': 9,
					fill: 'var(--muted-soft)',
					opacity: 0.85
				},
				gLbl
			).textContent = `${lat}° N`;
			if (lat === 23 || lat === 24 || lat === 25) {
				elSVG(
					'text',
					{
						x: 842,
						y: sy - 5,
						'text-anchor': 'end',
						'font-family': "'IBM Plex Mono', monospace",
						'font-size': 9,
						fill: 'var(--muted-soft)',
						opacity: 0.8
					},
					gLbl
				).textContent = `${lat}° N`;
			}
		}
	}
	for (const lon of [88, 89, 90, 91, 92]) {
		const [sx] = toScreen(proj([lon, 23.8]));
		if (sx > 60 && sx < 810) {
			elSVG(
				'text',
				{
					x: sx,
					y: 742,
					'text-anchor': 'middle',
					'font-family': "'IBM Plex Mono', monospace",
					'font-size': 9,
					fill: 'var(--muted-soft)',
					opacity: 0.85
				},
				gLbl
			).textContent = `${lon}° E`;
		}
	}
	renderBDScaleBar(svg, proj, transform);
}

export function applyBDSemanticZoom(svg: SVGSVGElement, transform: ZoomState) {
	const inv = 1 / Math.sqrt(Math.max(1, transform.k));
	svg.querySelectorAll<SVGElement>('.bd-scale-stroke').forEach((el) => {
		const baseW = parseFloat(el.dataset.baseStroke || '1');
		el.setAttribute('stroke-width', (baseW * inv).toFixed(3));
	});
	svg.querySelectorAll<SVGElement>('.bd-scale-font').forEach((el) => {
		const baseF = parseFloat(el.dataset.baseFont || '9');
		el.setAttribute('font-size', (baseF * inv).toFixed(2));
	});
	const riverLabels = svg.querySelector<SVGElement>('#bd-layer-river-labels');
	if (riverLabels) riverLabels.style.opacity = transform.k >= 1.38 ? '0.78' : '0';
	svg.classList.toggle('is-zoomed', transform.k > 1.03);
}

function renderBraidedTrunk(
	trunk: BraidedTrunk,
	proj: ProjectionFn,
	gRivers: Element,
	gChars: Element,
	gHits: Element,
	onShowTooltip: (t: string, x: number, y: number) => void,
	onHideTooltip: () => void
) {
	const rand = mulberry32(trunk.seed);
	const spine = resamplePolyline(
		fracturePolyline(trunk.pts, 2, 0.11, trunk.seed + 5).map(proj),
		44
	);
	const pxPerDeg = Math.abs(proj([90, 24])[1] - proj([90, 25])[1]);
	const leftBank: [number, number][] = [];
	const rightBank: [number, number][] = [];
	const widths: [number, number][] = [];
	const tangents: [number, number, number, number][] = [];

	for (let i = 0; i <= 44; i++) {
		const prev = spine[Math.max(0, i - 1)];
		const next = spine[Math.min(44, i + 1)];
		const dx = next[0] - prev[0];
		const dy = next[1] - prev[1];
		const mag = Math.hypot(dx, dy) || 1;
		const tx = dx / mag;
		const ty = dy / mag;
		const nx = -ty;
		const ny = tx;
		tangents.push([tx, ty, nx, ny]);
		const t = i / 44;
		const baseHalf =
			(trunk.baseHalfDeg + (trunk.endHalfDeg - trunk.baseHalfDeg) * Math.pow(t, 1.15)) * pxPerDeg;
		const wl =
			baseHalf * (1 + 0.28 * Math.sin(t * 17 + trunk.seed * 0.1) + (rand() - 0.5) * 0.22);
		const wr =
			baseHalf * (1 + 0.26 * Math.cos(t * 15 + trunk.seed * 0.17) + (rand() - 0.5) * 0.22);
		widths.push([wl, wr]);
		leftBank.push([spine[i][0] + nx * wl, spine[i][1] + ny * wl]);
		rightBank.push([spine[i][0] - nx * wr, spine[i][1] - ny * wr]);
	}

	elSVG(
		'path',
		{
			d: ptsToSmoothPath(leftBank.concat(rightBank.slice().reverse()), true),
			fill: 'var(--map-river-wash)',
			stroke: 'none'
		},
		gRivers
	);

	for (let th = 0; th < trunk.threads; th++) {
		const phase = rand() * Math.PI * 2;
		const freq = 2.8 + rand() * 2.5;
		const threadPts: [number, number][] = spine.map((pt, i) => {
			const [wl, wr] = widths[i];
			const off = Math.sin((i / 44) * Math.PI * freq + phase) * Math.min(wl, wr) * 0.65;
			return [pt[0] + tangents[i][2] * off, pt[1] + tangents[i][3] * off];
		});
		elSVG(
			'path',
			{
				d: ptsToSmoothPath(threadPts, false),
				fill: 'none',
				stroke: 'var(--map-river-thread)',
				'stroke-width': 0.48,
				'data-base-stroke': 0.48,
				class: 'bd-scale-stroke',
				opacity: 0.72
			},
			gRivers
		);
	}

	for (const bank of [leftBank, rightBank]) {
		elSVG(
			'path',
			{
				d: ptsToSmoothPath(bank, false),
				fill: 'none',
				stroke: 'var(--map-river-bank)',
				'stroke-width': 1.0,
				'data-base-stroke': 1.0,
				class: 'bd-scale-stroke',
				'stroke-linecap': 'round'
			},
			gRivers
		);
	}

	for (let c = 0; c < trunk.chars; c++) {
		const idx = Math.floor(2 + ((c + 0.5) / trunk.chars) * 40);
		const [cx0, cy0] = spine[idx];
		const [tx, ty, nx, ny] = tangents[idx];
		const [wl, wr] = widths[idx];
		const lat = (rand() - 0.5) * Math.min(wl, wr) * 0.86;
		const lenR = Math.max(5, Math.min(22, (wl + wr) * (0.7 + rand() * 0.95)));
		const widR = Math.max(1.5, Math.min(4.8, Math.min(wl, wr) * (0.24 + rand() * 0.25)));
		const cd = makeOrganicContour(
			cx0 + nx * lat,
			cy0 + ny * lat,
			lenR,
			widR,
			(Math.atan2(ty, tx) * 180) / Math.PI,
			trunk.seed + c * 41
		);
		elSVG(
			'path',
			{
				d: cd,
				fill: 'var(--map-char-fill)',
				stroke: 'var(--map-river-bank)',
				'stroke-width': 0.55,
				'data-base-stroke': 0.55,
				class: 'bd-scale-stroke'
			},
			gChars
		);
		if (lenR > 10) {
			elSVG('path', { d: cd, fill: 'url(#bd-char-stipple)', stroke: 'none' }, gChars);
		}
	}

	const hit = elSVG(
		'path',
		{
			d: ptsToSmoothPath(spine, false),
			fill: 'none',
			stroke: 'transparent',
			'stroke-width': 10,
			class: 'river-hit'
		},
		gHits
	);
	bindTooltip(hit, trunk.name.toUpperCase(), onShowTooltip, onHideTooltip);
}

function renderMicroBranches(tributaries: Tributary[], proj: ProjectionFn, gTrib: Element) {
	const rand = mulberry32(7771);
	tributaries.forEach((tr, ti) => {
		if (tr.pts.length < 3 || tr.w < 0.52) return;
		const count = tr.w > 0.74 ? 2 : 1;
		for (let b = 0; b < count; b++) {
			const anchor = tr.pts[1 + Math.floor(rand() * (tr.pts.length - 2))];
			const side = rand() > 0.5 ? 1 : -1;
			const dLon = (0.14 + rand() * 0.24) * side;
			const dLat = 0.08 + rand() * 0.22;
			const raw: [number, number][] = [
				[anchor[0] + dLon, anchor[1] + dLat],
				[
					anchor[0] + dLon * 0.5 + (rand() - 0.5) * 0.08,
					anchor[1] + dLat * 0.45 + (rand() - 0.5) * 0.08
				],
				anchor
			];
			elSVG(
				'path',
				{
					d: ptsToSmoothPath(fracturePolyline(raw, 2, 0.18, 9000 + ti * 31 + b).map(proj), false),
					fill: 'none',
					stroke: 'var(--map-trib)',
					'stroke-width': 0.36,
					'data-base-stroke': 0.36,
					class: 'bd-scale-stroke',
					opacity: 0.48,
					'stroke-linecap': 'round'
				},
				gTrib
			);
		}
	});
}

export function renderBangladeshAtlas(opts: AtlasRenderOptions): boolean {
	const {
		svg,
		feature,
		sourceLabel,
		showOfflineIslands,
		showPinOverlay,
		isDark,
		reducedMotion,
		transform,
		onCityFly,
		onPinClick,
		onPortraitClick,
		onShowTooltip,
		onHideTooltip
	} = opts;
	let borderAnimated = opts.borderAlreadyAnimated;

	const proj = createBDProjection();
	const isMobile = typeof window !== 'undefined' && (window.innerWidth < 768 || reducedMotion);

	svg.querySelectorAll('.bd-etch-target').forEach((el) => {
		if (isMobile) el.removeAttribute('filter');
		else el.setAttribute('filter', 'url(#bd-copperplate-etch)');
	});

	const layerIds = [
		'bd-layer-graticule',
		'bd-layer-neighbors',
		'bd-layer-contours',
		'bd-layer-sea-ripples',
		'bd-layer-plate-labels',
		'bd-lantern-glow',
		'bd-layer-land',
		'bd-land-clip',
		'bd-portrait-clip',
		'bd-layer-interior-contours',
		'bd-layer-mangrove',
		'bd-layer-lakes',
		'bd-layer-tributaries',
		'bd-layer-rivers',
		'bd-layer-river-chars',
		'bd-layer-river-labels',
		'bd-layer-river-hits',
		'bd-layer-islands',
		'bd-layer-border-ink',
		'bd-layer-cities',
		'bd-layer-dhaka-annotation'
	];
	for (const id of layerIds) {
		const n = svg.querySelector(`#${id}`);
		if (n) n.innerHTML = '';
	}

	const q = (id: string) => svg.querySelector(`#${id}`)!;
	const gGrat = q('bd-layer-graticule');
	const gNeigh = q('bd-layer-neighbors');
	const gCont = q('bd-layer-contours');
	const gSea = q('bd-layer-sea-ripples');
	const gPlateLbl = q('bd-layer-plate-labels');
	const gLantern = q('bd-lantern-glow');
	const gLand = q('bd-layer-land');
	const gClip = q('bd-land-clip');
	const gPClip = q('bd-portrait-clip');
	const gIntCont = q('bd-layer-interior-contours');
	const gMangrove = q('bd-layer-mangrove');
	const gLakes = q('bd-layer-lakes');
	const gTrib = q('bd-layer-tributaries');
	const gRiv = q('bd-layer-rivers');
	const gChars = q('bd-layer-river-chars');
	const gRivLbl = q('bd-layer-river-labels') as SVGElement;
	const gHits = q('bd-layer-river-hits');
	const gIsl = q('bd-layer-islands');
	const gBorder = q('bd-layer-border-ink');
	const gCities = q('bd-layer-cities');
	const gDhaka = q('bd-layer-dhaka-annotation');

	// Compass ticks
	const cTicks = q('bd-compass-ticks');
	cTicks.innerHTML = '';
	for (let deg = 0; deg < 360; deg += 15) {
		const a = (deg * Math.PI) / 180;
		const r1 = deg % 45 === 0 ? 33.5 : 35.2;
		elSVG(
			'line',
			{
				x1: (Math.cos(a) * r1).toFixed(2),
				y1: (Math.sin(a) * r1).toFixed(2),
				x2: (Math.cos(a) * 38).toFixed(2),
				y2: (Math.sin(a) * 38).toFixed(2),
				stroke: 'var(--map-compass-dark)',
				'stroke-width': deg % 45 === 0 ? 0.85 : 0.45
			},
			cTicks
		);
	}

	// 1. Graticule
	for (const lat of [21, 22, 23, 24, 25, 26]) {
		const y = proj([90.4, lat])[1];
		elSVG(
			'line',
			{ x1: -200, y1: y, x2: 1100, y2: y, stroke: 'var(--map-graticule)', 'stroke-width': 0.78 },
			gGrat
		);
	}
	for (const lon of [88, 89, 90, 91, 92, 93]) {
		const x = proj([lon, 23.8])[0];
		elSVG(
			'line',
			{ x1: x, y1: -120, x2: x, y2: 900, stroke: 'var(--map-graticule)', 'stroke-width': 0.78 },
			gGrat
		);
	}

	// 2. Neighbors
	NEIGHBOR_STUBS.forEach((coords, i) => {
		elSVG(
			'path',
			{
				d: ptsToSmoothPath(fracturePolyline(coords, 2, 0.14, 5100 + i * 19).map(proj), false),
				fill: 'none',
				stroke: 'var(--map-neighbor)',
				'stroke-width': 0.85,
				'stroke-dasharray': '4 3'
			},
			gNeigh
		);
	});

	// 3. Topographic contours
	const hills: { c: [number, number]; rx: number; ry: number; rot: number; seed: number }[] = [
		{ c: [91.5, 25.56], rx: 92, ry: 24, rot: -4, seed: 11 },
		{ c: [90.52, 25.48], rx: 66, ry: 20, rot: 4, seed: 22 },
		{ c: [91.74, 23.76], rx: 38, ry: 54, rot: 9, seed: 33 },
		{ c: [92.95, 23.38], rx: 62, ry: 88, rot: -12, seed: 44 },
		{ c: [92.92, 22.12], rx: 48, ry: 74, rot: -15, seed: 55 },
		{ c: [93.25, 24.42], rx: 54, ry: 68, rot: 14, seed: 66 }
	];
	for (const h of hills) {
		const [cx, cy] = proj(h.c);
		[1.0, 0.8, 0.6, 0.4, 0.22].forEach((s, i) => {
			elSVG(
				'path',
				{
					d: makeOrganicContour(cx + i * 1.4, cy - i * 0.9, h.rx * s, h.ry * s, h.rot, h.seed + i * 5),
					fill: i === 0 ? 'var(--map-contour-wash)' : i === 4 ? 'url(#bd-hill-hatch)' : 'none',
					stroke: 'var(--map-contour)',
					'stroke-width': 0.7,
					opacity: (0.78 - i * 0.08).toFixed(2)
				},
				gCont
			);
		});
	}

	// 4. Bay of Bengal coastal ripples
	const ripples: [number, number][][] = [
		[
			[88.88, 21.52],
			[89.26, 21.48],
			[89.66, 21.52],
			[90.12, 21.62],
			[90.6, 21.58],
			[91.12, 21.66],
			[91.58, 21.54],
			[91.88, 21.18],
			[92.2, 20.62]
		],
		[
			[88.85, 21.37],
			[89.28, 21.34],
			[89.72, 21.38],
			[90.2, 21.46],
			[90.68, 21.43],
			[91.18, 21.48],
			[91.66, 21.36],
			[91.96, 20.94],
			[92.18, 20.48]
		]
	];
	ripples.forEach((pts, i) => {
		elSVG(
			'path',
			{
				d: ptsToSmoothPath(fracturePolyline(pts, 1, 0.08, 610 + i * 17).map(proj), false),
				fill: 'none',
				stroke: 'var(--map-sea-ripple)',
				'stroke-width': 0.7,
				opacity: i === 0 ? 0.56 : 0.34
			},
			gSea
		);
	});

	// 5. Surrounding plate labels
	const [bx, by] = proj([90.1, 21.18]);
	const [ix, iy] = proj([87.95, 23.25]);
	const [mx, my] = proj([92.95, 21.1]);
	elSVG(
		'text',
		{
			x: bx,
			y: by,
			'text-anchor': 'middle',
			'font-family': "'EB Garamond', Georgia, serif",
			'font-style': 'italic',
			'font-size': 12.5,
			'letter-spacing': 4.2,
			fill: 'var(--muted-soft)',
			opacity: 0.42
		},
		gPlateLbl
	).textContent = 'Bay of Bengal';
	elSVG(
		'text',
		{
			x: ix,
			y: iy,
			'font-family': "'IBM Plex Mono', monospace",
			'font-size': 9,
			'letter-spacing': 3.5,
			fill: 'var(--muted-soft)',
			opacity: 0.24,
			transform: `rotate(-90 ${ix} ${iy})`
		},
		gPlateLbl
	).textContent = 'INDIA';
	elSVG(
		'text',
		{
			x: mx,
			y: my,
			'font-family': "'IBM Plex Mono', monospace",
			'font-size': 8.5,
			'letter-spacing': 3,
			fill: 'var(--muted-soft)',
			opacity: 0.24,
			transform: `rotate(-78 ${mx} ${my})`
		},
		gPlateLbl
	).textContent = 'MYANMAR';

	const [dx0, dy0] = proj(PROFILE.dhakaCoords);
	if (isDark) {
		elSVG(
			'circle',
			{ cx: dx0, cy: dy0, r: 220, fill: 'url(#bd-lantern-grad)', 'pointer-events': 'none' },
			gLantern
		);
	}

	// 6. Landmass
	const bdD = geoFeatureToPath(feature, proj);
	elSVG('path', { d: bdD }, gClip);
	elSVG('path', { d: bdD, fill: 'var(--map-land-fill)' }, gLand);
	elSVG(
		'path',
		{
			d: bdD,
			fill: 'none',
			stroke: 'var(--map-land-wash)',
			'stroke-width': 12,
			'clip-path': 'url(#bd-land-clip)'
		},
		gLand
	);

	// 7. Interior relief & Sundarbans
	const intHills: { c: [number, number]; rx: number; ry: number; rot: number; seed: number }[] = [
		{ c: [92.34, 22.88], rx: 20, ry: 50, rot: -12, seed: 71 },
		{ c: [92.42, 21.84], rx: 16, ry: 38, rot: -16, seed: 82 },
		{ c: [88.62, 24.84], rx: 24, ry: 20, rot: 12, seed: 93 }
	];
	for (const h of intHills) {
		const [cx, cy] = proj(h.c);
		[1.0, 0.66, 0.38].forEach((s, i) => {
			elSVG(
				'path',
				{
					d: makeOrganicContour(cx, cy, h.rx * s, h.ry * s, h.rot, h.seed + i),
					fill: i === 2 && h.c[0] > 92 ? 'url(#bd-hill-hatch)' : 'none',
					stroke: 'var(--map-contour)',
					'stroke-width': 0.65,
					opacity: 0.7
				},
				gIntCont
			);
		});
	}

	const [sbx, sby] = proj([89.48, 22.05]);
	elSVG(
		'ellipse',
		{ cx: sbx, cy: sby, rx: 56, ry: 34, fill: 'url(#bd-mangrove-stipple)', opacity: 0.9 },
		gMangrove
	);
	elSVG(
		'text',
		{
			x: sbx - 4,
			y: sby + 4,
			'text-anchor': 'middle',
			'font-family': "'EB Garamond', Georgia, serif",
			'font-style': 'italic',
			'font-size': 8.2,
			'letter-spacing': 1.6,
			fill: 'var(--map-ink)',
			opacity: 0.36
		},
		gMangrove
	).textContent = 'Sundarbans';

	BD_LAKES.forEach((poly, i) => {
		elSVG(
			'path',
			{
				d: ptsToSmoothPath(fracturePolyline(poly, 1, 0.12, 810 + i * 11).map(proj), true),
				fill: 'var(--map-river-wash)',
				stroke: 'var(--map-river-bank)',
				'stroke-width': 0.65,
				'data-base-stroke': 0.65,
				class: 'bd-scale-stroke'
			},
			gLakes
		);
	});

	// 8. Tributaries & braided trunks
	BD_TRIBUTARIES.forEach((r, ti) => {
		const frac = fracturePolyline(r.pts, 2, 0.15, 2100 + ti * 29);
		elSVG(
			'path',
			{
				d: ptsToSmoothPath(frac.map(proj), false),
				fill: 'none',
				stroke: 'var(--map-trib)',
				'stroke-width': r.w,
				'data-base-stroke': r.w,
				class: 'bd-scale-stroke',
				'stroke-linecap': 'round',
				'stroke-linejoin': 'round'
			},
			gTrib
		);
		if (r.w >= 0.72) {
			const hit = elSVG(
				'path',
				{
					d: ptsToSmoothPath(frac.map(proj), false),
					fill: 'none',
					stroke: 'transparent',
					'stroke-width': 7,
					class: 'river-hit'
				},
				gHits
			);
			bindTooltip(hit, r.name.toUpperCase(), onShowTooltip, onHideTooltip);
		}
	});
	renderMicroBranches(BD_TRIBUTARIES, proj, gTrib);
	for (const trunk of BRAIDED_TRUNKS) {
		renderBraidedTrunk(trunk, proj, gRiv, gChars, gHits, onShowTooltip, onHideTooltip);
	}

	gRivLbl.style.opacity = transform.k >= 1.38 ? '0.78' : '0';
	const riverLabels: { name: string; pos: [number, number]; rot: number }[] = [
		{ name: 'JAMUNA', pos: [89.62, 24.75], rot: 82 },
		{ name: 'PADMA', pos: [89.18, 23.95], rot: 22 },
		{ name: 'MEGHNA', pos: [90.78, 23.45], rot: -66 },
		{ name: 'SURMA', pos: [91.68, 24.96], rot: -8 }
	];
	for (const rl of riverLabels) {
		const [rx, ry] = proj(rl.pos);
		elSVG(
			'text',
			{
				x: rx,
				y: ry,
				'text-anchor': 'middle',
				'font-family': "'IBM Plex Mono', monospace",
				'font-size': 6.2,
				'letter-spacing': 1.4,
				fill: 'var(--map-ink)',
				transform: `rotate(${rl.rot} ${rx} ${ry})`
			},
			gRivLbl
		).textContent = rl.name;
	}

	// 9. Offshore islands
	if (showOfflineIslands) {
		BD_ISLANDS.forEach((coords, i) => {
			elSVG(
				'path',
				{
					d: ptsToSmoothPath(fracturePolyline(coords, 1, 0.12, 3300 + i * 13).map(proj), true),
					fill: 'var(--surface)',
					'fill-opacity': 0.88,
					stroke: 'var(--map-ink)',
					'stroke-width': 1.05,
					'data-base-stroke': 1.05,
					class: 'bd-scale-stroke',
					'stroke-linejoin': 'round'
				},
				gIsl
			);
		});
	}

	// 10. Border ink with first-paint draw animation
	elSVG(
		'path',
		{
			d: bdD,
			fill: 'none',
			stroke: 'var(--map-ink-halo)',
			'stroke-width': 2.4,
			'data-base-stroke': 2.4,
			class: 'bd-scale-stroke',
			'stroke-linejoin': 'round',
			transform: 'translate(0.8, 0.9)'
		},
		gBorder
	);
	const mainBorder = elSVG(
		'path',
		{
			d: bdD,
			fill: 'none',
			stroke: 'var(--map-ink)',
			'stroke-width': 1.5,
			'data-base-stroke': 1.5,
			class: 'bd-scale-stroke',
			'stroke-linejoin': 'round'
		},
		gBorder
	);
	if (!borderAnimated && !reducedMotion && typeof mainBorder.getTotalLength === 'function') {
		try {
			const len = mainBorder.getTotalLength();
			mainBorder.style.strokeDasharray = String(len);
			mainBorder.style.strokeDashoffset = String(len);
			mainBorder.classList.add('bd-border-draw');
			requestAnimationFrame(() =>
				requestAnimationFrame(() => {
					mainBorder.style.strokeDashoffset = '0';
				})
			);
			borderAnimated = true;
		} catch {
			// Ignore measurement errors
		}
	}

	// 11. Click-to-fly division cities
	for (const city of BD_CITIES) {
		const [cx, cy] = proj([city.lon, city.lat]);
		const node = elSVG(
			'g',
			{
				class: 'bd-city-node',
				tabindex: 0,
				role: 'button',
				'aria-label': `Zoom to ${city.name}`
			},
			gCities
		);
		elSVG(
			'circle',
			{
				cx,
				cy,
				r: 2.5,
				class: 'bd-city-dot',
				fill: 'var(--surface)',
				stroke: 'var(--map-ink)',
				'stroke-width': 1.05,
				opacity: 0.82
			},
			node
		);
		const lbl = elSVG(
			'text',
			{
				x: cx + (city.dx ?? 0),
				y: cy + (city.dy ?? -7),
				'text-anchor': city.anchor ?? 'middle',
				'font-family': "'EB Garamond', Georgia, serif",
				'font-size': 9.2,
				'data-base-font': 9.2,
				'font-weight': 600,
				'letter-spacing': 0.9,
				fill: 'var(--map-ink)',
				'paint-order': 'stroke',
				stroke: 'var(--bg-base)',
				'stroke-width': 2.6,
				'data-base-stroke': 2.6,
				'stroke-linejoin': 'round',
				class: 'bd-city-label bd-scale-font bd-scale-stroke',
				opacity: 0.78
			},
			node
		);
		lbl.textContent = city.name.toUpperCase();
		bindTooltip(
			node,
			`${city.name.toUpperCase()} • ${city.lat.toFixed(2)}° N, ${city.lon.toFixed(2)}° E  (click to focus)`,
			onShowTooltip,
			onHideTooltip
		);
		node.addEventListener('click', (ev) => {
			ev.stopPropagation();
			onCityFly(cx, cy);
		});
		node.addEventListener('keydown', (ev) => {
			const ke = ev as KeyboardEvent;
			if (ke.key === 'Enter' || ke.key === ' ') {
				ke.preventDefault();
				onCityFly(cx, cy);
			}
		});
	}

	// 12. Narayanganj Base Camp Pin + Enlarged Brass Portrait Medallion + Live Clock
	if (showPinOverlay) {
		const [dx, dy] = proj(PROFILE.dhakaCoords);
		const px = Math.min(726, dx + 236);
		const py = Math.max(152, dy - 165);
		const pR = 76;
		elSVG('circle', { cx: px, cy: py, r: pR }, gPClip);

		const ang = Math.atan2(py - dy, px - dx);
		elSVG(
			'line',
			{
				x1: dx + Math.cos(ang) * 11,
				y1: dy + Math.sin(ang) * 11,
				x2: px - Math.cos(ang) * (pR + 8),
				y2: py - Math.sin(ang) * (pR + 8),
				stroke: 'var(--brass)',
				'stroke-width': 1.05,
				opacity: 0.9
			},
			gDhaka
		);

		const pinG = elSVG('g', { transform: `translate(${dx}, ${dy})`, style: 'cursor:pointer;' }, gDhaka);
		elSVG('circle', { r: 12, fill: 'var(--accent)', class: 'beacon-ring' }, pinG);
		elSVG(
			'circle',
			{
				r: 13.5,
				fill: 'var(--accent-soft)',
				'fill-opacity': 0.34,
				stroke: 'var(--accent)',
				'stroke-opacity': 0.5,
				'stroke-width': 0.95
			},
			pinG
		);
		elSVG(
			'circle',
			{ r: 7.2, fill: 'var(--accent-soft)', stroke: 'var(--accent)', 'stroke-width': 1.2 },
			pinG
		);
		elSVG(
			'path',
			{
				d: 'M0 -1.5 C-6.4 -8.8, -10.2 -14.5, -10.2 -19.8 A10.2 10.2 0 1 1 10.2 -19.8 C10.2 -14.5, 6.4 -8.8, 0 -1.5 Z',
				fill: 'var(--accent)',
				stroke: 'var(--surface)',
				'stroke-width': 1.3
			},
			pinG
		);
		elSVG('circle', { cy: -19.8, r: 3.4, fill: 'var(--surface)' }, pinG);
		bindTooltip(pinG, 'NARAYANGANJ BASE CAMP • Click to copy email', onShowTooltip, onHideTooltip);
		pinG.addEventListener('click', (ev) => {
			ev.stopPropagation();
			onPinClick();
		});

		const badgeG = elSVG('g', { transform: `translate(${dx - 82}, ${dy + 17})` }, gDhaka);
		elSVG(
			'rect',
			{
				width: 164,
				height: 31,
				rx: 2.5,
				fill: 'var(--surface)',
				'fill-opacity': 0.93,
				stroke: 'var(--border-strong)',
				'stroke-width': 0.85
			},
			badgeG
		);
		elSVG(
			'text',
			{
				x: 82,
				y: 13.5,
				'text-anchor': 'middle',
				'font-family': "'IBM Plex Mono', monospace",
				'font-size': 7.8,
				'font-weight': 600,
				'letter-spacing': 0.8,
				fill: 'var(--accent)'
			},
			badgeG
		).textContent = 'BASE CAMP • NARAYANGANJ';
		elSVG(
			'text',
			{
				x: 82,
				y: 24.5,
				'text-anchor': 'middle',
				'font-family': "'IBM Plex Mono', monospace",
				'font-size': 7.5,
				fill: 'var(--muted)'
			},
			badgeG
		).textContent = PROFILE.coordinates;

		const portG = elSVG(
			'g',
			{ class: 'portrait-group', transform: `translate(${px}, ${py})`, style: 'cursor:pointer;' },
			gDhaka
		);
		elSVG(
			'circle',
			{
				r: pR + 8.5,
				fill: 'var(--surface)',
				stroke: 'var(--brass)',
				'stroke-width': 2.1,
				filter: 'url(#bd-bezel-shadow)'
			},
			portG
		);
		elSVG(
			'circle',
			{
				r: pR + 4.5,
				fill: 'none',
				stroke: 'var(--brass-light)',
				'stroke-width': 0.8,
				opacity: 0.75
			},
			portG
		);
		elSVG(
			'circle',
			{
				r: pR + 1.2,
				fill: 'var(--surface-2)',
				stroke: 'var(--border-strong)',
				'stroke-width': 0.9
			},
			portG
		);
		portG.addEventListener('click', onPortraitClick);
		bindTooltip(
			portG,
			`${PROFILE.name.toUpperCase()} • Click to jump to Contact`,
			onShowTooltip,
			onHideTooltip
		);

		const camG = elSVG(
			'g',
			{
				class: 'portrait-inset-media',
				'clip-path': 'url(#bd-portrait-clip)',
				style: 'pointer-events:none;'
			},
			gDhaka
		);
		elSVG(
			'rect',
			{ x: px - pR, y: py - pR, width: pR * 2, height: pR * 2, fill: 'var(--surface-2)' },
			camG
		);
		elSVG(
			'circle',
			{
				cx: px,
				cy: py,
				r: pR - 8.5,
				fill: 'none',
				stroke: 'var(--brass)',
				'stroke-width': 0.9,
				'stroke-dasharray': '2.5 2.5'
			},
			camG
		);
		elSVG(
			'polygon',
			{
				points: `${px},${py - 37} ${px + 4},${py - 26} ${px},${py - 29} ${px - 4},${py - 26}`,
				fill: 'var(--brass)'
			},
			camG
		);
		elSVG(
			'text',
			{
				x: px,
				y: py + 11,
				'text-anchor': 'middle',
				'font-family': "'EB Garamond', Georgia, serif",
				'font-size': 38,
				'font-weight': 700,
				fill: 'var(--accent)'
			},
			camG
		).textContent = 'S';
		elSVG(
			'text',
			{
				x: px,
				y: py + 26.5,
				'text-anchor': 'middle',
				'font-family': "'IBM Plex Mono', monospace",
				'font-size': 7.2,
				'letter-spacing': 1.6,
				fill: 'var(--muted)'
			},
			camG
		).textContent = 'NARAYANGANJ';

		if (PROFILE.portraitUrl) {
			const img = elSVG(
				'image',
				{
					href: PROFILE.portraitUrl,
					x: px - pR,
					y: py - pR,
					width: pR * 2,
					height: pR * 2,
					preserveAspectRatio: 'xMidYMid slice'
				},
				camG
			);
			img.addEventListener('error', () => img.remove());
		}

		const clkG = elSVG('g', { transform: `translate(${px - 84}, ${py + pR + 16})` }, gDhaka);
		elSVG(
			'rect',
			{
				width: 168,
				height: 24,
				rx: 2.2,
				fill: 'var(--surface)',
				'fill-opacity': 0.94,
				stroke: 'var(--border-strong)',
				'stroke-width': 0.85
			},
			clkG
		);
		elSVG(
			'text',
			{
				id: 'bd-dhaka-clock-svg',
				x: 84,
				y: 15.5,
				'text-anchor': 'middle',
				'font-family': "'IBM Plex Mono', monospace",
				'font-size': 8.4,
				'font-weight': 600,
				'letter-spacing': 0.5,
				fill: 'var(--ink)'
			},
			clkG
		).textContent = getDhakaTimeText();
	}

	renderBDGraticuleLabels(svg, proj, transform);
	applyBDSemanticZoom(svg, transform);
	const caption = svg.querySelector('#bd-map-source-caption');
	if (caption) caption.textContent = sourceLabel;
	return borderAnimated;
}
