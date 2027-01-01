<script lang="ts">
	import './layout.css';
	import { onMount } from 'svelte';
	import { atlas } from '#lib/state/atlas.svelte.js';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	onMount(() => {
		atlas.init();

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

		document.addEventListener('keydown', onKeydown);
		return () => document.removeEventListener('keydown', onKeydown);
	});
</script>

{@render children()}
