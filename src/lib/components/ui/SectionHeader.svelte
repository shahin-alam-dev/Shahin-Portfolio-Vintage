<script lang="ts">
	import type { Snippet } from 'svelte';
	import { reveal } from '#lib/utils/actions.js';

	interface Props {
		roman: string;
		title: string;
		eyebrow: string;
		side: string;
		controls?: Snippet;
	}

	let { roman, title, eyebrow, side, controls }: Props = $props();
</script>

<div class="reveal section-hdr-strip mb-10" {@attach reveal}>
	<div class="section-title-group relative z-10 flex flex-wrap items-center justify-between gap-4">
		<div class="relative flex items-center">
			<span class="ghost-roman mr-[-1.15rem] sm:mr-[-1.65rem]" aria-hidden="true">{roman}</span>
			<div class="border-strong relative z-10 border-l pl-3 sm:pl-4">
				<h2 class="hdr-title">{title}</h2>
				<span class="hdr-eyebrow mt-1.5 block">{eyebrow}</span>
			</div>
		</div>

		<div class="flex flex-wrap items-center gap-3">
			{#if controls}
				{@render controls()}
			{/if}
			<span class="hdr-side hidden sm:inline">{side}</span>
		</div>
	</div>
</div>
