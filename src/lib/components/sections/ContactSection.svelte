<script lang="ts">
	import { onMount } from 'svelte';
	import SectionHeader from '#lib/components/ui/SectionHeader.svelte';
	import { PROFILE } from '#lib/data/profile.js';
	import { atlas } from '#lib/state/atlas.svelte.js';
	import { reveal } from '#lib/utils/actions.js';

	let name = $state('');
	let email = $state('');
	let message = $state('');
	let botcheck = $state(false);
	let error = $state('');
	let sending = $state(false);
	let submitted = $state(false);
	let stampKey = $state(0);
	let postmarkDate = $state('JAN 2027');

	onMount(() => {
		const now = new Date();
		const month = now.toLocaleString('en-US', { month: 'short' }).toUpperCase();
		postmarkDate = `${month} ${now.getFullYear()}`;
	});

	async function handleSubmit(e: SubmitEvent) {
		e.preventDefault();
		if (sending) return;

		const trimmedName = name.trim();
		const trimmedEmail = email.trim();
		const trimmedMsg = message.trim();
		const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail);

		if (!trimmedName || !emailOk || !trimmedMsg) {
			error = 'Please complete your name, a valid email address, and a message.';
			return;
		}

		error = '';
		sending = true;

		try {
			const res = await fetch('https://api.web3forms.com/submit', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
					Accept: 'application/json'
				},
				body: JSON.stringify({
					access_key: PROFILE.web3formsKey,
					subject: `Portfolio Inquiry from ${trimmedName}`,
					from_name: `${trimmedName} (via Portfolio)`,
					name: trimmedName,
					email: trimmedEmail,
					message: trimmedMsg,
					botcheck
				})
			});

			const data = (await res.json().catch(() => null)) as {
				success?: boolean;
				message?: string;
			} | null;

			if (res.ok && data?.success) {
				submitted = true;
				stampKey += 1;
				name = '';
				email = '';
				message = '';
				botcheck = false;
				atlas.showToast('Correspondence delivered: DISPATCHED ✓');
			} else {
				error =
					data?.message ||
					`Could not send your message right now. Please email ${PROFILE.email} directly.`;
			}
		} catch {
			error = `Network error while sending. Please try again or email ${PROFILE.email} directly.`;
		} finally {
			sending = false;
		}
	}

	function resetForm() {
		name = '';
		email = '';
		message = '';
		botcheck = false;
		error = '';
		submitted = false;
	}
</script>

