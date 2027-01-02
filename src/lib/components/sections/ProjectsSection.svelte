<script lang="ts">
	import { onDestroy } from 'svelte';
	import ProjectMockup from '#lib/components/ui/ProjectMockup.svelte';
	import SectionHeader from '#lib/components/ui/SectionHeader.svelte';
	import { PROJECTS } from '#lib/data/projects.js';
	import { atlas } from '#lib/state/atlas.svelte.js';
	import type { ProjectItem } from '#lib/types.js';
	import { reveal } from '#lib/utils/actions.js';

	const FLIP_MS = 760;

	let flipDir = $state<'next' | 'prev' | null>(null);
	let flipFromIdx = $state<number | null>(null);
	let flipToIdx = $state<number | null>(null);
	let mobileAnimDir = $state<'next' | 'prev'>('next');
	let flipTimer: ReturnType<typeof setTimeout> | null = null;

	const isFlipping = $derived(flipDir !== null && flipFromIdx !== null && flipToIdx !== null);

	// Desktop underlying pages during a 3D leaf flip
	const underLeftIdx = $derived.by(() => {
		if (!isFlipping) return atlas.activeProjectIdx;
		return flipDir === 'next' ? flipFromIdx! : flipToIdx!;
	});
	const underRightIdx = $derived.by(() => {
		if (!isFlipping) return atlas.activeProjectIdx;
		return flipDir === 'next' ? flipToIdx! : flipFromIdx!;
	});

	function turnTo(targetIdx: number, dir: 'next' | 'prev') {
		if (targetIdx === atlas.activeProjectIdx || isFlipping) return;
		mobileAnimDir = dir;

		const isDesktop = typeof window !== 'undefined' && window.innerWidth >= 1024;
		if (!isDesktop || atlas.reducedMotion) {
			atlas.activeProjectIdx = targetIdx;
			return;
		}

		flipFromIdx = atlas.activeProjectIdx;
		flipToIdx = targetIdx;
		flipDir = dir;

		if (flipTimer) clearTimeout(flipTimer);
		flipTimer = setTimeout(() => {
			atlas.activeProjectIdx = targetIdx;
			flipDir = null;
			flipFromIdx = null;
			flipToIdx = null;
		}, FLIP_MS);
	}

	function prevProject() {
		const target = (atlas.activeProjectIdx - 1 + PROJECTS.length) % PROJECTS.length;
		turnTo(target, 'prev');
	}

	function nextProject() {
		const target = (atlas.activeProjectIdx + 1) % PROJECTS.length;
		turnTo(target, 'next');
	}

	function jumpDot(idx: number) {
		if (idx === atlas.activeProjectIdx) return;
		turnTo(idx, idx > atlas.activeProjectIdx ? 'next' : 'prev');
	}

	onDestroy(() => {
		if (flipTimer) clearTimeout(flipTimer);
	});
</script>

