export function mulberry32(seed: number): () => number {
	let a = seed >>> 0;
	return () => {
		a |= 0;
		a = (a + 0x6d2b79f5) | 0;
		let t = Math.imul(a ^ (a >>> 15), 1 | a);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

export function fracturePolyline(
	pts: [number, number][],
	depth: number,
	roughness: number,
	seed: number
): [number, number][] {
	const rand = mulberry32(seed);
	let cur: [number, number][] = pts.map((p) => [p[0], p[1]]);
	for (let d = 0; d < depth; d++) {
		const next: [number, number][] = [cur[0]];
		const scale = roughness * Math.pow(0.56, d);
		for (let i = 0; i < cur.length - 1; i++) {
			const p0 = cur[i];
			const p1 = cur[i + 1];
			const dx = p1[0] - p0[0];
			const dy = p1[1] - p0[1];
			const len = Math.hypot(dx, dy);
			if (len > 0.0001) {
				const nx = -dy / len;
				const ny = dx / len;
				const jitter = (rand() - 0.5) * 2 * len * scale;
				next.push([(p0[0] + p1[0]) * 0.5 + nx * jitter, (p0[1] + p1[1]) * 0.5 + ny * jitter]);
			}
			next.push(p1);
		}
		cur = next;
	}
	return cur;
}

export function resamplePolyline(pts: [number, number][], samples: number): [number, number][] {
	if (!pts || pts.length < 2) return pts || [];
	const cum = [0];
	for (let i = 1; i < pts.length; i++) {
		cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
	}
	const total = cum[cum.length - 1] || 1;
	const out: [number, number][] = [];
	let seg = 0;
	for (let i = 0; i <= samples; i++) {
		const target = (i / samples) * total;
		while (seg < cum.length - 2 && cum[seg + 1] < target) seg++;
		const segLen = cum[seg + 1] - cum[seg] || 1;
		const t = (target - cum[seg]) / segLen;
		out.push([
			pts[seg][0] + (pts[seg + 1][0] - pts[seg][0]) * t,
			pts[seg][1] + (pts[seg + 1][1] - pts[seg][1]) * t
		]);
	}
	return out;
}
