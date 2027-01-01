<script lang="ts">
	import { onMount } from 'svelte';
	import { NAV_STOPS, TRAIL_PATH_D } from '#lib/data/navigation.js';
	import { atlas } from '#lib/state/atlas.svelte.js';

	let progressPathEl: SVGPathElement | undefined = $state();
	let northArrowEl: SVGGElement | undefined = $state();
	let trailPathLen = $state(0);
	let trailStopLengths = $state<number[]>([]);

	const activeIdx = $derived(
		Math.max(
			0,
			NAV_STOPS.findIndex((s) => s.id === atlas.activeSectionId)
		)
	);
	const fraction = $derived(NAV_STOPS.length > 1 ? activeIdx / (NAV_STOPS.length - 1) : 0);
	const dashOffset = $derived.by(() => {
		if (!trailPathLen) return 0;
		const targetLen =
			trailStopLengths.length === NAV_STOPS.length
				? trailStopLengths[activeIdx]
				: trailPathLen * fraction;
		return Math.max(0, trailPathLen - targetLen);
	});

	onMount(() => {
		if (progressPathEl && typeof progressPathEl.getTotalLength === 'function') {
			try {
				const len = progressPathEl.getTotalLength();
				trailPathLen = len;
				trailStopLengths = NAV_STOPS.map((stop, idx) => {
					if (idx === 0) return 0;
					if (idx === NAV_STOPS.length - 1) return len;
					let bestLen = (idx / (NAV_STOPS.length - 1)) * len;
					let minDist = Infinity;
					for (let i = 0; i <= 260; i++) {
						const l = (i / 260) * len;
						const pt = progressPathEl!.getPointAtLength(l);
						const dist = Math.hypot(pt.x - stop.x, pt.y - stop.y);
						if (dist < minDist) {
							minDist = dist;
							bestLen = l;
						}
					}
					return bestLen;
				});
			} catch {
				trailPathLen = 0;
			}
		}

		// Compass North Arrow gentle mouse tilt
		const onMove = (e: MouseEvent) => {
			if (atlas.reducedMotion || !northArrowEl) return;
			const tilt = Math.max(-14, Math.min(14, (e.clientX / window.innerWidth - 0.5) * 24));
			northArrowEl.style.transform = `rotate(${tilt.toFixed(1)}deg)`;
		};
		window.addEventListener('mousemove', onMove, { passive: true });

		// Rock-solid scroll-position spy (never misses a section on fast scroll, hash jump, or short viewports)
		let spyRaf = 0;
		const updateActiveFromScroll = () => {
			if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40) {
				atlas.activeSectionId = 'contact';
				return;
			}
			if (window.scrollY < 40) {
				atlas.activeSectionId = NAV_STOPS[0].id;
				return;
			}
			const probeY = window.innerHeight * 0.38;
			let current = NAV_STOPS[0].id;
			for (const stop of NAV_STOPS) {
				const el = document.getElementById(stop.id);
				if (!el) continue;
				const rect = el.getBoundingClientRect();
				if (rect.top <= probeY) {
					current = stop.id;
				}
			}
			atlas.activeSectionId = current;
		};

		const onScroll = () => {
			if (spyRaf) return;
			spyRaf = requestAnimationFrame(() => {
				spyRaf = 0;
				updateActiveFromScroll();
			});
		};

		updateActiveFromScroll();
		requestAnimationFrame(updateActiveFromScroll);
		window.addEventListener('scroll', onScroll, { passive: true });
		window.addEventListener('resize', onScroll, { passive: true });
		window.addEventListener('hashchange', onScroll);

		return () => {
			if (spyRaf) cancelAnimationFrame(spyRaf);
			window.removeEventListener('mousemove', onMove);
			window.removeEventListener('scroll', onScroll);
			window.removeEventListener('resize', onScroll);
			window.removeEventListener('hashchange', onScroll);
		};
	});
</script>

<!-- Desktop Left Floating Curved Expedition Trail Nav -->
<aside
	aria-label="Expedition Trail Navigation"
	class="pointer-events-none fixed left-[20px] top-1/2 z-40 hidden w-[92px] -translate-y-1/2 flex-col items-center select-none lg:flex"
