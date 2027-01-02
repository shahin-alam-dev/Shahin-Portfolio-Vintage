<script lang="ts">
	import { onMount } from 'svelte';
	import { atlas } from '#lib/state/atlas.svelte.js';

	let done = $state(false);

	onMount(() => {
		const timer = setTimeout(() => {
			done = true;
			atlas.preloaderDone = true;
		}, 520);
		return () => clearTimeout(timer);
	});
</script>

<div class={['atlas-preloader', { done }]} aria-hidden="true">
	<svg width="64" height="64" viewBox="0 0 64 64" fill="none">
		<path
			class="preloader-ring"
			d="M 38 11 A 22 22 0 1 1 26 11"
			stroke="var(--logo-ring)"
			stroke-width="2.2"
			stroke-linecap="round"
		/>
		<g>
			<path d="M 32 3 L 26.5 14 L 32 11.5 Z" fill="var(--brass-bright)" />
			<path d="M 32 3 L 37.5 14 L 32 11.5 Z" fill="var(--logo-ring)" />
		</g>
		<text
			x="32"
			y="42"
			text-anchor="middle"
			font-family="'EB Garamond', Georgia, serif"
			font-weight="700"
			font-size="28"
			fill="var(--logo-s-main)">S</text
		>
	</svg>
</div>
