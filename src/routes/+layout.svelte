<script lang="ts">
	import './layout.css';
	import { onMount } from 'svelte';
	import { atlas } from '#lib/state/atlas.svelte.js';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();
	let scrollProgress = $state(0);

	onMount(() => {
		atlas.init();

		let rafId = 0;
		const updateProgress = () => {
			rafId = 0;
			const doc = document.documentElement;
			const max = doc.scrollHeight - window.innerHeight;
			scrollProgress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
		};
		const onScroll = () => {
			if (!rafId) rafId = requestAnimationFrame(updateProgress);
		};
		updateProgress();

		const onKeydown = (e: KeyboardEvent) => {
			const target = e.target as HTMLElement | null;
			const tag = (target?.tagName || '').toLowerCase();
			const inField = tag === 'input' || tag === 'textarea' || Boolean(target?.isContentEditable);

			if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
				e.preventDefault();
				atlas.cmdkOpen = !atlas.cmdkOpen;
			} else if (e.key === 'Escape') {
				atlas.closeAllModals();
			} else if (!inField && e.key.toLowerCase() === 't') {
				atlas.toggleTheme(true);
			}
		};

		window.addEventListener('scroll', onScroll, { passive: true });
		window.addEventListener('resize', onScroll, { passive: true });
		document.addEventListener('keydown', onKeydown);
		return () => {
			if (rafId) cancelAnimationFrame(rafId);
			window.removeEventListener('scroll', onScroll);
			window.removeEventListener('resize', onScroll);
			document.removeEventListener('keydown', onKeydown);
		};
	});
</script>

<!-- Top Brass Latitude Scroll Progress Hairline -->
<div class="scroll-progress-track" aria-hidden="true">
	<div
		class="scroll-progress-fill"
		style="transform: scaleX({scrollProgress});"
	></div>
</div>

{@render children()}