{#snippet leftPage(p: ProjectItem, pageIdx: number, interactive: boolean)}
	<div
		class="book-leaf-left border-soft relative flex h-full min-h-0 flex-col justify-between border-b p-6 sm:p-8 lg:border-r lg:border-b-0 lg:p-8 xl:p-9"
	>
		<!-- Running folio header -->
		<div
			class="text-muted-soft/80 mb-3 flex items-center justify-between font-mono text-[9.5px] tracking-[0.18em] uppercase"
		>
			<span>Atlas of Shipped Systems</span>
			<span>Pl. {String(pageIdx + 1).padStart(2, '0')}</span>
		</div>

		<div>
			<div
				class="bg-surface-2 border-strong group relative border p-2"
				style="box-shadow: var(--shadow-photo);"
			>
				<span class="photo-tape -top-2.5 -left-3 -rotate-12" aria-hidden="true"></span>
				<span class="photo-tape -top-2.5 -right-3 rotate-12" aria-hidden="true"></span>

				<div class="border-ink overflow-hidden rounded-sm border bg-white">
					<div class="flex h-6 items-center gap-1.5 border-b border-stone-200 bg-stone-100 px-2.5">
						<span class="h-2 w-2 rounded-full bg-stone-300"></span>
						<span class="h-2 w-2 rounded-full bg-stone-300"></span>
						<span class="h-2 w-2 rounded-full bg-stone-300"></span>
						<span
							class="ml-2 flex-1 truncate rounded border border-stone-200 bg-white px-2 py-0.5 font-mono text-[9px] text-stone-500"
						>
							{p.url}
						</span>
					</div>
					<div class="sepia-preview aspect-[16/10] w-full overflow-hidden bg-stone-100">
						{#if p.image}
							<img
								src={p.image}
								alt="{p.title} screenshot"
								class="h-full w-full object-cover object-top"
								loading="lazy"
							/>
						{:else}
							<ProjectMockup projectId={p.id} />
						{/if}
					</div>
				</div>
			</div>
			<p class="text-muted mt-3 text-center font-serif text-xs italic">{p.caption}</p>
		</div>

		<div class="border-soft mt-6 space-y-3.5 border-t pt-4 text-center">
			<div class="text-muted font-mono text-[10px] tracking-wider uppercase">
				ROLE: {p.role} • YEAR: {p.year} • STACK: {p.stackLabel}
			</div>
			<div class="flex min-h-[34px] flex-wrap items-center justify-center gap-x-4 gap-y-2 font-mono text-xs">
				<a
					href={p.liveUrl}
					target="_blank"
					rel="noopener noreferrer"
					tabindex={interactive ? undefined : -1}
					class="text-ink hover:text-accent underline underline-offset-4">Live ↗</a
				>
				<a
					href={p.githubUrl}
					target="_blank"
					rel="noopener noreferrer"
					tabindex={interactive ? undefined : -1}
					class="text-ink hover:text-accent underline underline-offset-4"
					>{p.serverGithubUrl ? 'Client ↗' : 'GitHub ↗'}</a
				>
				{#if p.serverGithubUrl}
					<a
						href={p.serverGithubUrl}
						target="_blank"
						rel="noopener noreferrer"
						tabindex={interactive ? undefined : -1}
						class="text-ink hover:text-accent underline underline-offset-4">Server ↗</a
					>
				{/if}
				<button
					type="button"
					tabindex={interactive ? undefined : -1}
					class="border-strong text-accent hover:bg-surface-2 rounded-sm border px-3 py-1.5 font-semibold transition-colors"
					onclick={() => atlas.openArchModal(pageIdx)}
				>
					Architecture ↗
				</button>
			</div>
		</div>
	</div>
{/snippet}

{#snippet rightPage(p: ProjectItem, pageIdx: number, interactive: boolean)}
	{const pageNum = $derived(String(pageIdx + 1).padStart(2, '0'))}
	{const pageTot = $derived(String(PROJECTS.length).padStart(2, '0'))}
	<div class="book-leaf-right ruled-page relative flex h-full min-h-0 flex-col justify-between p-6 sm:p-8 lg:p-8 xl:p-9">
		<!-- Subtle vertical folio margin rule -->
		<span
			class="border-soft pointer-events-none absolute inset-y-0 left-5 hidden border-l opacity-70 sm:block"
			aria-hidden="true"
		></span>

		<div>
			<div
				class="text-muted-soft/80 mb-3 flex items-center justify-between font-mono text-[9.5px] tracking-[0.18em] uppercase"
			>
				<span>Entry No. {pageNum}</span>
				<span>Folio {pageNum} / {pageTot}</span>
			</div>

			<h3 class="text-ink mt-0.5 font-serif text-3xl leading-tight font-semibold sm:text-[2.25rem]">{p.title}</h3>
			<p class="text-muted border-soft mt-1 border-b pb-3 font-serif text-base italic">
				{p.subtitle}
			</p>
			<p class="text-muted mt-3.5 text-sm leading-relaxed">
				{p.desc}
			</p>
			<ul class="mt-4 space-y-2.5">
				{#each p.highlights as h (h.title)}
					<li class="flex items-start gap-2.5">
						<svg
							width="14"
							height="14"
							viewBox="0 0 24 24"
							fill="none"
							stroke="var(--brass)"
							stroke-width="1.8"
							class="mt-1 shrink-0"
							aria-hidden="true"
						>
							<path
								d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"
							/>
						</svg>
						<div>
							<span class="text-ink block text-sm font-semibold">{h.title}</span>
							<span class="text-muted mt-0.5 block text-xs">{h.detail}</span>
						</div>
					</li>
				{/each}
			</ul>
			{#if p.tools && p.tools.length > 0}
				<div class="mt-4 flex flex-wrap gap-1.5">
					{#each p.tools as tool (tool)}
						<span
							class="border-soft bg-surface-2/80 text-muted rounded-sm border px-2 py-0.5 font-mono text-[9.5px] tracking-wide"
						>
							{tool}
						</span>
					{/each}
				</div>
			{/if}
		</div>

		<div
			class="border-soft mt-5 flex flex-wrap items-center justify-between gap-3 border-t pt-3.5 font-mono text-xs"
		>
			<button
				type="button"
				disabled={isFlipping}
				tabindex={interactive ? undefined : -1}
				class="border-strong text-ink hover:bg-surface-2 rounded-sm border px-3 py-1.5 transition-colors disabled:opacity-50"
				onclick={prevProject}>← Prev</button
			>
			<div class="flex items-center gap-2">
				<span class="text-muted text-[11px] tracking-wider uppercase">
					PAGE {pageNum} / {pageTot}
				</span>
				<div class="ml-2 flex items-center gap-1.5">
					{#each PROJECTS as proj, idx (proj.id)}
						<button
							type="button"
							disabled={isFlipping}
							tabindex={interactive ? undefined : -1}
							class="border-strong h-2.5 w-2.5 rounded-full border transition-colors {idx ===
							atlas.activeProjectIdx
								? 'border-transparent'
								: 'hover:bg-surface-2 bg-transparent'}"
							style={idx === atlas.activeProjectIdx ? 'background-color: var(--accent);' : ''}
							title={proj.title}
							aria-label="View {proj.title}"
							onclick={() => jumpDot(idx)}
						></button>
					{/each}
				</div>
			</div>
			<button
				type="button"
				disabled={isFlipping}
				tabindex={interactive ? undefined : -1}
				class="border-strong text-ink hover:bg-surface-2 rounded-sm border px-3 py-1.5 transition-colors disabled:opacity-50"
				onclick={nextProject}>Next →</button
			>
		</div>
	</div>
{/snippet}

<section id="projects" class="border-ink border-b py-20 sm:py-24">
	<div class="mx-auto max-w-6xl px-5 sm:px-8 lg:px-10">
		<SectionHeader
			roman="III"
			title="Selected Projects"
			eyebrow="Build Archive · 2024 — 2026"
			side="Curated Case Studies"
		/>

		<!-- Thick Old Leather-Bound Field Journal -->
		<div class="reveal reveal-book pb-6" {@attach reveal}>
			<div class="book-cover rounded-md p-3 sm:p-4">
				<!-- Riveted Brass Corner Guards -->
				<span class="book-corner book-corner-tl" aria-hidden="true"></span>
				<span class="book-corner book-corner-tr" aria-hidden="true"></span>
				<span class="book-corner book-corner-bl" aria-hidden="true"></span>
				<span class="book-corner book-corner-br" aria-hidden="true"></span>

				<!-- Silk Bookmark Ribbon -->
				<span class="book-ribbon" aria-hidden="true"></span>

				<!-- Thick Stacked Page Edges -->
				<div class="book-page-stack">
					<!-- Open Book Spread with 3D Perspective Stage -->
					<div class="book-stage border-strong relative rounded-[2px] border bg-[var(--surface)]">
						<!-- Mobile / Tablet Single-Column View -->
						<div class="lg:hidden">
							{#key atlas.activeProjectIdx}
								<div
									class={mobileAnimDir === 'next' ? 'mobile-turn-next' : 'mobile-turn-prev'}
								>
									{@render leftPage(PROJECTS[atlas.activeProjectIdx], atlas.activeProjectIdx, true)}
									{@render rightPage(PROJECTS[atlas.activeProjectIdx], atlas.activeProjectIdx, true)}
								</div>
							{/key}
						</div>

						<!-- Desktop Open 2-Page Book Spread with True 3D Page-Turn Leaf -->
						<div class="relative hidden grid-cols-2 lg:grid lg:h-[600px]">
							{@render leftPage(PROJECTS[underLeftIdx], underLeftIdx, !isFlipping)}
							{@render rightPage(PROJECTS[underRightIdx], underRightIdx, !isFlipping)}

							<!-- Deep Stitched Central Spine Shadow -->
							<div
								class="book-spine-deep pointer-events-none absolute inset-y-0 left-1/2 z-10 w-14 -translate-x-1/2"
								aria-hidden="true"
							></div>

							<!-- Subtle Stitched Binding Thread Dots -->
							<div
								class="pointer-events-none absolute inset-y-8 left-1/2 z-10 flex -translate-x-1/2 flex-col justify-between"
								aria-hidden="true"
							>
								<span class="h-1.5 w-0.5 rounded-full bg-[var(--brass)] opacity-45"></span>
								<span class="h-1.5 w-0.5 rounded-full bg-[var(--brass)] opacity-45"></span>
								<span class="h-1.5 w-0.5 rounded-full bg-[var(--brass)] opacity-45"></span>
							</div>

							<!-- Dynamic Cast Shadow & 3D Flipping Leaf -->
							{#if isFlipping && flipDir === 'next' && flipFromIdx !== null && flipToIdx !== null}
								<div class="flip-cast-shadow flip-cast-next" aria-hidden="true"></div>
								<div class="flip-leaf flip-leaf-next" aria-hidden="true">
									<div class="flip-face flip-face-front">
										{@render rightPage(PROJECTS[flipFromIdx], flipFromIdx, false)}
									</div>
									<div class="flip-face flip-face-back">
										{@render leftPage(PROJECTS[flipToIdx], flipToIdx, false)}
									</div>
								</div>
							{:else if isFlipping && flipDir === 'prev' && flipFromIdx !== null && flipToIdx !== null}
								<div class="flip-cast-shadow flip-cast-prev" aria-hidden="true"></div>
								<div class="flip-leaf flip-leaf-prev" aria-hidden="true">
									<div class="flip-face flip-face-front">
										{@render leftPage(PROJECTS[flipFromIdx], flipFromIdx, false)}
									</div>
									<div class="flip-face flip-face-back">
										{@render rightPage(PROJECTS[flipToIdx], flipToIdx, false)}
									</div>
								</div>
							{/if}
						</div>
					</div>
				</div>
			</div>
		</div>
	</div>
</section>
