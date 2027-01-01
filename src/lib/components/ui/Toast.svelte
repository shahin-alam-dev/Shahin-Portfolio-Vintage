<script lang="ts">
	import { atlas } from '#lib/state/atlas.svelte.js';
</script>

<div
	class={[
		'pointer-events-none fixed right-5 bottom-20 z-50 transition-all duration-300 lg:bottom-6',
		{ 'translate-y-4 opacity-0': !atlas.toastVisible }
	]}
	role="status"
	aria-live="polite"
>
	<div
		class="antique-card text-ink flex items-center gap-2.5 rounded-sm px-4 py-2.5 font-mono text-xs"
		style="box-shadow: var(--shadow-float);"
	>
		<span class="h-2 w-2 rounded-full" style="background-color: var(--accent);"></span>
		<span>{atlas.toastMessage}</span>
	</div>
</div>