<section id="contact" class="py-20 sm:py-24">
	<div class="mx-auto max-w-6xl px-5 sm:px-8 lg:px-10">
		<SectionHeader
			roman="VII"
			title="Contact"
			eyebrow="Air Mail Post · Narayanganj, UTC+6"
			side="Open for Roles"
		/>

		<div class="antique-card reveal reveal-postcard mx-auto max-w-5xl overflow-hidden rounded-sm" {@attach reveal}>
			<div class="grid grid-cols-1 divide-y divide-stone-500/25 lg:grid-cols-2 lg:divide-x lg:divide-y-0">
				<!-- Left Half: Ruled Correspondence Form -->
				<div class="relative p-7 sm:p-10 lg:p-12">
					<div class="mb-7 flex items-center justify-between gap-2">
						<h3 class="text-muted font-mono text-xs font-semibold tracking-[0.16em] uppercase">
							CORRESPONDENCE
						</h3>
						{#if submitted}
							{#key stampKey}
								<span
									class="stamp-badge stamp-animate text-accent px-2.5 py-0.5 font-mono text-[10px] font-bold"
								>
									DISPATCHED ✓
								</span>
							{/key}
						{/if}
					</div>

					{#if !submitted}
						<form class="space-y-6" novalidate onsubmit={handleSubmit}>
							<!-- Hidden honeypot spam field for Web3Forms -->
							<input
								type="checkbox"
								name="botcheck"
								bind:checked={botcheck}
								class="hidden"
								tabindex="-1"
								autocomplete="off"
								aria-hidden="true"
							/>

							<div>
								<label
									for="pc-name"
									class="text-muted mb-1 block font-mono text-[10px] tracking-widest uppercase"
								>
									NAME:
								</label>
								<input
									id="pc-name"
									name="name"
									type="text"
									required
									disabled={sending}
									bind:value={name}
									placeholder="Your full name"
									class="border-strong text-ink placeholder:text-muted-soft/60 focus:border-accent w-full border-0 border-b bg-transparent py-2 text-sm focus:outline-none disabled:opacity-60"
								/>
							</div>

							<div>
								<label
									for="pc-email"
									class="text-muted mb-1 block font-mono text-[10px] tracking-widest uppercase"
								>
									EMAIL:
								</label>
								<input
									id="pc-email"
									name="email"
									type="email"
									required
									disabled={sending}
									bind:value={email}
									placeholder="you@example.com"
									class="border-strong text-ink placeholder:text-muted-soft/60 focus:border-accent w-full border-0 border-b bg-transparent py-2 text-sm focus:outline-none disabled:opacity-60"
								/>
							</div>

							<div>
								<label
									for="pc-message"
									class="text-muted mb-1 block font-mono text-[10px] tracking-widest uppercase"
								>
									MESSAGE:
								</label>
								<textarea
									id="pc-message"
									name="message"
									rows="3"
									required
									disabled={sending}
									bind:value={message}
									placeholder="Tell me about the role or project..."
									class="border-strong text-ink placeholder:text-muted-soft/60 focus:border-accent w-full resize-none border-0 border-b bg-transparent py-2 text-sm leading-7 focus:outline-none disabled:opacity-60"
									style="background-image: repeating-linear-gradient(to bottom, transparent, transparent 27px, var(--rule-line) 27px, var(--rule-line) 28px);"
								></textarea>
							</div>

							{#if error}
								<p class="font-mono text-xs text-red-700" role="alert">{error}</p>
							{/if}

							<button
								type="submit"
								disabled={sending}
								class="btn-primary inline-flex items-center gap-2 rounded-sm px-6 py-2.5 font-mono text-xs font-medium tracking-wider uppercase disabled:cursor-wait disabled:opacity-75"
							>
								{#if sending}
									<svg
										class="h-3.5 w-3.5 animate-spin"
										viewBox="0 0 24 24"
										fill="none"
										aria-hidden="true"
									>
										<circle
											cx="12"
											cy="12"
											r="9"
											stroke="currentColor"
											stroke-opacity="0.3"
											stroke-width="2.5"
										/>
										<path
											d="M21 12a9 9 0 0 0-9-9"
											stroke="currentColor"
											stroke-width="2.5"
											stroke-linecap="round"
										/>
									</svg>
									<span>Sending...</span>
								{:else}
									<span>Send</span>
									<span aria-hidden="true">↗</span>
								{/if}
							</button>
						</form>
					{:else}
						<div class="space-y-4 py-4">
							<p class="text-ink font-serif text-lg italic">
								Thank you — your correspondence has been stamped and delivered.
							</p>
							<p class="text-muted text-xs leading-relaxed">
								Your message was sent directly to {PROFILE.name}&rsquo;s inbox ({PROFILE.email}). I
								will get back to you as soon as possible.
							</p>
							<button
								type="button"
								class="text-accent font-mono text-xs underline underline-offset-4 hover:opacity-80"
								onclick={resetForm}>Write another</button
							>
						</div>
					{/if}
				</div>

				<!-- Right Half: Mailing Side -->
				<div class="relative flex flex-col justify-between p-7 sm:p-10 lg:p-12">
					<div class="relative mb-8 flex items-start justify-end">
						<svg
							class="postcard-postmark text-muted-soft pointer-events-none absolute top-4 right-14 h-16 w-36 opacity-60"
							viewBox="0 0 150 64"
							fill="none"
							aria-hidden="true"
						>
							<path d="M2 16 Q16 10 30 16 T58 16 T86 16" stroke="currentColor" stroke-width="1" />
							<path d="M2 26 Q16 20 30 26 T58 26 T86 26" stroke="currentColor" stroke-width="1" />
							<path d="M2 36 Q16 30 30 36 T58 36 T86 36" stroke="currentColor" stroke-width="1" />
							<circle cx="110" cy="30" r="24" stroke="currentColor" stroke-width="1.1" />
							<circle cx="110" cy="30" r="19" stroke="currentColor" stroke-width="0.7" stroke-dasharray="2 2" />
							<text x="110" y="27" text-anchor="middle" font-family="'IBM Plex Mono'" font-size="5" fill="currentColor">NARAYANGANJ</text>
							<text x="110" y="36" text-anchor="middle" font-family="'IBM Plex Mono'" font-size="5.8" fill="currentColor">{postmarkDate}</text>
						</svg>

						<div class="postage-stamp postcard-stamp-thump relative z-10 flex h-24 w-20 items-center justify-center p-1.5">
							<div class="border-strong bg-surface flex h-full w-full flex-col items-center justify-center border">
								<span class="text-brass font-mono text-[7px] tracking-widest uppercase">AIR MAIL</span>
								<div class="border-brass my-1 flex h-10 w-10 items-center justify-center rounded-full border">
									<span class="text-ink font-serif text-base font-bold">SA</span>
								</div>
								<span class="text-muted font-mono text-[7px] tracking-wider uppercase">23°N 90°E</span>
							</div>
						</div>
					</div>

					<div class="my-auto space-y-3">
						<span class="text-muted block font-mono text-[10px] tracking-widest uppercase">TO:</span>
						<div class="border-soft border-b pb-2">
							<p class="text-ink font-serif text-2xl font-bold sm:text-3xl">{PROFILE.name}</p>
						</div>
						<div class="border-soft border-b pb-2">
							<p class="text-muted font-serif text-base italic">{PROFILE.role}</p>
						</div>
						<div class="border-soft flex items-center justify-between gap-2 border-b pb-2">
							<span class="text-ink font-mono text-xs break-all sm:text-sm">{PROFILE.email}</span>
							<button
								type="button"
								class="border-ink text-muted hover:text-ink hover:bg-surface-2 shrink-0 rounded-sm border p-1.5 transition-colors"
								title="Copy email"
								aria-label="Copy email"
								onclick={() => atlas.copyEmail()}
							>
								<svg
									width="13"
									height="13"
									viewBox="0 0 24 24"
									fill="none"
									stroke="currentColor"
									stroke-width="1.8"
									stroke-linecap="round"
									><rect x="9" y="9" width="13" height="13" rx="2" /><path
										d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"
									/></svg
								>
							</button>
						</div>
						<div class="border-soft border-b pb-2">
							<p class="text-muted font-mono text-xs">{PROFILE.location} (UTC+6)</p>
						</div>
					</div>

					<div class="mt-8 flex flex-wrap items-center gap-5 font-mono text-xs">
						<a
							href={PROFILE.githubUrl}
							target="_blank"
							rel="noopener noreferrer"
							class="text-ink hover:text-accent underline underline-offset-4">GitHub ↗</a
						>
						<a
							href={PROFILE.linkedinUrl}
							target="_blank"
							rel="noopener noreferrer"
							class="text-ink hover:text-accent underline underline-offset-4">LinkedIn ↗</a
						>
						<button
							type="button"
							class="text-accent underline underline-offset-4 hover:opacity-80"
							onclick={() => (atlas.resumeModalOpen = true)}>Resume ↗</button
						>
					</div>
				</div>
			</div>
		</div>
	</div>
</section>
