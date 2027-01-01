<script lang="ts">
	import { PROFILE } from '#lib/data/profile.js';
	import { atlas } from '#lib/state/atlas.svelte.js';
</script>

{#if atlas.resumeModalOpen}
	<!-- svelte-ignore a11y_click_events_have_key_events -->
	<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
	<div
		id="resume-modal"
		class="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/55 p-4 backdrop-blur-sm"
		role="dialog"
		tabindex="-1"
		aria-modal="true"
		aria-label="Resume Summary"
		onclick={(e) => {
			if (e.target === e.currentTarget) atlas.resumeModalOpen = false;
		}}
	>
		<div
			id="resume-sheet"
			class="antique-card relative my-8 w-full max-w-2xl rounded-sm p-6 sm:p-9"
			style="box-shadow: var(--shadow-float);"
		>
			<div class="border-strong flex items-start justify-between gap-4 border-b pb-4">
				<div>
					<h2 class="text-ink font-serif text-3xl font-bold">{PROFILE.name}</h2>
					<p class="text-muted mt-1 font-mono text-xs tracking-wider uppercase">
						{PROFILE.role} • MEARN Stack • {PROFILE.location}
					</p>
					<p class="text-accent mt-1 font-mono text-xs">{PROFILE.email}</p>
				</div>
				<div class="no-print flex shrink-0 items-center gap-2">
					<button
						type="button"
						class="btn-primary rounded-sm px-3 py-1.5 font-mono text-[11px] tracking-wider uppercase"
						onclick={() => window.print()}>Print / Save PDF</button
					>
					<button
						type="button"
						class="border-strong text-ink rounded-sm border px-2.5 py-1.5 font-mono text-xs"
						aria-label="Close resume"
						onclick={() => (atlas.resumeModalOpen = false)}>✕</button
					>
				</div>
			</div>

			<div class="text-muted mt-5 space-y-5 text-sm leading-relaxed">
				<div>
					<h3 class="text-ink mb-1.5 font-mono text-[11px] font-semibold tracking-widest uppercase">
						Summary
					</h3>
					<p>
						Software Engineer II specializing in MEARN architecture, distributed enterprise
						platforms, and scalable web infrastructure. Focused on resilient APIs, clean
						React/Next.js interfaces, and maintainable TypeScript codebases.
					</p>
				</div>
				<div>
					<h3 class="text-ink mb-1.5 font-mono text-[11px] font-semibold tracking-widest uppercase">
						Technical Stack
					</h3>
					<p>
						<strong class="text-ink">Frontend:</strong> React.js, Next.js, TypeScript, Tailwind CSS,
						JavaScript (ES6+), HTML5/CSS3
					</p>
					<p>
						<strong class="text-ink">Backend:</strong> Node.js, Express.js, REST APIs, JWT &amp;
						Firebase Auth, Stripe Webhooks
					</p>
					<p>
						<strong class="text-ink">Database &amp; DevOps:</strong> MongoDB, Mongoose, Aggregation
						Pipelines, Indexing, Git/GitHub, Vercel, CI/CD
					</p>
				</div>
				<div>
					<h3 class="text-ink mb-1.5 font-mono text-[11px] font-semibold tracking-widest uppercase">
						Selected Projects
					</h3>
					<ul class="list-disc space-y-1 pl-5">
						<li>
							<strong class="text-ink">MediShine:</strong> Multi-vendor healthcare e-commerce
							platform with RBAC dashboards, Stripe checkout, and MongoDB analytics.
						</li>
						<li>
							<strong class="text-ink">ShinerLux:</strong> Real estate listing &amp; CRM platform
							with filterable search and agent inquiry flows.
						</li>
						<li>
							<strong class="text-ink">Shinefix:</strong> On-demand home repair platform with
							Firebase Auth and real-time booking tracking.
						</li>
					</ul>
				</div>
				<div>
					<h3 class="text-ink mb-1.5 font-mono text-[11px] font-semibold tracking-widest uppercase">
						Experience
					</h3>
					<p>
						<strong class="text-ink">Software Engineer II</strong> (2024 — PRESENT) • Enterprise
						Systems, Dhaka, BD
					</p>
					<p>
						<strong class="text-ink">Full-Stack Developer</strong> (2023 — 2024) • Web &amp; Cloud
						Systems, Dhaka, BD
					</p>
					<p><strong class="text-ink">Junior Web Developer</strong> (2022 — 2023) • Dhaka, BD</p>
				</div>
			</div>
		</div>
	</div>
{/if}
