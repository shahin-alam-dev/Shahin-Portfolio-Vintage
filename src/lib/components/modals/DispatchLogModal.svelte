<script lang="ts">
	import { ENDORSEMENTS } from '#lib/data/endorsements.js';
	import { PROJECTS } from '#lib/data/projects.js';
	import { atlas } from '#lib/state/atlas.svelte.js';

	let query = $state('');
	let searchEl: HTMLInputElement | undefined = $state();

	const filtered = $derived.by(() => {
		const q = query.trim().toLowerCase();
		if (!q) return ENDORSEMENTS;
		return ENDORSEMENTS.filter((e) =>
			`${e.author} ${e.role} ${e.company} ${e.camp} ${e.quote} ${e.stamp}`
				.toLowerCase()
				.includes(q)
		);
	});

	$effect(() => {
		if (atlas.dispatchModalOpen) {
			query = '';
			setTimeout(() => searchEl?.focus(), 40);
		}
	});
</script>

{#if atlas.dispatchModalOpen}
	<!-- svelte-ignore a11y_click_events_have_key_events -->
	<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
	<div
		class="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/55 p-4 backdrop-blur-sm"
		role="dialog"
		tabindex="-1"
		aria-modal="true"
		aria-label="Verified Endorsements Dispatch Log"
		onclick={(e) => {
			if (e.target === e.currentTarget) atlas.dispatchModalOpen = false;
		}}
	>
		<div
			class="antique-card relative my-8 w-full max-w-2xl rounded-sm p-6 sm:p-8"
			style="box-shadow: var(--shadow-float);"
		>
			<div class="border-soft flex items-start justify-between gap-4 border-b pb-4">
				<div>
					<span class="text-brass font-mono text-[10px] tracking-[0.16em] uppercase">
						EXPEDITION LEDGER // ARCHIVE
					</span>
					<h3 class="text-ink mt-1 font-serif text-2xl font-bold sm:text-3xl">
						Dispatch Logbook
					</h3>
				</div>
				<button
					type="button"
					class="border-strong text-ink hover:bg-surface-2 rounded-sm border px-2.5 py-1 font-mono text-xs"
					aria-label="Close dispatch log"
					onclick={() => (atlas.dispatchModalOpen = false)}>✕</button
				>
			</div>

			<div class="mt-4">
				<input
					bind:this={searchEl}
					type="text"
					bind:value={query}
					placeholder="Filter by author, company, project, or keyword..."
					class="border-strong bg-surface-2 text-ink placeholder:text-muted-soft focus:border-accent w-full rounded-sm border px-3 py-2 font-mono text-xs focus:outline-none"
				/>
			</div>

			<div class="mt-5 max-h-[55vh] space-y-4 overflow-y-auto pr-1">
				{#if filtered.length}
					{#each filtered as item (item.id)}
						{const projIdx = $derived(PROJECTS.findIndex((p) => p.id === item.projectId))}
						{const projLabel = $derived(projIdx >= 0 ? PROJECTS[projIdx].title : '')}
						<div class="border-soft bg-surface-2 space-y-2.5 rounded-sm border p-4">
							<div class="flex flex-wrap items-center justify-between gap-2">
								<span class="text-brass font-mono text-[10px] tracking-wider uppercase">
									{item.code} • {item.camp} ({item.date})
								</span>
								<span class="stamp-badge text-accent px-2 py-0.5 font-mono text-[8.5px]">
									{item.stamp}
								</span>
							</div>
							<p class="text-ink font-serif text-sm leading-relaxed italic">“{item.quote}”</p>
							<div
								class="border-soft flex flex-wrap items-center justify-between gap-2 border-t pt-2 font-mono text-[10.5px]"
							>
								<span class="text-muted">
									<strong class="text-ink font-sans">{item.author}</strong> — {item.role},
									{item.company}
								</span>
								{#if projLabel}
									<button
										type="button"
										class="text-accent underline underline-offset-4 hover:opacity-80"
										onclick={() => {
											atlas.dispatchModalOpen = false;
											atlas.jumpToProject(projIdx);
										}}
									>
										See {projLabel} ↗
									</button>
								{/if}
							</div>
						</div>
					{/each}
				{:else}
					<p class="text-muted py-8 text-center font-mono text-xs">
						No dispatches matched your filter.
					</p>
				{/if}
			</div>
		</div>
	</div>
{/if}
