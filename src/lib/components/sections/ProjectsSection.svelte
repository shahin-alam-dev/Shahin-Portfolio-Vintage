<script lang="ts">
	import ProjectMockup from '#lib/components/ui/ProjectMockup.svelte';
	import { PROJECTS } from '#lib/data/projects.js';
	import { atlas } from '#lib/state/atlas.svelte.js';
	import { reveal } from '#lib/utils/actions.js';

	const project = $derived(PROJECTS[atlas.activeProjectIdx]);
	const num = $derived(String(atlas.activeProjectIdx + 1).padStart(2, '0'));
	const tot = $derived(String(PROJECTS.length).padStart(2, '0'));

	function prevProject() {
		atlas.activeProjectIdx = (atlas.activeProjectIdx - 1 + PROJECTS.length) % PROJECTS.length;
	}

	function nextProject() {
		atlas.activeProjectIdx = (atlas.activeProjectIdx + 1) % PROJECTS.length;
	}
</script>

<section id="projects" class="border-ink border-b py-20 sm:py-24">
	<div class="mx-auto max-w-6xl px-5 sm:px-8 lg:px-10">
		<div class="reveal mb-10 flex flex-wrap items-end justify-between gap-4" {@attach reveal}>
			<div class="flex items-center gap-3">
				<h2 class="text-accent font-mono text-xs font-semibold tracking-[0.16em] uppercase sm:text-sm">
					// 03 // SELECTED PROJECTS
				</h2>
				<svg width="42" height="14" viewBox="0 0 42 14" class="text-brass hidden sm:block" aria-hidden="true">
					<use href="#leaf-sprig" />
				</svg>
			</div>
			<span class="text-muted font-mono text-[11px] tracking-wider uppercase">
				[ PROJECT DOSSIER // VOL. 01 ]
			</span>
		</div>

		<div
			class="reveal rounded-md p-2.5 transition-colors duration-300 sm:p-3.5"
			style="background-color: var(--leather); border: 1px solid var(--leather-edge); box-shadow: var(--shadow-card);"
			{@attach reveal}
		>
			<div
				class="bg-surface border-strong relative grid grid-cols-1 overflow-hidden rounded-sm border focus:outline-none lg:grid-cols-2"
			>
				<div
					class="journal-spine pointer-events-none absolute inset-y-0 left-1/2 z-10 hidden w-10 -translate-x-1/2 lg:block"
					aria-hidden="true"
				></div>

				<!-- Left Page: Masking-Taped Browser Mockup + Links -->
				<div
					class="border-soft relative flex flex-col justify-between border-b p-6 sm:p-9 lg:border-r lg:border-b-0 lg:p-10"
				>
					<div>
						<div
							class="bg-surface-2 border-strong group relative border p-2"
							style="box-shadow: var(--shadow-photo);"
						>
							<span class="photo-tape -top-2.5 -left-3 -rotate-12" aria-hidden="true"></span>
							<span class="photo-tape -top-2.5 -right-3 rotate-12" aria-hidden="true"></span>

							<div class="border-ink overflow-hidden rounded-sm border bg-white">
								<div
									class="flex h-6 items-center gap-1.5 border-b border-stone-200 bg-stone-100 px-2.5"
								>
									<span class="h-2 w-2 rounded-full bg-stone-300"></span>
									<span class="h-2 w-2 rounded-full bg-stone-300"></span>
									<span class="h-2 w-2 rounded-full bg-stone-300"></span>
									<span
										class="ml-2 flex-1 truncate rounded border border-stone-200 bg-white px-2 py-0.5 font-mono text-[9px] text-stone-500"
									>
										{project.url}
									</span>
								</div>
								<div class="sepia-preview aspect-[16/10] w-full overflow-hidden">
									<ProjectMockup projectId={project.id} />
								</div>
							</div>
						</div>
						<p class="text-muted mt-3 text-center font-serif text-xs italic">{project.caption}</p>
					</div>

					<div class="border-soft mt-6 space-y-3.5 border-t pt-4 text-center">
						<div class="text-muted font-mono text-[10px] tracking-wider uppercase">
							ROLE: {project.role} • YEAR: {project.year} • STACK: {project.stackLabel}
						</div>
						<div class="flex flex-wrap items-center justify-center gap-4 font-mono text-xs">
							<a
								href={project.liveUrl}
								target="_blank"
								rel="noopener noreferrer"
								class="text-ink hover:text-accent underline underline-offset-4">Live ↗</a
							>
							<a
								href={project.githubUrl}
								target="_blank"
								rel="noopener noreferrer"
								class="text-ink hover:text-accent underline underline-offset-4">GitHub ↗</a
							>
							<button
								type="button"
								class="border-strong text-accent hover:bg-surface-2 rounded-sm border px-3 py-1.5 font-semibold transition-colors"
								onclick={() => atlas.openArchModal(atlas.activeProjectIdx)}
							>
								Architecture ↗
							</button>
						</div>
					</div>
				</div>

				<!-- Right Page: Ruled Journal Details -->
				<div class="ruled-page relative flex flex-col justify-between p-6 sm:p-9 lg:p-10">
					{#key project.id}
						<div class="page-turn">
							<span class="text-brass font-mono text-[10px] tracking-[0.16em] uppercase">
								ENTRY NO. {num}
							</span>
							<h3 class="text-ink mt-1 font-serif text-3xl font-bold sm:text-4xl">
								{project.title}
							</h3>
							<p class="text-muted border-soft mt-1 border-b pb-4 font-serif text-base italic">
								{project.subtitle}
							</p>
							<p class="text-muted mt-4 text-sm leading-relaxed sm:text-[15px]">
								{project.desc}
							</p>
							<ul class="mt-6 space-y-3.5">
								{#each project.highlights as h (h.title)}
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
						</div>
					{/key}

					<div
						class="border-soft mt-8 flex flex-wrap items-center justify-between gap-3 border-t pt-4 font-mono text-xs"
					>
						<button
							type="button"
							class="border-strong text-ink hover:bg-surface-2 rounded-sm border px-3 py-1.5 transition-colors"
							onclick={prevProject}>← Prev</button
						>
						<div class="flex items-center gap-2">
							<span class="text-muted text-[11px] tracking-wider uppercase">
								PAGE {num} / {tot}
							</span>
							<div class="ml-2 flex items-center gap-1.5">
								{#each PROJECTS as proj, idx (proj.id)}
									<button
										type="button"
										class="border-strong h-2.5 w-2.5 rounded-full border transition-colors {idx ===
										atlas.activeProjectIdx
											? 'border-transparent'
											: 'hover:bg-surface-2 bg-transparent'}"
										style={idx === atlas.activeProjectIdx
											? 'background-color: var(--accent);'
											: ''}
										title={proj.title}
										aria-label="View {proj.title}"
										onclick={() => (atlas.activeProjectIdx = idx)}
									></button>
								{/each}
							</div>
						</div>
						<button
							type="button"
							class="border-strong text-ink hover:bg-surface-2 rounded-sm border px-3 py-1.5 transition-colors"
							onclick={nextProject}>Next →</button
						>
					</div>
				</div>
			</div>
		</div>
	</div>
</section>
