<script lang="ts">
	import { onMount } from 'svelte';
	import { select } from 'd3-selection';
	import 'd3-transition';
	import { zoom, zoomIdentity, type ZoomBehavior } from 'd3-zoom';
	import { feature as topoFeature } from 'topojson-client';
	import type { Feature } from 'geojson';
	import type { Topology, GeometryCollection } from 'topojson-specification';
	import { FALLBACK_BD_GEOJSON } from '#lib/data/bd-atlas.js';
	import {
		applyBDSemanticZoom,
		createBDProjection,
		getDhakaTimeText,
		renderBangladeshAtlas,
		renderBDGraticuleLabels,
		type ZoomState
	} from '#lib/map/copperplate.js';
	import { atlas } from '#lib/state/atlas.svelte.js';

	let svgEl: SVGSVGElement | undefined = $state();
	let viewportEl: SVGGElement | undefined = $state();

	let bdFeature: Feature = FALLBACK_BD_GEOJSON;
	let bdSourceLabel = 'BANGLADESH • COPPERPLATE SURVEY';
	let showOfflineIslands = true;
	let showPinOverlay = $state(true);
	let borderAnimated = false;
	let zoomState: ZoomState = { x: 0, y: 0, k: 1 };
	let zoomBehavior: ZoomBehavior<SVGSVGElement, unknown> | null = null;

	// Tooltip
	let tooltipVisible = $state(false);
	let tooltipText = $state('');
	let tooltipX = $state(0);
	let tooltipY = $state(0);

	// Zoom hint
	let showZoomHint = $state(false);
	let hintTimer: ReturnType<typeof setTimeout> | null = null;

	function showTooltip(text: string, clientX: number, clientY: number) {
		tooltipText = text;
		tooltipX = Math.min(clientX + 12, window.innerWidth - 220);
		tooltipY = Math.max(clientY - 30, 8);
		tooltipVisible = true;
	}

	function hideTooltip() {
		tooltipVisible = false;
	}

	function redraw() {
		if (!svgEl) return;
		borderAnimated = renderBangladeshAtlas({
			svg: svgEl,
			feature: bdFeature,
			sourceLabel: bdSourceLabel,
			showOfflineIslands,
			showPinOverlay,
			isDark: atlas.theme === 'dark',
			reducedMotion: atlas.reducedMotion,
			transform: zoomState,
			borderAlreadyAnimated: borderAnimated,
			onCityFly: (cx, cy) => {
				if (!svgEl || !zoomBehavior) return;
				const k = 2.6;
				const tx = 430 - cx * k;
				const ty = 380 - cy * k;
				select(svgEl)
					.transition()
					.duration(550)
					.call(zoomBehavior.transform, zoomIdentity.translate(tx, ty).scale(k));
			},
			onPinClick: () => atlas.copyEmail(),
			onPortraitClick: () => atlas.scrollToSection('contact'),
			onShowTooltip: showTooltip,
			onHideTooltip: hideTooltip
		});
	}

	async function fetchJSONTimeout(url: string, ms = 6500) {
		const ctrl = new AbortController();
		const timer = setTimeout(() => ctrl.abort(), ms);
		try {
			const res = await fetch(url, { signal: ctrl.signal });
			clearTimeout(timer);
			if (!res.ok) throw new Error(`HTTP ${res.status}`);
			return await res.json();
		} catch (e) {
			clearTimeout(timer);
			throw e;
		}
	}

	async function loadHighResBoundary() {
		try {
			const cached = localStorage.getItem('bd-adm0-geojson-v1');
			if (cached) {
				const parsed = JSON.parse(cached) as { feat?: Feature; label?: string };
				if (parsed?.feat?.geometry) {
					bdFeature = parsed.feat;
					showOfflineIslands = parsed.feat.geometry.type !== 'MultiPolygon';
					bdSourceLabel = parsed.label || 'BANGLADESH • CACHED ADM0';
				}
			}
		} catch {
			// Ignore cache errors
		}

		redraw();
		if (bdSourceLabel.includes('GEOBOUNDARIES') || bdSourceLabel.includes('NATURAL EARTH')) return;

		const sources: { label: string; url: string; parse: (data: unknown) => Feature | null }[] = [
			{
				label: 'BANGLADESH • GEOBOUNDARIES ADM0',
				url: 'https://cdn.jsdelivr.net/gh/wmgeolab/geoBoundaries@9469f09/releaseData/gbOpen/BGD/ADM0/geoBoundaries-BGD-ADM0.geojson',
				parse: (j) => {
					const obj = j as { type?: string; features?: Feature[] };
					return obj.type === 'FeatureCollection' ? (obj.features?.[0] ?? null) : (j as Feature);
				}
			},
			{
				label: 'BANGLADESH • NATURAL EARTH 1:10M',
				url: 'https://cdn.jsdelivr.net/npm/world-atlas@2/countries-10m.json',
				parse: (w) => {
					const topo = w as Topology<{ countries: GeometryCollection<{ name?: string }> }>;
					const fc = topoFeature(topo, topo.objects.countries);
					return (
						fc.features.find(
							(f) => String(f.id) === '050' || f.properties?.name === 'Bangladesh'
						) ?? null
					);
				}
			}
		];

		for (const src of sources) {
			try {
				const feat = src.parse(await fetchJSONTimeout(src.url));
				if (feat?.geometry) {
					bdFeature = feat;
					showOfflineIslands = feat.geometry.type !== 'MultiPolygon';
					bdSourceLabel = src.label;
					try {
						localStorage.setItem(
							'bd-adm0-geojson-v1',
							JSON.stringify({ feat, label: src.label })
						);
					} catch {
						// Ignore quota errors
					}
					redraw();
					return;
				}
			} catch {
				// Fall through to next source or offline fallback
			}
		}
	}

	function zoomIn() {
		if (!svgEl || !zoomBehavior) return;
		select(svgEl).transition().duration(240).call(zoomBehavior.scaleBy, 1.38);
	}

	function zoomOut() {
		if (!svgEl || !zoomBehavior) return;
		select(svgEl).transition().duration(240).call(zoomBehavior.scaleBy, 0.72);
	}

	function zoomReset() {
		if (!svgEl || !zoomBehavior) return;
		select(svgEl).transition().duration(360).call(zoomBehavior.transform, zoomIdentity);
	}

	function togglePin() {
		showPinOverlay = !showPinOverlay;
		redraw();
	}

	// React cleanly to theme switches
	$effect(() => {
		void atlas.theme;
		if (svgEl) redraw();
	});

	onMount(() => {
		if (!svgEl || !viewportEl) return;
		const proj = createBDProjection();

		zoomBehavior = zoom<SVGSVGElement, unknown>()
			.scaleExtent([1, 5.5])
			.translateExtent([
				[-200, -140],
				[1080, 900]
			])
			.filter((ev: Event) => {
				if (ev.type === 'wheel') {
					const we = ev as WheelEvent;
					if (we.ctrlKey || we.metaKey) return true;
					showZoomHint = true;
					if (hintTimer) clearTimeout(hintTimer);
					hintTimer = setTimeout(() => {
						showZoomHint = false;
					}, 1400);
					return false;
				}
				if (ev.type === 'touchstart') {
					const te = ev as TouchEvent;
					if (zoomState.k <= 1.02 && te.touches.length < 2) return false;
				}
				return !(ev as MouseEvent).button;
			})
			.on('zoom', (ev) => {
				zoomState = { x: ev.transform.x, y: ev.transform.y, k: ev.transform.k };
				select(viewportEl!).attr('transform', ev.transform.toString());
				renderBDGraticuleLabels(svgEl!, proj, zoomState);
				applyBDSemanticZoom(svgEl!, zoomState);
			});

		const d3Svg = select(svgEl);
		d3Svg.call(zoomBehavior);
		d3Svg.on('dblclick.zoom', () => {
			if (zoomBehavior) {
				d3Svg.transition().duration(380).call(zoomBehavior.transform, zoomIdentity);
			}
		});

		loadHighResBoundary();

		const clockTimer = setInterval(() => {
			const el = svgEl?.querySelector('#bd-dhaka-clock-svg');
			if (el) el.textContent = getDhakaTimeText();
		}, 1000);

		let resizeTimer: ReturnType<typeof setTimeout> | null = null;
		const onResize = () => {
			if (resizeTimer) clearTimeout(resizeTimer);
			resizeTimer = setTimeout(() => redraw(), 220);
		};
		window.addEventListener('resize', onResize);

		return () => {
			clearInterval(clockTimer);
			if (hintTimer) clearTimeout(hintTimer);
			if (resizeTimer) clearTimeout(resizeTimer);
			window.removeEventListener('resize', onResize);
		};
	});
