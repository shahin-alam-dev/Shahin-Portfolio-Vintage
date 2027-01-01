<script lang="ts">
	import SectionHeader from '#lib/components/ui/SectionHeader.svelte';
	import { EXPERIENCE } from '#lib/data/experience.js';
	import { atlas } from '#lib/state/atlas.svelte.js';
	import { reveal } from '#lib/utils/actions.js';

	const exp = $derived(EXPERIENCE[atlas.activeExpIdx] ?? EXPERIENCE[EXPERIENCE.length - 1]);
	const dropX = $derived([250, 750][atlas.activeExpIdx] ?? 750);
</script>

<section id="experience" class="border-ink border-b py-20 sm:py-24">
	<div class="mx-auto max-w-6xl px-5 sm:px-8 lg:px-10">
		<SectionHeader
			roman="IV"
			title="Experience"
			eyebrow="Career Route · Sep 2024 — Present"
			side="{EXPERIENCE.length} Expedition Stations"
		/>

		<div class="reveal" {@attach reveal}>
			<!-- Desktop Horizontal Winding Route (2 Compass Waypoints — Zero Text Overlap) -->
			<div class="relative hidden pb-8 md:block">
				<!-- Pure S-curve route aligned right behind the 2 compass circles (y = 34) -->
				<svg
					viewBox="0 0 1000 132"
					class="pointer-events-none block h-[132px] w-full overflow-visible"
					aria-hidden="true"
				>
					<path
						class="ink-draw-path"
						d="M 80 42 C 160 22, 200 34, 250 34 C 380 34, 620 56, 750 34 C 810 24, 860 44, 920 34"
						fill="none"
						stroke="var(--border-strong)"
						stroke-width="2"
						stroke-dasharray="6 6"
						stroke-linecap="round"
					/>
					<line
						x1={dropX}
						y1="132"
						x2={dropX}
						y2="168"
						stroke="var(--accent)"
						stroke-width="1.6"
						stroke-dasharray="4 4"
					/>
				</svg>

				<div class="pointer-events-none absolute inset-x-0 top-0 grid grid-cols-2">
					{#each EXPERIENCE as item, idx (item.id)}
						{const active = $derived(idx === atlas.activeExpIdx)}
						<div class="pointer-events-auto flex flex-col items-center">
							<button
								type="button"
								class="group flex flex-col items-center focus:outline-none"
								onclick={() => (atlas.activeExpIdx = idx)}
							>
								<span class="relative mt-[10px] flex h-12 w-12 items-center justify-center">
									{#if item.isCurrent}
										<span
											class="beacon-ring absolute inset-0 rounded-full"
											style="background-color: var(--accent); opacity: 0.4;"
											aria-hidden="true"
										></span>
									{/if}
									<span
										class={[
											'relative flex h-12 w-12 items-center justify-center rounded-full border-2 transition-all',
											active
												? 'scale-110 shadow-md'
												: 'bg-surface border-strong hover:border-accent'
										]}
										style={active
											? item.isCurrent
												? 'background-color: var(--accent); border-color: var(--brass-bright); box-shadow: 0 0 0 4px var(--brass-tint);'
												: 'background-color: var(--surface); border-color: var(--accent); box-shadow: 0 0 0 3px var(--brass-tint);'
											: ''}
									>
										<svg
											width="21"
											height="21"
											viewBox="0 0 24 24"
											fill="none"
											stroke={active
												? item.isCurrent
													? 'var(--accent-ink)'
													: 'var(--accent)'
												: 'var(--brass)'}
											stroke-width="1.6"
											aria-hidden="true"
										>
											<circle cx="12" cy="12" r="9" />
											<polygon
												points="12,5 14.5,12 12,19 9.5,12"
												fill={active
													? item.isCurrent
														? 'var(--accent-ink)'
														: 'var(--accent)'
													: 'var(--brass)'}
												fill-opacity="0.35"
											/>
										</svg>
									</span>
								</span>

								<!-- Labels cleanly below the line: Company > Role > Date -->
								<span class="text-muted-soft mt-3 font-mono text-[9.5px] tracking-wider uppercase">
									{item.dates}
								</span>
								<span class="text-ink mt-0.5 font-serif text-lg font-semibold">{item.company}</span>
								<span
									class={[
										'font-mono text-[11px] font-medium transition-colors',
										active ? 'text-accent' : 'text-muted'
									]}
								>
									{item.role}
								</span>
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
						<span class="inline-flex items-center gap-1.5">
							{#if item.isCurrent}
								<span class="h-1.5 w-1.5 rounded-full bg-emerald-500"></span>
							{/if}
							{item.company}
						</span>
						<span>{item.dates}</span>
					</button>
				{/each}
			</div>

			<!-- Classic Single Detail Ledger Card -->
			<div class="antique-card rounded-sm p-6 sm:p-9">
				<div class="border-soft flex flex-wrap items-start justify-between gap-4 border-b pb-4">
					<div>
						<h3 class="text-ink font-serif text-2xl font-semibold sm:text-3xl">{exp.company}</h3>
						<p class="mt-1.5 font-mono text-xs tracking-wider uppercase">
							<span class="text-accent font-semibold">{exp.role}</span>
							<span class="text-muted-soft">
								{' '}• {exp.location} • {exp.dates}{exp.duration ? ` (${exp.duration})` : ''}
							</span>
						</p>
					</div>
					<span
						class={[
							'stamp-badge shrink-0 -rotate-3 px-2.5 py-1 font-mono text-[10px] font-semibold',
							exp.isCurrent ? 'text-accent' : 'text-muted'
						]}
					>
						{#if exp.isCurrent}
							<span class="mr-1.5 inline-block h-1.5 w-1.5 rounded-full bg-emerald-600 align-middle"></span>
						{/if}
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
