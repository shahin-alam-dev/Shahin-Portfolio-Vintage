<script lang="ts">
	import { atlas } from '#lib/state/atlas.svelte.js';

	const isDark = $derived(atlas.theme === 'dark');
</script>

<header
	class="pointer-events-none fixed inset-x-3 top-3 z-40 flex items-center justify-between gap-2 sm:inset-x-6 sm:top-5 lg:left-auto lg:justify-end"
>
	<!-- Mobile-only compact brand logo -->
	<a
		href="#base-camp"
		aria-label="Shahin Alam — Back to Base Camp"
		class="border-strong pointer-events-auto rounded-full border p-1 shadow-sm lg:hidden"
		style="background-color: var(--glass-bg); backdrop-filter: blur(8px);"
		onclick={(e) => {
			e.preventDefault();
			atlas.scrollToSection('base-camp');
		}}
	>
		<svg width="32" height="32" viewBox="0 0 64 64" fill="none" aria-hidden="true">
			<path
				d="M 39.2 11.4 A 22 22 0 1 1 24.8 11.4"
				stroke="var(--logo-ring)"
				stroke-width="2.6"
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
	</a>

	<!-- Floating Controls: ⌘K, Day/Night, Resume -->
	<div class="pointer-events-auto flex items-center gap-2">
		<button
			type="button"
			class="border-strong text-muted hover:text-ink hidden items-center gap-1.5 rounded-full border px-2.5 py-1.5 font-mono text-[10.5px] shadow-sm transition-colors sm:inline-flex"
			style="background-color: var(--glass-bg); backdrop-filter: blur(8px);"
			title="Open Cartographer's Index (Cmd/Ctrl+K)"
			onclick={() => (atlas.cmdkOpen = true)}
		>
			<svg
				width="12"
				height="12"
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				stroke-width="2"
				aria-hidden="true"><circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" /></svg
			>
			<span>⌘K</span>
		</button>

		<div
			class="border-strong inline-flex items-center rounded-full border p-0.5 shadow-sm"
			style="background-color: var(--glass-bg); backdrop-filter: blur(8px);"
			role="group"
			aria-label="Theme switcher"
		>
			<button
				type="button"
				class="inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-mono text-[10.5px] transition-all"
				style:background-color={isDark ? 'transparent' : 'var(--surface)'}
				style:color={isDark ? 'var(--muted)' : 'var(--ink)'}
				style:box-shadow={isDark ? 'none' : '0 1px 2px rgba(0,0,0,0.12)'}
				aria-label="Day Mode"
				aria-pressed={!isDark}
				onclick={() => atlas.setTheme('light')}
			>
				<svg
					width="12"
					height="12"
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					stroke-width="2"
					stroke-linecap="round"
					aria-hidden="true"
					><circle cx="12" cy="12" r="4" /><path
						d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32 1.41-1.41"
					/></svg
				>
				<span class="hidden sm:inline">Day</span>
			</button>
			<button
				type="button"
				class="inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-mono text-[10.5px] transition-all"
				style:background-color={isDark ? 'var(--surface)' : 'transparent'}
				style:color={isDark ? 'var(--ink)' : 'var(--muted)'}
				style:box-shadow={isDark ? '0 1px 2px rgba(0,0,0,0.4)' : 'none'}
				aria-label="Night Mode"
				aria-pressed={isDark}
				onclick={() => atlas.setTheme('dark')}
			>
				<svg
					width="12"
					height="12"
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					stroke-width="2"
					stroke-linecap="round"
					stroke-linejoin="round"
					aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" /></svg
				>
				<span class="hidden sm:inline">Night</span>
			</button>
		</div>

		<button
			type="button"
			class="border-strong text-ink hover:bg-surface-2 inline-flex items-center gap-1 rounded-full border px-3 py-1.5 font-mono text-[10.5px] tracking-wider uppercase shadow-sm transition-colors"
			style="background-color: var(--glass-bg); backdrop-filter: blur(8px);"
			onclick={() => (atlas.resumeModalOpen = true)}
		>
			<span>Resume</span>
			<span aria-hidden="true">↗</span>
		</button>
	</div>
</header>
