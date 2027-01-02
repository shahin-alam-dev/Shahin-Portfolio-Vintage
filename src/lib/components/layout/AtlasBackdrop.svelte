<script lang="ts">
	import { onMount } from 'svelte';
	import { atlas } from '#lib/state/atlas.svelte.js';

	let haloEl: HTMLDivElement | undefined = $state();
	let compassEl: SVGGElement | undefined = $state();
	let rhumbEl: SVGGElement | undefined = $state();

	onMount(() => {
		if (atlas.reducedMotion) return;

		let haloX = window.innerWidth / 2;
		let haloY = window.innerHeight / 2;
		let targetX = haloX;
		let targetY = haloY;
		let smoothScroll = window.scrollY;
		let rafId = 0;

		const onMove = (e: MouseEvent) => {
			targetX = e.clientX;
			targetY = e.clientY;
		};

		const tick = () => {
			if (haloEl) {
				haloX += (targetX - haloX) * 0.14;
				haloY += (targetY - haloY) * 0.14;
				haloEl.style.transform = `translate3d(${haloX}px, ${haloY}px, 0)`;
			}
			// Living scroll-driven celestial compass rotation (damped lerp)
			smoothScroll += (window.scrollY - smoothScroll) * 0.08;
			if (compassEl) {
				compassEl.setAttribute(
					'transform',
					`translate(1190, 300) rotate(${(smoothScroll * 0.045).toFixed(2)})`
				);
			}
			if (rhumbEl) {
				rhumbEl.setAttribute(
					'transform',
					`rotate(${(-smoothScroll * 0.018).toFixed(2)} 1190 300)`
				);
			}
			rafId = requestAnimationFrame(tick);
		};

		window.addEventListener('mousemove', onMove, { passive: true });
		rafId = requestAnimationFrame(tick);

		return () => {
			window.removeEventListener('mousemove', onMove);
			cancelAnimationFrame(rafId);
		};
	});
</script>

<div class="vintage-parchment-base" aria-hidden="true"></div>
<div bind:this={haloEl} class="candlelight-halo" aria-hidden="true"></div>

<!-- Double-ruled antique outer page border frame -->
<div class="cartographic-page-frame" aria-hidden="true">
	<span class="ctick ctick-tl"></span>
	<span class="ctick ctick-tr"></span>
	<span class="ctick ctick-bl"></span>
	<span class="ctick ctick-br"></span>
</div>

