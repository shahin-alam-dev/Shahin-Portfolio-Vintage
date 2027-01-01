export function reveal(node: HTMLElement) {
	const reduced =
		typeof window !== 'undefined' &&
		window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

	const inkPaths = Array.from(node.querySelectorAll<SVGGeometryElement>('.ink-draw-path'));
	const origDashes = new Map<SVGGeometryElement, string>();

	if (!reduced) {
		for (const path of inkPaths) {
			if (typeof path.getTotalLength !== 'function') continue;
			try {
				const len = path.getTotalLength();
				origDashes.set(path, path.getAttribute('stroke-dasharray') || '');
				path.style.strokeDasharray = String(len);
				path.style.strokeDashoffset = String(len);
			} catch {
				// Ignore SVG measurement errors
			}
		}
	}

	const trigger = () => {
		node.classList.add('visible');
		if (reduced) return;
		for (const path of inkPaths) {
			if (path.dataset.drawn) continue;
			path.dataset.drawn = '1';
			path.style.strokeDashoffset = '0';
			const orig = origDashes.get(path);
			if (orig) {
				setTimeout(() => {
					path.style.strokeDasharray = orig;
				}, 1350);
			}
		}
	};

	if (reduced) {
		trigger();
		return;
	}

	const obs = new IntersectionObserver(
		(entries) => {
			for (const entry of entries) {
				if (entry.isIntersecting) {
					trigger();
					obs.unobserve(node);
				}
			}
		},
		{ threshold: 0.1 }
	);

	obs.observe(node);
	return () => {
		obs.disconnect();
	};
}
