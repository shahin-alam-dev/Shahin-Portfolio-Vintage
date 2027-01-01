<script lang="ts">
	import { PROFILE } from '#lib/data/profile.js';
	import { atlas } from '#lib/state/atlas.svelte.js';

	const links = [
		{ id: 'base-camp', label: 'Base Camp' },
		{ id: 'skills', label: 'Stack Map' },
		{ id: 'projects', label: 'Projects' },
		{ id: 'experience', label: 'Experience' },
		{ id: 'activity', label: 'Activity' },
		{ id: 'endorsements', label: 'Endorsements' },
		{ id: 'contact', label: 'Contact' }
	];
</script>

<footer
	class="main-offset border-ink relative z-10 border-t py-6 pb-24 lg:pb-6"
	style="background-color: var(--glass-bg);"
>
	<div
		class="text-muted mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-5 font-mono text-xs sm:flex-row sm:px-8 lg:px-10"
	>
		<div class="flex flex-wrap items-center justify-center gap-2.5 sm:justify-start sm:gap-3">
			<svg width="24" height="24" viewBox="0 0 64 64" fill="none" aria-hidden="true">
				<path
					d="M 39.2 11.4 A 22 22 0 1 1 24.8 11.4"
					stroke="var(--logo-ring)"
					stroke-width="2.8"
					stroke-linecap="round"
				/>
				<path d="M 32 3 L 26 14.5 L 32 12 Z" fill="var(--brass-bright)" />
				<path d="M 32 3 L 38 14.5 L 32 12 Z" fill="var(--logo-ring)" />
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
			{#each links as link, i (link.id)}
				{#if i > 0}
					<span class="text-brass">•</span>
				{/if}
				<a
					href="#{link.id}"
					class="hover:text-ink"
					onclick={(e) => {
						e.preventDefault();
						atlas.scrollToSection(link.id);
					}}>{link.label}</a
				>
			{/each}
		</div>
		<span>© 2026 {PROFILE.name}</span>
	</div>
</footer>
