<script lang="ts">
	import { PROJECTS } from '#lib/data/projects.js';
	import { atlas } from '#lib/state/atlas.svelte.js';

	const project = $derived(
		atlas.archModalProjectIdx !== null ? PROJECTS[atlas.archModalProjectIdx] : null
	);
</script>

{#if project}
	<!-- svelte-ignore a11y_click_events_have_key_events -->
	<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
	<div
		class="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/55 p-4 backdrop-blur-sm"
		role="dialog"
		tabindex="-1"
		aria-modal="true"
		aria-label="System Architecture Deep Dive"
		onclick={(e) => {
			if (e.target === e.currentTarget) atlas.archModalProjectIdx = null;
		}}
	>
		<div
			class="antique-card relative my-8 w-full max-w-3xl rounded-sm p-6 sm:p-8"
			style="box-shadow: var(--shadow-float);"
		>
			<div class="border-soft flex items-start justify-between gap-4 border-b pb-4">
				<div>
					<span class="text-brass font-mono text-[10px] tracking-[0.16em] uppercase">
						SYSTEM ARCHITECTURE // BLUEPRINT
					</span>
					<h3 class="text-ink mt-1 font-serif text-2xl font-bold sm:text-3xl">
						{project.title} — Architecture
					</h3>
				</div>
				<button
					type="button"
					class="border-strong text-ink hover:bg-surface-2 rounded-sm border px-2.5 py-1 font-mono text-xs"
					aria-label="Close architecture modal"
					onclick={() => (atlas.archModalProjectIdx = null)}>✕</button
				>
			</div>

			<div
				class="border-strong mt-5 overflow-x-auto rounded-sm border p-3 sm:p-4"
				style="background-color: var(--sea-bg);"
			>
				<div class="min-w-[540px]">
					<svg
						viewBox="0 0 640 120"
						class="block h-auto w-full"
						role="img"
						aria-label="System architecture diagram for {project.title}"
					>
						{#each project.arch.nodes as label, i (label)}
							{const x = $derived(14 + i * 160)}
							<rect
								{x}
								y="30"
								width="128"
								height="60"
								rx="3"
								fill="var(--surface)"
								stroke="var(--border-strong)"
								stroke-width="1.4"
							/>
							<rect
								x={x + 4}
								y="34"
								width="120"
								height="52"
								rx="2"
								fill="none"
								stroke="var(--border-soft)"
								stroke-width="0.9"
							/>
							<text
								x={x + 64}
								y="63"
								text-anchor="middle"
								font-family="'IBM Plex Mono', monospace"
								font-size="9.5"
								font-weight="600"
								fill="var(--ink)">{label}</text
							>
							{#if i < project.arch.nodes.length - 1}
								<line
									x1={x + 128}
									y1="60"
									x2={x + 160}
									y2="60"
									stroke="var(--accent)"
									stroke-width="1.6"
									class="flow-dash"
								/>
							{/if}
						{/each}
					</svg>
				</div>
			</div>

			<div class="mt-5 grid grid-cols-3 gap-3">
				{#each project.arch.metrics as m (m.label)}
					<div class="border-soft bg-surface-2 rounded-sm border p-3 text-center">
						<span class="text-ink block font-serif text-lg font-bold">{m.value}</span>
						<span class="text-muted mt-0.5 block font-mono text-[9.5px] tracking-wider uppercase">
							{m.label}
						</span>
					</div>
				{/each}
			</div>
			<p class="text-muted-soft mt-1.5 text-right font-mono text-[9.5px]">
				Representative sample metrics — replace with production telemetry.
			</p>

			<div class="border-soft mt-5 border-t pt-4">
				<h4 class="text-accent mb-2.5 font-mono text-[10.5px] font-semibold tracking-widest uppercase">
					Key Architectural Decisions
				</h4>
				<ul class="text-muted space-y-2 text-sm">
					{#each project.arch.decisions as decision (decision)}
						<li class="flex items-start gap-2">
							<span class="text-brass mt-1">◆</span>
							<span>{decision}</span>
						</li>
					{/each}
				</ul>
			</div>
		</div>
	</div>
{/if}
