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

	let triggered = false;
	const trigger = () => {
		if (triggered) return;
		triggered = true;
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

	if (reduced || typeof window === 'undefined') {
		trigger();
		return;
	}

	// Use layout-based viewport check (immune to clip-path: inset(...) zero-paint clipping in IntersectionObserver)
	let rafId = 0;
	const cleanup = () => {
		if (rafId) {
			cancelAnimationFrame(rafId);
			rafId = 0;
		}
		window.removeEventListener('scroll', schedule);
		window.removeEventListener('resize', schedule);
		window.removeEventListener('hashchange', schedule);
	};

	const check = () => {
		rafId = 0;
		if (triggered) {
			cleanup();
			return;
		}
		const rect = node.getBoundingClientRect();
		const vh = window.innerHeight || document.documentElement.clientHeight;
		if (rect.top < vh - 32 && rect.bottom > 0) {
			trigger();
			cleanup();
		}
	};

	const schedule = () => {
		if (!rafId && !triggered) {
			rafId = requestAnimationFrame(check);
		}
	};

	window.addEventListener('scroll', schedule, { passive: true });
	window.addEventListener('resize', schedule, { passive: true });
	window.addEventListener('hashchange', schedule, { passive: true });

	// Initial check for elements already inside the viewport on load / reload
	requestAnimationFrame(check);

	return cleanup;
}
