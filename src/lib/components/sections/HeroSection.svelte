<script lang="ts">
	import BangladeshAtlas from '#lib/components/map/BangladeshAtlas.svelte';
	import { PROFILE } from '#lib/data/profile.js';
	import { atlas } from '#lib/state/atlas.svelte.js';
</script>

<section id="base-camp" class="border-ink relative flex min-h-[94vh] items-center overflow-hidden border-b">
	<div class="mx-auto w-full max-w-7xl px-5 pt-20 pb-12 sm:px-8 sm:py-16 lg:px-10">
		<div class="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-4">
			<!-- Left Column: Editorial Base Camp Headline -->
			<div class="relative z-10 space-y-6 lg:col-span-5">
				<div
					class="border-strong text-muted inline-flex items-center gap-2 rounded-sm border px-3 py-1.5 font-mono text-[10.5px] tracking-wider uppercase"
					style="background-color: var(--glass-bg);"
				>
					<svg
						width="13"
						height="13"
						viewBox="0 0 24 24"
						fill="none"
						stroke="var(--brass)"
						stroke-width="1.8"
						aria-hidden="true"
					>
						<circle cx="12" cy="12" r="9" />
						<polygon
							points="12,5 14.5,12 12,19 9.5,12"
							fill="var(--brass)"
							fill-opacity="0.35"
						/>
					</svg>
					<span>{PROFILE.name.toUpperCase()} // {PROFILE.role.toUpperCase()}</span>
				</div>

				<h1
					class="font-serif text-[2.65rem] leading-[1.06] font-semibold tracking-tight sm:text-[3.35rem] xl:text-[3.9rem]"
				>
					<span class="text-accent block">Mapping scalable</span>
					<span class="text-accent block">full-stack software</span>
					<span class="text-ink block">from Narayanganj Base Camp.</span>
				</h1>

				<p class="text-muted max-w-lg text-base leading-relaxed sm:text-[17px]">
					Crafting resilient MEARN architectures, enterprise ERP workflows, and high-throughput APIs
					built to hold steady from blueprint to production.
				</p>

				<div class="flex flex-wrap items-center gap-3 pt-1">
					<a
						href="#skills"
						class="btn-primary inline-flex items-center gap-2 rounded-sm px-5 py-3 font-mono text-xs font-medium tracking-wider uppercase shadow-sm"
						onclick={(e) => {
							e.preventDefault();
							atlas.scrollToSection('skills');
						}}
					>
						<span>Explore Stack Map</span>
						<span aria-hidden="true">↓</span>
					</a>
					<button
						type="button"
						class="btn-outline inline-flex items-center gap-2 rounded-sm px-5 py-3 font-mono text-xs tracking-wide"
						onclick={() => atlas.copyEmail()}
					>
						<svg
							width="14"
							height="14"
							viewBox="0 0 24 24"
							fill="none"
							stroke="currentColor"
							stroke-width="1.8"
							stroke-linecap="round"
							><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></svg
						>
						<span>{atlas.emailCopied ? 'Copied ✓' : PROFILE.email}</span>
					</button>
				</div>

				<div
					class="border-soft text-muted-soft inline-flex flex-wrap items-center gap-x-4 gap-y-1 border-t pt-4 font-mono text-[10.5px] tracking-[0.14em] uppercase"
				>
					<span>2+ Years Expedition</span>
					<span class="text-brass">•</span>
					<span class="text-ink inline-flex items-center gap-1.5">
						<span class="inline-block h-1.5 w-1.5 rounded-full bg-emerald-600"></span>
						Open for Roles
					</span>
					<span class="text-brass">•</span>
					<span>Estd. 2022</span>
				</div>
			</div>

			<!-- Right Column: Engraved Copperplate Bangladesh Atlas Map -->
			<div class="relative flex justify-center lg:col-span-7 lg:justify-end">
				<BangladeshAtlas />
			</div>
		</div>
	</div>
</section>
