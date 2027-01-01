<script lang="ts">
	import { onMount } from 'svelte';
	import { ENDORSEMENTS } from '#lib/data/endorsements.js';
	import { LANDMARK_SVGS } from '#lib/data/icons.js';
	import { PROFILE } from '#lib/data/profile.js';
	import { atlas } from '#lib/state/atlas.svelte.js';
	import { reveal } from '#lib/utils/actions.js';

	const featured = ENDORSEMENTS.slice(0, 3);
	const TRAIL_D =
		'M 55 96 C 140 120, 260 118, 330 92 C 420 58, 520 54, 620 84 C 710 112, 825 110, 945 78';

	let progPathEl: SVGPathElement | undefined = $state();
	let trailLen = $state(0);

	const progOffset = $derived.by(() => {
		if (!trailLen) return 0;
		const frac = featured[atlas.activeEndorseIdx]?.progFraction ?? 0.2;
		return Math.max(0, trailLen * (1 - frac));
	});

	onMount(() => {
		if (progPathEl && typeof progPathEl.getTotalLength === 'function') {
			try {
				trailLen = progPathEl.getTotalLength();
			} catch {
				trailLen = 0;
			}
		}
	});
</script>

<section id="endorsements" class="border-ink border-b py-20 sm:py-24">
	<div class="mx-auto max-w-6xl px-5 sm:px-8 lg:px-10">
		<div class="reveal mb-8 flex flex-wrap items-end justify-between gap-4" {@attach reveal}>
			<div>
				<div class="flex items-center gap-3">
					<h2 class="text-accent font-mono text-xs font-semibold tracking-[0.16em] uppercase sm:text-sm">
						// 06 // EXPEDITION ROUTE WAYPOINTS
					</h2>
					<svg width="42" height="14" viewBox="0 0 42 14" class="text-brass hidden sm:block" aria-hidden="true">
						<use href="#leaf-sprig" />
					</svg>
				</div>
				<p class="text-muted mt-1.5 font-mono text-[10.5px] tracking-[0.12em] uppercase">
					Endorsements &amp; letters of commendation along the expedition trail
				</p>
			</div>
			<span class="text-muted font-mono text-[11px] tracking-wider uppercase">
				[ FIELD DISPATCHES // VERIFIED ]
			</span>
		</div>

		<div class="reveal" {@attach reveal}>
			<!-- Desktop Winding Expedition Trail & Camp Landmarks -->
			<div class="relative mb-6 hidden md:block">
				<svg
					viewBox="0 0 1000 132"
					class="block h-[132px] w-full overflow-visible"
					fill="none"
					aria-hidden="true"
				>
					<path
						d="M 10 104 Q 140 62, 270 98 T 540 94 T 820 96 T 990 102"
						stroke="var(--border-soft)"
						stroke-width="1"
					/>
					<path
						d="M 60 112 Q 210 74, 340 108 T 620 102 T 890 108"
						stroke="var(--border-soft)"
						stroke-width="0.8"
						stroke-dasharray="3 4"
					/>

					<path
						class="ink-draw-path"
						d={TRAIL_D}
						stroke="var(--border-strong)"
						stroke-width="2"
						stroke-dasharray="5 5"
						stroke-linecap="round"
					/>
					<path
						bind:this={progPathEl}
						d={TRAIL_D}
						stroke="var(--accent)"
						stroke-width="2.4"
						stroke-linecap="round"
						style="transition: stroke-dashoffset 0.5s cubic-bezier(0.22,1,0.36,1);"
						style:stroke-dasharray={trailLen || undefined}
						style:stroke-dashoffset={trailLen ? progOffset : undefined}
					/>

					<g font-family="'IBM Plex Mono', monospace" font-size="10" fill="var(--muted-soft)">
						<text x="80" y="92">0 km</text>
						<text x="330" y="76" text-anchor="middle">14 km</text>
						<text x="665" y="76" text-anchor="middle">18 km</text>
						<text x="908" y="106" text-anchor="middle">28 km →</text>
					</g>

					{#each featured as item, idx (item.id)}
						<g
							class={['waypoint-landmark', { 'is-active': idx === atlas.activeEndorseIdx }]}
							transform="translate({item.cx ?? 0}, {(item.cy ?? 0) - 18})"
							tabindex="0"
							role="button"
							aria-label="{item.camp} — {item.author}"
							onmouseenter={() => (atlas.activeEndorseIdx = idx)}
							onclick={() => (atlas.activeEndorseIdx = idx)}
							onfocus={() => (atlas.activeEndorseIdx = idx)}
							onkeydown={(e) => {
								if (e.key === 'Enter' || e.key === ' ') {
									e.preventDefault();
									atlas.activeEndorseIdx = idx;
								}
							}}
						>
							{@html LANDMARK_SVGS[item.landmark] ?? LANDMARK_SVGS.tent}
							<circle cx="0" cy="20" r="5" fill="var(--surface)" stroke="var(--accent)" stroke-width="1.8" />
							<circle cx="0" cy="20" r="2" fill="var(--accent)" />
						</g>
					{/each}
				</svg>
			</div>

			<!-- 3 Rolled Parchment Scroll Endorsement Cards -->
			<div
				class="border-strong relative grid grid-cols-1 gap-7 border-l border-dashed pl-5 md:grid-cols-3 md:gap-6 md:border-l-0 md:pl-0 lg:gap-8"
			>
				{#each featured as item, idx (item.id)}
					<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
					<article
						class="flex flex-col"
						onmouseenter={() => (atlas.activeEndorseIdx = idx)}
						onclick={() => (atlas.activeEndorseIdx = idx)}
						onkeydown={(e) => {
							if (e.key === 'Enter' || e.key === ' ') atlas.activeEndorseIdx = idx;
						}}
					>
						<div class="mb-4 text-left md:text-center">
							<span class="text-brass block font-mono text-[9.5px] tracking-[0.14em] uppercase">
								{item.code} // {item.distance}
							</span>
							<h3 class="text-ink mt-0.5 font-serif text-base font-bold tracking-wide">
								{item.camp}
							</h3>
						</div>

						<div
							class={[
								'scroll-card flex flex-1 flex-col justify-between px-6 py-7',
								{ 'is-highlighted': idx === atlas.activeEndorseIdx }
							]}
						>
							<blockquote class="text-ink font-serif text-[15px] leading-relaxed italic">
								“{item.quote}”
							</blockquote>

							<div class="border-soft mt-6 flex items-end justify-between gap-3 border-t pt-4">
								<div class="flex min-w-0 items-center gap-3">
									<span
										class="border-strong bg-surface-2 text-accent flex h-9 w-9 shrink-0 items-center justify-center rounded-full border font-serif text-xs font-bold"
									>
										{item.initials}
									</span>
									<div class="min-w-0">
										<p class="text-ink truncate text-sm font-semibold">{item.author}</p>
										<p class="text-muted truncate text-[11px]">{item.role} • {item.company}</p>
										<p class="text-muted-soft mt-0.5 font-mono text-[9.5px] tracking-wider uppercase">
											{item.date}
										</p>
									</div>
								</div>
								<span
									class="stamp-badge text-accent shrink-0 -rotate-6 px-1.5 py-0.5 font-mono text-[8.5px] font-bold"
								>
									{item.stamp}
								</span>
							</div>
						</div>
					</article>
				{/each}
			</div>

			<!-- Bottom Action Row -->
			<div
				class="border-soft text-muted mt-10 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 border-t pt-5 font-mono text-xs"
			>
				<button
					type="button"
					class="text-ink hover:text-accent font-semibold transition-colors"
					onclick={() => (atlas.dispatchModalOpen = true)}
				>
					[ Inspect Dispatch Log ]
				</button>
				<span class="text-brass">•</span>
				<span>{ENDORSEMENTS.length} Verified Dispatches Along the Trail</span>
				<span class="text-brass">•</span>
				<a
					href={PROFILE.linkedinUrl}
					target="_blank"
					rel="noopener noreferrer"
					class="text-accent underline underline-offset-4 hover:opacity-80">View on LinkedIn ↗</a
				>
			</div>
			<p class="text-muted-soft mt-2 text-center font-mono text-[9.5px]">
				Sample placeholder endorsements — swap with real colleague recommendations in
				<code class="bg-surface-2 rounded px-1">src/lib/data/endorsements.ts</code>.
			</p>
		</div>
	</div>
</section>