<!-- Low-opacity Cartographic Watermarks & shared SVG defs -->
<div class="cartography-watermarks" aria-hidden="true">
	<svg class="h-full w-full" preserveAspectRatio="xMidYMid slice" viewBox="0 0 1600 1000" fill="none">
		<defs>
			<g id="fern-frond" stroke="var(--watermark-ink)" fill="none" stroke-linecap="round">
				<path d="M 0 0 C 48 16, 108 46, 165 104 C 192 132, 212 162, 226 196" stroke-width="1.3" />
				<path d="M 28 10 C 44 -4, 62 -10, 82 -8 C 66 2, 48 8, 28 10 Z" stroke-width="0.85" />
				<path d="M 28 10 C 18 28, 16 46, 22 64 C 28 46, 32 28, 28 10 Z" stroke-width="0.85" />
				<path d="M 62 24 C 82 8, 106 2, 128 6 C 108 18, 86 24, 62 24 Z" stroke-width="0.85" />
				<path d="M 62 24 C 48 46, 44 68, 48 92 C 58 70, 64 48, 62 24 Z" stroke-width="0.85" />
				<path d="M 96 44 C 118 28, 144 24, 166 30 C 144 40, 120 46, 96 44 Z" stroke-width="0.8" />
				<path d="M 96 44 C 80 68, 76 92, 82 116 C 92 92, 98 68, 96 44 Z" stroke-width="0.8" />
				<path d="M 130 70 C 150 56, 174 52, 194 60 C 174 68, 152 72, 130 70 Z" stroke-width="0.75" />
				<path d="M 130 70 C 114 92, 112 114, 118 136 C 126 114, 132 92, 130 70 Z" stroke-width="0.75" />
			</g>
			<g id="leaf-sprig" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round">
				<path d="M2 10 C12 9, 26 7, 40 4" stroke-width="1" />
				<path d="M10 9 C12 4, 16 2, 19 3 C16 6, 13 8, 10 9 Z" stroke-width="0.9" />
				<path d="M15 8 C17 12, 21 13, 24 12 C21 10, 18 9, 15 8 Z" stroke-width="0.9" />
				<path d="M23 6 C25 2, 29 1, 32 2 C29 4, 26 5, 23 6 Z" stroke-width="0.9" />
				<path d="M28 6 C30 9, 34 10, 36 9 C34 7, 31 6, 28 6 Z" stroke-width="0.9" />
			</g>
		</defs>

		<!-- Radiating Portolan Rhumb Lines (slowly counter-rotates with scroll) -->
		<g
			bind:this={rhumbEl}
			stroke="var(--watermark-ink)"
			stroke-opacity="var(--watermark-opacity)"
			stroke-width="0.75"
		>
			<line x1="1190" y1="300" x2="-100" y2="300" />
			<line x1="1190" y1="300" x2="1700" y2="300" />
			<line x1="1190" y1="300" x2="1190" y2="-100" />
			<line x1="1190" y1="300" x2="1190" y2="1100" />
			<line x1="1190" y1="300" x2="-100" y2="-220" />
			<line x1="1190" y1="300" x2="230" y2="-100" />
			<line x1="1190" y1="300" x2="670" y2="-100" />
			<line x1="1190" y1="300" x2="1610" y2="-100" />
			<line x1="1190" y1="300" x2="1700" y2="105" />
			<line x1="1190" y1="300" x2="1700" y2="535" />
			<line x1="1190" y1="300" x2="1700" y2="850" />
			<line x1="1190" y1="300" x2="1520" y2="1100" />
			<line x1="1190" y1="300" x2="840" y2="1100" />
			<line x1="1190" y1="300" x2="390" y2="1100" />
			<line x1="1190" y1="300" x2="-100" y2="840" />
			<line x1="1190" y1="300" x2="-100" y2="575" />
			<circle cx="1190" cy="300" r="248" stroke-dasharray="4 6" stroke-opacity="0.6" />
			<circle cx="1190" cy="300" r="468" stroke-opacity="0.4" />
		</g>

		<!-- Large 16-Point Compass Rose Watermark (rotates smoothly with scroll) -->
		<g
			bind:this={compassEl}
			transform="translate(1190, 300)"
			stroke="var(--watermark-ink)"
			fill="var(--watermark-ink)"
			opacity="var(--watermark-opacity)"
		>
			<circle r="158" fill="none" stroke-width="1.3" />
			<circle r="146" fill="none" stroke-width="0.75" stroke-dasharray="2 3" />
			<circle r="128" fill="none" stroke-width="0.7" />
			<circle r="40" fill="none" stroke-width="1" />
			<polygon points="0,-158 18,-18 0,0" fill-opacity="0.85" stroke="none" />
			<polygon points="0,-158 -18,-18 0,0" fill="none" stroke-width="1.1" />
			<polygon points="0,158 -18,18 0,0" fill-opacity="0.65" stroke="none" />
			<polygon points="0,158 18,18 0,0" fill="none" stroke-width="1.1" />
			<polygon points="158,0 18,18 0,0" fill-opacity="0.65" stroke="none" />
			<polygon points="158,0 18,-18 0,0" fill="none" stroke-width="1.1" />
			<polygon points="-158,0 -18,-18 0,0" fill-opacity="0.65" stroke="none" />
			<polygon points="-158,0 -18,18 0,0" fill="none" stroke-width="1.1" />
			<polygon points="104,-104 16,-4 0,0" fill-opacity="0.55" stroke="none" />
			<polygon points="104,-104 4,-16 0,0" fill="none" stroke-width="0.9" />
			<polygon points="104,104 4,16 0,0" fill-opacity="0.55" stroke="none" />
			<polygon points="104,104 16,4 0,0" fill="none" stroke-width="0.9" />
			<polygon points="-104,104 -16,4 0,0" fill-opacity="0.55" stroke="none" />
			<polygon points="-104,104 -4,16 0,0" fill="none" stroke-width="0.9" />
			<polygon points="-104,-104 -4,-16 0,0" fill-opacity="0.55" stroke="none" />
			<polygon points="-104,-104 -16,-4 0,0" fill="none" stroke-width="0.9" />
			<text
				x="0"
				y="-168"
				text-anchor="middle"
				font-family="'EB Garamond', Georgia, serif"
				font-size="18"
				font-weight="700"
				stroke="none">N</text
			>
			<text
				x="174"
				y="6"
				text-anchor="middle"
				font-family="'EB Garamond', Georgia, serif"
				font-size="13"
				stroke="none">E</text
			>
			<text
				x="0"
				y="180"
				text-anchor="middle"
				font-family="'EB Garamond', Georgia, serif"
				font-size="13"
				stroke="none">S</text
			>
			<text
				x="-174"
				y="6"
				text-anchor="middle"
				font-family="'EB Garamond', Georgia, serif"
				font-size="13"
				stroke="none">W</text
			>
		</g>

		<!-- Corner Botanical Fern Frond Ink-Etchings -->
		<g opacity="var(--botanical-opacity)">
			<use href="#fern-frond" transform="translate(8, 8) scale(1.0)" />
			<use href="#fern-frond" transform="translate(8, 992) scale(0.95, -0.95) rotate(6)" />
			<use href="#fern-frond" transform="translate(1592, 992) scale(-1.0, -1.0)" />
			<use href="#fern-frond" transform="translate(1592, 8) scale(-0.78, 0.78) rotate(-6)" />
		</g>
	</svg>
</div>

<!-- Layered Paper Grain Overlay -->
<svg class="paper-grain" aria-hidden="true" width="100%" height="100%">
	<filter id="parchment-noise">
		<feTurbulence type="fractalNoise" baseFrequency="0.78" numOctaves="4" stitchTiles="stitch" />
		<feColorMatrix type="saturate" values="0" />
	</filter>
	<rect width="100%" height="100%" filter="url(#parchment-noise)" />
</svg>
