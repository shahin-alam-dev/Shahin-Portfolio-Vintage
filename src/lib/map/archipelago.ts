import { line as d3Line, curveCatmullRomClosed } from 'd3-shape';
import { mulberry32 } from '#lib/map/geometry.js';

export type Pt = [number, number];

function signedArea(pts: Pt[]): number {
	let area = 0;
	for (let i = 0; i < pts.length; i++) {
		const [x1, y1] = pts[i];
		const [x2, y2] = pts[(i + 1) % pts.length];
		area += x1 * y2 - x2 * y1;
	}
	return area / 2;
}

/**
 * Deterministically subdivide and fracture a closed coastline polygon so capes,
 * coves, and jagged headlands look hand-engraved rather than circular blobs.
 */
export function buildCoastline(
	base: Pt[],
	depth: number,
	roughness: number,
	seed: number
): Pt[] {
	const rand = mulberry32(seed);
	let cur: Pt[] = base.map(([x, y]) => [x, y]);

	for (let d = 0; d < depth; d++) {
		const next: Pt[] = [];
		const scale = roughness * Math.pow(0.56, d);
		for (let i = 0; i < cur.length; i++) {
			const p0 = cur[i];
			const p1 = cur[(i + 1) % cur.length];
			next.push(p0);
			const dx = p1[0] - p0[0];
			const dy = p1[1] - p0[1];
			const len = Math.hypot(dx, dy);
			if (len > 4) {
				const nx = -dy / len;
				const ny = dx / len;
				const t = 0.36 + rand() * 0.28;
				const jitter = (rand() - 0.5) * 2 * len * scale;
				next.push([p0[0] + dx * t + nx * jitter, p0[1] + dy * t + ny * jitter]);
			}
		}
		cur = next;
	}
	return cur;
}

/**
 * Smooth a closed polygon gently using Laplacian averaging so offshore
 * bathymetry softens sharp capes and fills deep bays naturally.
 */
export function smoothClosedPolygon(pts: Pt[], iterations: number, factor = 0.38): Pt[] {
	let cur = pts.map(([x, y]) => [x, y] as Pt);
	const n = cur.length;
	for (let it = 0; it < iterations; it++) {
		const next: Pt[] = new Array(n);
		for (let i = 0; i < n; i++) {
			const prev = cur[(i - 1 + n) % n];
			const p = cur[i];
			const nxt = cur[(i + 1) % n];
			const avgX = (prev[0] + nxt[0]) * 0.5;
			const avgY = (prev[1] + nxt[1]) * 0.5;
			next[i] = [p[0] + (avgX - p[0]) * factor, p[1] + (avgY - p[1]) * factor];
		}
		cur = next;
	}
	return cur;
}

/**
 * Offset a closed polygon outward along its averaged vertex normals
 * (respecting polygon winding order), producing genuine nautical contours.
 */
export function offsetCoastline(pts: Pt[], distance: number, smoothPasses = 4): Pt[] {
	const n = pts.length;
	// In SVG y-down coords, clockwise winding has positive signedArea.
	// For clockwise: tangent (tx, ty) has outward normal (ty, -tx).
	const sign = signedArea(pts) >= 0 ? 1 : -1;
	const out: Pt[] = new Array(n);

	for (let i = 0; i < n; i++) {
		const prev = pts[(i - 1 + n) % n];
		const nxt = pts[(i + 1) % n];
		const dx = nxt[0] - prev[0];
		const dy = nxt[1] - prev[1];
		const mag = Math.hypot(dx, dy) || 1;
		const nx = (dy / mag) * sign;
		const ny = (-dx / mag) * sign;
		out[i] = [pts[i][0] + nx * distance, pts[i][1] + ny * distance];
	}

	return smoothPasses > 0 ? smoothClosedPolygon(out, smoothPasses, 0.44) : out;
}

export function polygonToPath(pts: Pt[]): string {
	return d3Line<Pt>().curve(curveCatmullRomClosed.alpha(0.5))(pts) || '';
}

/**
 * Build a gently inset faint elevation contour line inside an island.
 */
export function buildInnerRidge(pts: Pt[], inset: number, smoothPasses = 8): string {
	const inner = offsetCoastline(pts, -inset, smoothPasses);
	return polygonToPath(inner);
}

/**
 * Generate a full set of engraved coastline paths: main shore + outer bathymetry.
 */
export interface EngravedCoastGeometry {
	shorePath: string;
	contourPaths: string[];
	ridgePath: string;
}

export function generateIslandGeometry(
	base: Pt[],
	seed: number,
	options: {
		depth?: number;
		roughness?: number;
		contourOffsets?: number[];
		ridgeInset?: number;
	} = {}
): EngravedCoastGeometry {
	const {
		depth = 2,
		roughness = 0.24,
		contourOffsets = [7, 14, 22, 31],
		ridgeInset = 18
	} = options;

	const raw = buildCoastline(base, depth, roughness, seed);
	const shorePts = smoothClosedPolygon(raw, 1, 0.22);
	const shorePath = polygonToPath(shorePts);

	const contourPaths = contourOffsets.map((dist, idx) =>
		polygonToPath(offsetCoastline(shorePts, dist, 5 + idx * 3))
	);

	// Soft elevation hint inside island (kept away from label/pin)
	const ridgePath = ridgeInset > 0 ? buildInnerRidge(shorePts, ridgeInset, 8) : '';

	return { shorePath, contourPaths, ridgePath };
}
