<script lang="ts">
	import BangladeshAtlas from '#lib/components/map/BangladeshAtlas.svelte';
	import { PROFILE } from '#lib/data/profile.js';
	import { atlas } from '#lib/state/atlas.svelte.js';
</script>

<section
	id="base-camp"
	class={[
		'border-ink relative flex min-h-[94vh] items-center overflow-hidden border-b',
		{ 'hero-ready': atlas.preloaderDone }
	]}
>
	<div class="mx-auto w-full max-w-7xl px-5 pt-20 pb-12 sm:px-8 sm:py-16 lg:px-10">
		<!-- Signature One-Shot Brass Drafting Survey Crosshair Sweep -->
		<span class="hero-survey-sweep" aria-hidden="true"></span>
		<div class="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-4">
			<!-- Left Column: Vintage Explorer Nameplate, Role Commission & Animated Social Seals -->
			<div class="relative z-10 space-y-5 lg:col-span-5">
				<!-- Eyebrow: Coordinates & Live Availability -->
				<div
					class="hero-stagger border-strong text-muted inline-flex flex-wrap items-center gap-2 rounded-sm border px-3 py-1.5 font-mono text-[10px] tracking-[0.14em] uppercase"
					style="background-color: var(--glass-bg); animation-delay: 50ms;"
				>
					<svg
						width="13"
						height="13"
						viewBox="0 0 24 24"
						fill="none"
						stroke="var(--brass)"
						stroke-width="1.8"
						class="hero-compass-sway"
						aria-hidden="true"
					>
						<circle cx="12" cy="12" r="9" />
						<polygon
							points="12,5 14.5,12 12,19 9.5,12"
							fill="var(--brass)"
							fill-opacity="0.35"
						/>
					</svg>
					<span>Base Camp · Narayanganj, BD</span>
					<span class="text-brass">•</span>
					<span class="text-ink inline-flex items-center gap-1.5 font-medium">
						<span class="relative flex h-2 w-2">
							<span
								class="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-75"
							></span>
							<span class="relative inline-flex h-2 w-2 rounded-full bg-emerald-600"></span>
						</span>
						Open for Roles
					</span>
				</div>

				<!-- Prominent Nameplate (Copperplate Ink-Wipe Reveal) -->
				<div>
					<span
						class="hero-ink-wipe mb-1 block font-mono text-[10.5px] tracking-[0.2em] uppercase"
						style="color: var(--eyebrow-brass); animation-delay: 80ms;"
					>
						Cartographer of Full-Stack Systems
					</span>
					<h1
						class="hero-ink-wipe text-ink font-serif text-[3.1rem] leading-[0.98] font-semibold tracking-tight sm:text-[4rem] xl:text-[4.55rem]"
						style="animation-delay: 160ms;"
					>
						{PROFILE.name}
					</h1>

					<!-- Animated Brass Divider Rule + Leaf Sprig -->
					<div class="mt-3.5 flex items-center gap-3">
						<span
							class="hero-rule-anim block h-[1.5px] w-24 sm:w-32"
							style="background: linear-gradient(to right, var(--accent), var(--brass), transparent); animation-delay: 240ms;"
							aria-hidden="true"
						></span>
						<svg
							width="34"
							height="12"
							viewBox="0 0 42 14"
							class="text-brass opacity-80"
							aria-hidden="true"
						>
							<use href="#leaf-sprig" />
						</svg>
					</div>
				</div>

				<!-- Highlighted Role & Current Company Commission Plate (Brass Stamp Thud) -->
				<div
					class="hero-stamp-thud inline-flex flex-wrap items-center gap-x-2.5 gap-y-1 rounded-sm border px-3.5 py-2"
					style="background-color: var(--brass-tint); border-color: var(--border-strong); animation-delay: 420ms;"
				>
					<span class="text-accent font-mono text-xs font-semibold tracking-[0.08em] uppercase sm:text-[13px]">
						{PROFILE.role}
					</span>
					<span class="text-muted-soft font-serif text-sm italic">at</span>
					<button
						type="button"
						class="text-ink hover:text-accent font-serif text-lg leading-none font-semibold transition-colors sm:text-[1.2rem]"
						title="Jump to Experience"
						onclick={() => atlas.scrollToSection('experience')}
					>
						{PROFILE.company}
					</button>
					<span class="text-muted-soft hidden font-mono text-[10px] tracking-wider uppercase sm:inline">
						· {PROFILE.companyLocation}
					</span>
				</div>

				<!-- Personal Bio -->
				<p
					class="hero-stagger text-muted max-w-lg text-[15.5px] leading-relaxed sm:text-[16.5px]"
					style="animation-delay: 320ms;"
				>
					A software engineer with 2+ years of experience building full-stack web applications.
					Currently, I'm working on an ERP project where I also handle clients directly,
					understanding their requirements, solving real business problems, and delivering clean,
					reliable work on time.
				</p>

				<!-- Resume CTA + Square Letterpress Icon-Only Social Stamps -->
				<div
					class="hero-stagger flex flex-wrap items-center gap-3 pt-1"
					style="animation-delay: 410ms;"
				>
					<button
						type="button"
						class="btn-resume-hero inline-flex h-[42px] items-center gap-2 rounded-sm px-5 font-mono text-xs font-medium tracking-[0.12em] uppercase"
						onclick={() => (atlas.resumeModalOpen = true)}
					>
						<svg
							width="14"
							height="14"
							viewBox="0 0 24 24"
							fill="none"
							stroke="currentColor"
							stroke-width="1.9"
							stroke-linecap="round"
							stroke-linejoin="round"
							aria-hidden="true"
						>
							<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
							<path d="M14 2v6h6M8 13h8M8 17h5" />
						</svg>
						<span>Resume</span>
						<span aria-hidden="true">↗</span>
					</button>

					<span class="border-strong h-6 w-px border-l opacity-50" aria-hidden="true"></span>

					<div class="flex items-center gap-2.5">
						<a
							href={PROFILE.linkedinUrl}
							target="_blank"
							rel="noopener noreferrer"
							class="social-stamp"
							aria-label="LinkedIn profile"
						>
							<span class="social-stamp-fill" aria-hidden="true"></span>
							<span class="social-stamp-reticle tl" aria-hidden="true"></span>
							<span class="social-stamp-reticle tr" aria-hidden="true"></span>
							<span class="social-stamp-reticle bl" aria-hidden="true"></span>
							<span class="social-stamp-reticle br" aria-hidden="true"></span>
							<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
								<path
									d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z"
								/>
							</svg>
							<span class="social-stamp-tip" aria-hidden="true">LinkedIn ↗</span>
						</a>

						<a
							href={PROFILE.githubUrl}
							target="_blank"
							rel="noopener noreferrer"
							class="social-stamp"
							aria-label="GitHub profile"
						>
							<span class="social-stamp-fill" aria-hidden="true"></span>
							<span class="social-stamp-reticle tl" aria-hidden="true"></span>
							<span class="social-stamp-reticle tr" aria-hidden="true"></span>
							<span class="social-stamp-reticle bl" aria-hidden="true"></span>
							<span class="social-stamp-reticle br" aria-hidden="true"></span>
							<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
								<path
									d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2Z"
								/>
							</svg>
							<span class="social-stamp-tip" aria-hidden="true">GitHub ↗</span>
						</a>

						<a
							href={PROFILE.discordUrl}
							target="_blank"
							rel="noopener noreferrer"
							class="social-stamp"
							aria-label="Discord profile ({PROFILE.discordUsername})"
						>
							<span class="social-stamp-fill" aria-hidden="true"></span>
							<span class="social-stamp-reticle tl" aria-hidden="true"></span>
							<span class="social-stamp-reticle tr" aria-hidden="true"></span>
							<span class="social-stamp-reticle bl" aria-hidden="true"></span>
							<span class="social-stamp-reticle br" aria-hidden="true"></span>
							<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
								<path
									d="M20.317 4.37a19.79 19.79 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.74 19.74 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.1 14.1 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.1 13.1 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.3 12.3 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.84 19.84 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028ZM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418Zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418Z"
								/>
							</svg>
							<span class="social-stamp-tip" aria-hidden="true">Discord ↗</span>
						</a>
					</div>
				</div>

				<!-- Footer Meta Strip with Quick Copy Email -->
				<div
					class="hero-stagger border-soft text-muted flex flex-wrap items-center gap-x-3 gap-y-2 border-t pt-4 font-mono text-xs tracking-[0.06em] uppercase"
					style="animation-delay: 500ms;"
				>
					<span>2+ Years Experience</span>
					<span class="text-brass">•</span>
					<button
						type="button"
						class="text-ink hover:text-accent normal-case underline decoration-dotted underline-offset-4 transition-colors"
						onclick={() => atlas.copyEmail()}
					>
						{atlas.emailCopied ? 'Copied ✓' : PROFILE.email}
					</button>
				</div>
			</div>

			<!-- Right Column: Engraved Copperplate Bangladesh Atlas Map -->
			<div class="relative flex justify-center lg:col-span-7 lg:justify-end">
				<div class="hero-map-reveal flex w-full justify-center lg:justify-end">
					<BangladeshAtlas />
				</div>
			</div>
		</div>
	</div>
</section>