</script>

<div class="relative aspect-[860/760] w-full max-w-[680px]">
	<!-- Floating Tooltip for Rivers & Division Dots -->
	{#if tooltipVisible}
		<div
			class="pointer-events-none fixed z-50 rounded-sm border px-2.5 py-1 font-mono text-[10px] tracking-wide whitespace-nowrap shadow-md"
			style="left: {tooltipX}px; top: {tooltipY}px; background-color: var(--surface); border-color: var(--border-strong); color: var(--ink);"
		>
			{tooltipText}
		</div>
	{/if}

	<!-- Subtle Ctrl+Scroll hint -->
	<div
		class={[
			'border-strong text-ink pointer-events-none absolute top-3 left-1/2 z-20 -translate-x-1/2 rounded-full border px-3 py-1 font-mono text-[10px] whitespace-nowrap shadow-sm transition-opacity duration-300',
			{ 'opacity-0': !showZoomHint }
		]}
		style="background-color: var(--glass-bg); backdrop-filter: blur(6px);"
	>
		Hold Ctrl/⌘ + Scroll to zoom map
	</div>

	<!-- Compact Bottom-Right Map Controls -->
	<div class="absolute right-2 bottom-2 z-20 flex items-center gap-1 sm:right-3 sm:bottom-3">
		<button
			type="button"
			class="border-strong text-ink hover:bg-surface-2 inline-flex h-7 items-center gap-1 rounded-sm border px-2 font-mono text-[9.5px] tracking-wider uppercase shadow-sm transition-all"
			style="background-color: var(--glass-bg); backdrop-filter: blur(6px);"
			style:opacity={showPinOverlay ? 1 : 0.6}
			title="Toggle Narayanganj Base Camp Pin & Portrait"
			onclick={togglePin}
		>
			<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
				<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
				<circle cx="12" cy="10" r="3" />
			</svg>
			<span class="hidden sm:inline">Pin</span>
		</button>
		<button
			type="button"
			class="border-strong text-ink hover:bg-surface-2 flex h-7 w-7 items-center justify-center rounded-sm border font-mono text-sm leading-none shadow-sm"
			style="background-color: var(--glass-bg); backdrop-filter: blur(6px);"
			aria-label="Zoom in map"
			title="Zoom in"
			onclick={zoomIn}>+</button
		>
		<button
			type="button"
			class="border-strong text-ink hover:bg-surface-2 flex h-7 w-7 items-center justify-center rounded-sm border font-mono text-sm leading-none shadow-sm"
			style="background-color: var(--glass-bg); backdrop-filter: blur(6px);"
			aria-label="Zoom out map"
			title="Zoom out"
			onclick={zoomOut}>−</button
		>
		<button
			type="button"
			class="border-strong text-ink hover:bg-surface-2 flex h-7 items-center justify-center rounded-sm border px-2 font-mono text-[10px] shadow-sm"
			style="background-color: var(--glass-bg); backdrop-filter: blur(6px);"
			aria-label="Reset map view"
			title="Reset view"
			onclick={zoomReset}>⟲</button
		>
	</div>

	<!-- Standalone Copperplate SVG Canvas -->
	<svg
		bind:this={svgEl}
		class="bd-atlas-svg"
		viewBox="0 0 860 760"
		preserveAspectRatio="xMidYMid meet"
		role="img"
		aria-label="Vintage copperplate engraved map of Bangladesh showing accurate borders, Sundarbans delta, braided Jamuna-Padma-Meghna rivers, dense tributaries, topographic contours, antique compass rose, dynamic scale bar, and Narayanganj Base Camp pin"
	>
		<defs>
			<filter id="bd-copperplate-etch" x="-3%" y="-3%" width="106%" height="106%">
				<feTurbulence
					type="fractalNoise"
					baseFrequency="0.09"
					numOctaves="2"
					seed="14"
					result="noise"
				/>
				<feDisplacementMap
					in="SourceGraphic"
					in2="noise"
					scale="0.65"
					xChannelSelector="R"
					yChannelSelector="G"
				/>
			</filter>

			<filter id="bd-bezel-shadow" x="-20%" y="-20%" width="140%" height="140%">
				<feDropShadow dx="0" dy="4" stdDeviation="6" flood-color="#2D1E0E" flood-opacity="0.24" />
			</filter>

			<pattern
				id="bd-hill-hatch"
				width="5"
				height="5"
				patternTransform="rotate(36)"
				patternUnits="userSpaceOnUse"
			>
				<line x1="0" y1="0" x2="0" y2="5" stroke="var(--map-contour)" stroke-width="0.48" />
			</pattern>

			<pattern id="bd-char-stipple" width="4" height="4" patternUnits="userSpaceOnUse">
				<circle cx="1.2" cy="1.4" r="0.32" fill="var(--map-river-bank)" fill-opacity="0.28" />
				<circle cx="3.1" cy="3.0" r="0.28" fill="var(--map-river-bank)" fill-opacity="0.22" />
			</pattern>

			<pattern id="bd-mangrove-stipple" width="7" height="7" patternUnits="userSpaceOnUse">
				<circle cx="1.5" cy="2" r="0.65" fill="var(--accent)" fill-opacity="0.16" />
				<circle cx="5" cy="5.2" r="0.55" fill="var(--map-ink)" fill-opacity="0.14" />
			</pattern>

			<radialGradient id="bd-lantern-grad" cx="50%" cy="50%" r="50%">
				<stop offset="0%" stop-color="#D69E48" stop-opacity="0.22" />
				<stop offset="55%" stop-color="#D69E48" stop-opacity="0.06" />
				<stop offset="100%" stop-color="#D69E48" stop-opacity="0" />
			</radialGradient>

			<clipPath id="bd-land-clip"></clipPath>
			<clipPath id="bd-portrait-clip"></clipPath>
		</defs>

		<g bind:this={viewportEl}>
			<g id="bd-layer-graticule"></g>
			<g id="bd-layer-neighbors" class="bd-etch-target"></g>
			<g id="bd-layer-contours"></g>
			<g id="bd-layer-sea-ripples" class="bd-etch-target"></g>
			<g id="bd-layer-plate-labels"></g>
			<g id="bd-lantern-glow"></g>
			<g id="bd-layer-land"></g>

			<g clip-path="url(#bd-land-clip)">
				<g id="bd-layer-interior-contours"></g>
				<g id="bd-layer-mangrove"></g>
				<g id="bd-layer-lakes"></g>
				<g id="bd-layer-tributaries" class="bd-etch-target"></g>
				<g id="bd-layer-rivers" class="bd-etch-target"></g>
				<g id="bd-layer-river-chars" class="bd-etch-target"></g>
				<g id="bd-layer-river-labels" class="bd-river-name-label"></g>
				<g id="bd-layer-river-hits"></g>
			</g>

			<g id="bd-layer-islands" class="bd-etch-target"></g>
			<g id="bd-layer-border-ink" class="bd-etch-target"></g>
			<g id="bd-layer-cities"></g>
			<g id="bd-layer-dhaka-annotation"></g>
		</g>

		<g id="bd-layer-graticule-labels"></g>

		<!-- Ornate 8-Point Faceted Antique Compass Rose -->
		<g transform="translate(138, 636)">
			<circle
				r="38"
				fill="var(--surface)"
				fill-opacity="0.42"
				stroke="var(--map-compass-dark)"
				stroke-width="1.0"
			/>
			<circle r="34" fill="none" stroke="var(--map-compass-mid)" stroke-width="0.6" />
			<circle
				r="27.5"
				fill="none"
				stroke="var(--map-compass-mid)"
				stroke-width="0.55"
				stroke-dasharray="1.6 2.2"
			/>
			<g id="bd-compass-ticks"></g>
			<g stroke="var(--map-compass-dark)" stroke-width="0.45" stroke-linejoin="round">
				<polygon points="22.5,-22.5 5.4,-1.2 0,0" fill="var(--map-compass-mid)" />
				<polygon points="22.5,-22.5 1.2,-5.4 0,0" fill="var(--map-compass-light)" />
				<polygon points="22.5,22.5 1.2,5.4 0,0" fill="var(--map-compass-mid)" />
				<polygon points="22.5,22.5 5.4,1.2 0,0" fill="var(--map-compass-light)" />
				<polygon points="-22.5,22.5 -5.4,1.2 0,0" fill="var(--map-compass-mid)" />
				<polygon points="-22.5,22.5 -1.2,5.4 0,0" fill="var(--map-compass-light)" />
				<polygon points="-22.5,-22.5 -1.2,-5.4 0,0" fill="var(--map-compass-mid)" />
				<polygon points="-22.5,-22.5 -5.4,-1.2 0,0" fill="var(--map-compass-light)" />
			</g>
			<g stroke="var(--map-compass-dark)" stroke-width="0.58" stroke-linejoin="round">
				<polygon points="0,-33.5 6,-6 0,0" fill="var(--map-compass-dark)" />
				<polygon points="0,-33.5 -6,-6 0,0" fill="var(--map-compass-light)" />
				<polygon points="33.5,0 6,6 0,0" fill="var(--map-compass-dark)" />
				<polygon points="33.5,0 6,-6 0,0" fill="var(--map-compass-light)" />
				<polygon points="0,33.5 -6,6 0,0" fill="var(--map-compass-dark)" />
				<polygon points="0,33.5 6,6 0,0" fill="var(--map-compass-light)" />
				<polygon points="-33.5,0 -6,-6 0,0" fill="var(--map-compass-dark)" />
				<polygon points="-33.5,0 -6,6 0,0" fill="var(--map-compass-light)" />
			</g>
			<circle r="3.8" fill="var(--map-compass-light)" stroke="var(--map-compass-dark)" stroke-width="0.95" />
			<circle r="1.4" fill="var(--map-compass-dark)" />
			<text
				x="0"
				y="-43.5"
				text-anchor="middle"
				font-family="'EB Garamond', Georgia, serif"
				font-size="12.5"
				font-weight="600"
				fill="var(--map-ink)">N</text
			>
			<text
				x="46"
				y="4"
				text-anchor="middle"
				font-family="'EB Garamond', Georgia, serif"
				font-size="10.5"
				fill="var(--map-ink)">E</text
			>
			<text
				x="0"
				y="51"
				text-anchor="middle"
				font-family="'EB Garamond', Georgia, serif"
				font-size="10.5"
				fill="var(--map-ink)">S</text
			>
			<text
				x="-47"
				y="4"
				text-anchor="middle"
				font-family="'EB Garamond', Georgia, serif"
				font-size="10.5"
				fill="var(--map-ink)">W</text
			>
		</g>

		<!-- Dynamic Cartographic Scale Bar -->
		<g id="bd-scale-bar" transform="translate(206, 668)"></g>

		<text
			id="bd-map-source-caption"
			x="840"
			y="706"
			text-anchor="end"
			font-family="'IBM Plex Mono', monospace"
			font-size="7"
			letter-spacing="1.0"
			fill="var(--muted-soft)"
			opacity="0.58">BANGLADESH • COPPERPLATE SURVEY</text
		>
	</svg>
</div>