>
	<a
		href="#base-camp"
		aria-label="Shahin Alam — Back to Base Camp"
		class="group pointer-events-auto mb-4 block focus:outline-none"
		onclick={(e) => {
			e.preventDefault();
			atlas.scrollToSection('base-camp');
		}}
	>
		<svg
			width="50"
			height="50"
			viewBox="0 0 64 64"
			fill="none"
			class="block transition-transform duration-300 group-hover:scale-105"
			role="img"
			aria-label="Minimalist two-tone compass S logo"
		>
			<path
				d="M 39.2 11.4 A 22 22 0 1 1 24.8 11.4"
				stroke="var(--logo-ring)"
				stroke-width="2.1"
				stroke-linecap="round"
			/>
			<line
				x1="50.5"
				y1="32"
				x2="57.5"
				y2="32"
				stroke="var(--brass-bright)"
				stroke-width="1.8"
				stroke-linecap="round"
			/>
			<line
				x1="32"
				y1="50.5"
				x2="32"
				y2="57.5"
				stroke="var(--brass-bright)"
				stroke-width="1.8"
				stroke-linecap="round"
			/>
			<line
				x1="6.5"
				y1="32"
				x2="13.5"
				y2="32"
				stroke="var(--brass-bright)"
				stroke-width="1.8"
				stroke-linecap="round"
			/>
			<g bind:this={northArrowEl} class="logo-north-arrow">
				<path d="M 32 3 L 26 14.5 L 32 12 Z" fill="var(--brass-bright)" />
				<path d="M 32 3 L 38 14.5 L 32 12 Z" fill="var(--logo-ring)" />
			</g>
			<path
				d="M 27.6 19.8 C 21.5 21.1, 20.5 27.6, 26.8 30.8 C 31.4 33.1, 38.4 34.8, 39.8 40.2 C 40.9 44.2, 38.5 47.2, 35.1 48.2 C 37.6 45.6, 37.4 40.8, 33.2 38.3 C 28.5 35.5, 22.8 33.2, 21.4 27.4 C 20.3 22.9, 23.4 19.6, 27.6 19.8 Z"
				fill="var(--logo-s-main)"
			/>
			<path
				d="M 28.9 19.5 C 33.2 18.2, 39.2 18.8, 41.4 22.6 L 38.4 24.1 C 36.7 21.4, 33.0 20.7, 29.8 21.9 C 26.8 23.0, 26.4 26.3, 29.3 28.1 L 27.8 29.6 C 24.4 27.3, 24.3 21.0, 28.9 19.5 Z"
				fill="var(--logo-s-gold)"
			/>
			<path
				d="M 33.8 47.9 C 29.4 49.0, 23.6 48.1, 21.5 44.1 L 24.5 42.6 C 26.3 45.4, 29.9 46.2, 33.0 45.1 C 35.9 44.0, 36.3 40.8, 33.4 39.0 L 34.9 37.5 C 38.3 39.8, 38.4 46.3, 33.8 47.9 Z"
				fill="var(--logo-s-gold)"
			/>
			<line
				x1="41.4"
				y1="22.6"
				x2="41.4"
				y2="26.5"
				stroke="var(--logo-s-gold)"
				stroke-width="1.6"
				stroke-linecap="round"
			/>
			<line
				x1="21.5"
				y1="40.2"
				x2="21.5"
				y2="44.1"
				stroke="var(--logo-s-gold)"
				stroke-width="1.6"
				stroke-linecap="round"
			/>
		</svg>
	</a>

	<div class="pointer-events-none relative h-[468px] w-[88px]">
		<svg
			viewBox="0 0 88 468"
			width="88"
			height="468"
			class="block overflow-visible"
			fill="none"
			aria-hidden="true"
		>
			<path
				d={TRAIL_PATH_D}
				stroke="var(--border-strong)"
				stroke-width="1.6"
				stroke-dasharray="4 5"
				stroke-linecap="round"
			/>
			<path
				bind:this={progressPathEl}
				class="trail-progress-path"
				d={TRAIL_PATH_D}
				stroke="var(--accent)"
				stroke-width="2.2"
				stroke-linecap="round"
				style:stroke-dasharray={trailPathLen || undefined}
				style:stroke-dashoffset={trailPathLen ? dashOffset : undefined}
			/>
		</svg>

		<div class="pointer-events-none absolute inset-0">
			{#each NAV_STOPS as stop, idx (stop.id)}
				{const isActive = $derived(idx === activeIdx)}
				{const isCompleted = $derived(idx < activeIdx)}
				<button
					type="button"
					style:left="{stop.x}px"
					style:top="{stop.y}px"
					class={['trail-node-btn', { active: isActive, completed: isCompleted }]}
					aria-label={stop.label}
					aria-current={isActive ? 'location' : undefined}
					onclick={() => atlas.scrollToSection(stop.id)}
				>
					<svg width="15" height="15" viewBox="0 0 24 24" aria-hidden="true">
						{@html stop.icon}
					</svg>
					<span class="trail-tooltip">{stop.label}</span>
				</button>
			{/each}
		</div>
	</div>
</aside>

<!-- Mobile Bottom Floating Trail Pill (< 1024px) -->
<nav
	aria-label="Mobile Expedition Trail Navigation"
	class="pointer-events-none fixed inset-x-3 bottom-3 z-40 flex flex-col items-center gap-1.5 lg:hidden"
>
	<span
		class="bg-surface border-strong text-ink rounded-full border px-2.5 py-0.5 font-mono text-[9.5px] tracking-wider uppercase shadow-sm"
	>
		{NAV_STOPS[activeIdx].label}
	</span>
	<div
		class="border-strong pointer-events-auto relative flex w-full max-w-md items-center rounded-full border px-3 py-2 shadow-lg"
		style="background-color: var(--glass-bg); backdrop-filter: blur(8px);"
	>
		<span
			class="border-strong pointer-events-none absolute top-1/2 right-6 left-6 h-px -translate-y-1/2 border-t border-dashed"
			aria-hidden="true"
		></span>
		<span
			class="pointer-events-none absolute top-1/2 left-6 h-[2px] -translate-y-1/2 transition-all duration-500"
			style="width: calc((100% - 48px) * {fraction}); background-color: var(--accent);"
			aria-hidden="true"
		></span>
		<div class="relative z-10 flex w-full items-center justify-between">
			{#each NAV_STOPS as stop, idx (stop.id)}
				<button
					type="button"
					class={['mob-node-btn', { active: idx === activeIdx }]}
					aria-label={stop.label}
					onclick={() => atlas.scrollToSection(stop.id)}
				>
					<svg width="13.5" height="13.5" viewBox="0 0 24 24" aria-hidden="true">
						{@html stop.icon}
					</svg>
				</button>
			{/each}
		</div>
	</div>
</nav>
