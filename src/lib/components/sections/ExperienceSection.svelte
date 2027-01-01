<script lang="ts">
	import { EXPERIENCE } from '#lib/data/experience.js';
	import { atlas } from '#lib/state/atlas.svelte.js';
	import { reveal } from '#lib/utils/actions.js';

	const exp = $derived(EXPERIENCE[atlas.activeExpIdx]);
	const dropX = $derived([166, 500, 833][atlas.activeExpIdx] ?? 833);
</script>

<section id="experience" class="border-ink border-b py-20 sm:py-24">
	<div class="mx-auto max-w-6xl px-5 sm:px-8 lg:px-10">
		<div class="reveal mb-10 flex flex-wrap items-end justify-between gap-4" {@attach reveal}>
			<div class="flex items-center gap-3">
				<h2 class="text-accent font-mono text-xs font-semibold tracking-[0.16em] uppercase sm:text-sm">
					// 04 // EXPERIENCE
				</h2>
				<svg width="42" height="14" viewBox="0 0 42 14" class="text-brass hidden sm:block" aria-hidden="true">
					<use href="#leaf-sprig" />
				</svg>
			</div>
			<span class="text-muted font-mono text-[11px] tracking-wider uppercase">
				[ EXPEDITION ROUTE • 2022 — PRESENT ]
			</span>
		</div>

		<div class="reveal" {@attach reveal}>
			<!-- Desktop Horizontal Winding S-Curve Route -->
			<div class="relative hidden pt-4 pb-6 md:block">
				<svg viewBox="0 0 1000 130" class="block h-32 w-full overflow-visible" aria-hidden="true">
					<path
						class="ink-draw-path"
						d="M 40 66 C 180 20, 320 112, 500 66 C 680 20, 820 112, 960 66"
						fill="none"
						stroke="var(--border-strong)"
						stroke-width="2"
						stroke-dasharray="6 6"
					/>
					<line
						x1={dropX}
						y1="74"
						x2={dropX}
						y2="152"
						stroke="var(--accent)"
						stroke-width="1.6"
						stroke-dasharray="4 4"
					/>
				</svg>
				<div class="pointer-events-none absolute inset-x-0 top-0 grid h-32 grid-cols-3">
					{#each EXPERIENCE as item, idx (item.id)}
						{const active = $derived(idx === atlas.activeExpIdx)}
						<div class="pointer-events-auto flex flex-col items-center justify-center">
							<button
								type="button"
								class="group flex flex-col items-center focus:outline-none"
								onclick={() => (atlas.activeExpIdx = idx)}
							>
								<span
									class="bg-surface flex h-11 w-11 items-center justify-center rounded-full border-2 transition-all {active
										? 'scale-110 shadow-md'
										: 'border-strong hover:border-accent'}"
									style={active
										? 'border-color: var(--accent); box-shadow: 0 0 0 3px var(--brass-tint);'
										: ''}
								>
									<svg
										width="20"
										height="20"
										viewBox="0 0 24 24"
										fill="none"
										stroke={active ? 'var(--accent)' : 'var(--brass)'}
										stroke-width="1.6"
										aria-hidden="true"
									>
										<circle cx="12" cy="12" r="9" />
										<polygon
											points="12,5 14.5,12 12,19 9.5,12"
											fill={active ? 'var(--accent)' : 'var(--brass)'}
											fill-opacity="0.35"
										/>
									</svg>
								</span>
								<span
									class="mt-2 font-mono text-[10px] tracking-wider uppercase {active
										? 'text-accent font-semibold'
										: 'text-muted'}"
								>
									{item.dates}
								</span>
								<span class="text-ink mt-0.5 font-serif text-sm font-bold">{item.role}</span>
								<span class="text-muted-soft font-mono text-[9.5px]">{item.sub}</span>
							</button>
						</div>
					{/each}
				</div>
			</div>

			<!-- Mobile Stacked Selector Tabs -->
			<div class="mb-5 flex flex-col gap-2 md:hidden">
				{#each EXPERIENCE as item, idx (item.id)}
					{const active = $derived(idx === atlas.activeExpIdx)}
					<button
						type="button"
						class="flex items-center justify-between rounded-sm border px-3 py-2 text-left font-mono text-[10.5px] tracking-wider uppercase {active
							? 'btn-primary border-transparent'
							: 'border-ink text-muted bg-surface'}"
						onclick={() => (atlas.activeExpIdx = idx)}
					>
						<span>{item.role}</span>
						<span>{item.dates}</span>
					</button>
				{/each}
			</div>

			<!-- Detail Ledger Card -->
			<div class="antique-card rounded-sm p-6 sm:p-9">
				<div class="border-soft flex flex-wrap items-start justify-between gap-4 border-b pb-4">
					<div>
						<h3 class="text-ink font-serif text-2xl font-bold sm:text-3xl">{exp.role}</h3>
						<p class="text-muted mt-1.5 font-mono text-xs tracking-wider uppercase">
							{exp.company} • {exp.dates}
						</p>
					</div>
					<span
						class="stamp-badge text-accent shrink-0 -rotate-3 px-2.5 py-1 font-mono text-[10px] font-semibold"
					>
						{exp.stamp}
					</span>
				</div>
				<ul class="mt-5 space-y-3">
					{#each exp.bullets as bullet (bullet)}
						<li class="text-muted flex items-start gap-2.5 text-sm leading-relaxed">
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
							<span>{bullet}</span>
						</li>
					{/each}
				</ul>
				<div class="border-soft mt-6 flex flex-wrap gap-1.5 border-t pt-4">
					{#each exp.stack as tech (tech)}
						<span class="border-soft bg-surface-2 text-ink rounded-sm border px-2.5 py-1 font-mono text-[10px]">
							{tech}
						</span>
					{/each}
				</div>
			</div>
		</div>
	</div>
</section>
