<script lang="ts">
	import { onMount } from 'svelte';
	import { ACTIVITY_DATA, MONTHS } from '#lib/data/activity.js';
	import { PROFILE } from '#lib/data/profile.js';
	import { atlas } from '#lib/state/atlas.svelte.js';
	import type { ActivityYearData } from '#lib/types.js';
	import { reveal } from '#lib/utils/actions.js';

	let store = $state<Record<number, ActivityYearData>>({
		2026: ACTIVITY_DATA[2026],
		2025: ACTIVITY_DATA[2025]
	});
	let sourceBadge = $state('Sample Preview Data');
	let githubLink = $state(PROFILE.githubUrl);
	let hoveredTip = $state('');

	const yearData = $derived(store[atlas.activeYear] ?? ACTIVITY_DATA[2026]);
	const maxVal = $derived(Math.max(...yearData.weeks, 1));

	const statRows = $derived([
		['LONGEST STREAK', yearData.longestStreak],
		['CURRENT STREAK', yearData.currentStreak],
		['MOST ACTIVE DAY', yearData.mostActiveDay],
		['TOP LANGUAGE', yearData.topLanguage],
		['PUBLIC REPOS', yearData.publicRepos]
	]);

	async function fetchGitHubIfConfigured(year: number) {
		const user = PROFILE.githubUsername.trim();
		if (!user) return;
		const cacheKey = `sa-gh-${user}-${year}`;
		try {
			const cached = localStorage.getItem(cacheKey);
			if (cached) {
				const parsed = JSON.parse(cached) as { ts: number; data: ActivityYearData };
				if (Date.now() - parsed.ts < 3600000) {
					store[year] = parsed.data;
					sourceBadge = `Cached Live • ${user}`;
					githubLink = `https://github.com/${user}`;
					return;
				}
			}
			const res = await fetch(
				`https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(user)}?y=${year}`
			);
			if (!res.ok) return;
			const json = (await res.json()) as { contributions?: { count?: number }[] };
			if (!json.contributions?.length) return;
			const weeks = new Array<number>(52).fill(0);
			let total = 0;
			json.contributions.forEach((d, idx) => {
				const count = d.count || 0;
				weeks[Math.min(51, Math.floor(idx / 7))] += count;
				total += count;
			});
			const liveData: ActivityYearData = { ...ACTIVITY_DATA[year], total, weeks };
			store[year] = liveData;
			localStorage.setItem(cacheKey, JSON.stringify({ ts: Date.now(), data: liveData }));
			sourceBadge = `Live GitHub • ${user}`;
			githubLink = `https://github.com/${user}`;
		} catch {
			// Fall back quietly to sample data
		}
	}

	onMount(() => {
		fetchGitHubIfConfigured(2026);
		fetchGitHubIfConfigured(2025);
	});
</script>

<section id="activity" class="border-ink border-b py-20 sm:py-24">
	<div class="mx-auto max-w-6xl px-5 sm:px-8 lg:px-10">
		<div class="reveal mb-10 flex flex-wrap items-center justify-between gap-4" {@attach reveal}>
			<div class="flex items-center gap-3">
				<h2 class="text-accent font-mono text-xs font-semibold tracking-[0.16em] uppercase sm:text-sm">
					// 05 // ACTIVITY
				</h2>
				<svg width="42" height="14" viewBox="0 0 42 14" class="text-brass hidden sm:block" aria-hidden="true">
					<use href="#leaf-sprig" />
				</svg>
			</div>
			<div class="flex items-center gap-3">
				<span class="text-muted hidden font-mono text-[11px] tracking-wider uppercase sm:inline">
					[ ANNUAL ASTROLABE • {atlas.activeYear} ]
				</span>
				<div
					class="border-strong bg-surface-2 inline-flex rounded-full border p-0.5"
					role="group"
					aria-label="Select contribution year"
				>
					{#each [2026, 2025] as yr (yr)}
						{const act = $derived(atlas.activeYear === yr)}
						<button
							type="button"
							class="rounded-full px-3 py-1 font-mono text-[11px] transition-all"
							style:background-color={act ? 'var(--accent)' : 'transparent'}
							style:color={act ? 'var(--accent-ink)' : 'var(--muted)'}
							onclick={() => (atlas.activeYear = yr)}>{yr}</button
						>
					{/each}
				</div>
			</div>
		</div>

		<div class="reveal grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10" {@attach reveal}>
			<!-- Left: Circular Astrolabe Radial SVG Dial -->
			<div class="relative flex flex-col items-center lg:col-span-6">
				{#if hoveredTip}
					<div
						class="border-strong bg-surface text-ink pointer-events-none absolute top-0 z-20 rounded-sm border px-3 py-1.5 font-mono text-[11px] whitespace-nowrap shadow-md"
					>
						{hoveredTip}
					</div>
				{/if}

				<div class="relative aspect-square w-full max-w-[440px]">
					<svg
						viewBox="0 0 460 460"
						class="block h-full w-full select-none"
						role="img"
						aria-label="Circular astrolabe radial chart of 52 weekly GitHub commits"
					>
						<defs>
							<path
								id="astro-arc-path"
								d="M 230,230 m -208,0 a 208,208 0 1,1 416,0 a 208,208 0 1,1 -416,0"
							/>
						</defs>
						<text
							font-family="'IBM Plex Mono', monospace"
							font-size="8.5"
							letter-spacing="1.8"
							fill="var(--muted-soft)"
							opacity="0.85"
						>
							<textPath href="#astro-arc-path" startOffset="28%">
								ANNUAL EXPEDITION RECORD • 52 WEEKS SURVEYED
							</textPath>
						</text>
						<circle
							cx="230"
							cy="230"
							r="192"
							fill="var(--surface)"
							fill-opacity="0.48"
							stroke="var(--brass)"
							stroke-width="1.5"
						/>
						<circle cx="230" cy="230" r="166" fill="none" stroke="var(--border-strong)" stroke-width="1" />
						<circle cx="230" cy="230" r="158" fill="none" stroke="var(--border-soft)" stroke-width="0.8" />
						<circle cx="230" cy="230" r="78" fill="var(--surface)" stroke="var(--brass)" stroke-width="1.6" />
						<circle cx="230" cy="230" r="71" fill="none" stroke="var(--border-soft)" stroke-width="0.9" />

						<!-- Month dividers & labels -->
						{#each MONTHS as month, i (month)}
							{const divA = $derived((i * 30 - 90) * (Math.PI / 180))}
							{const labelA = $derived((i * 30 - 75) * (Math.PI / 180))}
							<line
								x1={230 + Math.cos(divA) * 166}
								y1={230 + Math.sin(divA) * 166}
								x2={230 + Math.cos(divA) * 192}
								y2={230 + Math.sin(divA) * 192}
								stroke="var(--border-strong)"
								stroke-width="1"
							/>
							<text
								x={230 + Math.cos(labelA) * 179}
								y={230 + Math.sin(labelA) * 179 + 3}
								text-anchor="middle"
								font-family="'IBM Plex Mono', monospace"
								font-size="9.5"
								font-weight="600"
								fill="var(--ink)">{month}</text
							>
						{/each}

						<!-- 52 Weekly Commit Spokes -->
						{#each yearData.weeks as val, idx (idx)}
							{const angle = $derived(((idx / 52) * 360 - 90) * (Math.PI / 180))}
							{const ratio = $derived(val / maxVal)}
							{const outerR = $derived(86 + 14 + ratio * 54)}
							{const stroke = $derived(
								ratio > 0.66
									? 'var(--spoke-high)'
									: ratio > 0.35
										? 'var(--spoke-mid)'
										: 'var(--spoke-low)'
							)}
							{const monthName = $derived(MONTHS[Math.min(11, Math.floor((idx / 52) * 12))])}
							<line
								x1={230 + Math.cos(angle) * 86}
								y1={230 + Math.sin(angle) * 86}
								x2={230 + Math.cos(angle) * outerR}
								y2={230 + Math.sin(angle) * outerR}
								{stroke}
								stroke-width="4.5"
								stroke-linecap="round"
								class="astro-spoke"
								role="button"
								aria-label="Week {idx + 1}, {monthName}: {val} commits"
								tabindex="0"
								onmouseenter={() => (hoveredTip = `Week ${idx + 1} · ${monthName} — ${val} commits`)}
								onfocus={() => (hoveredTip = `Week ${idx + 1} · ${monthName} — ${val} commits`)}
								onmouseleave={() => (hoveredTip = '')}
								onblur={() => (hoveredTip = '')}
							/>
						{/each}

						<text
							x="230"
							y="232"
							text-anchor="middle"
							font-family="'EB Garamond', Georgia, serif"
							font-size="46"
							font-weight="600"
							style="font-variant-numeric: lining-nums tabular-nums;"
							fill="var(--ink)">{yearData.total}</text
						>
						<text
							x="230"
							y="253"
							text-anchor="middle"
							font-family="'IBM Plex Mono', monospace"
							font-size="9.5"
							letter-spacing="1.5"
							fill="var(--muted)">COMMITS • {atlas.activeYear}</text
						>
					</svg>
				</div>
			</div>

			<!-- Right: Annual Dispatch Summary Ledger Card -->
			<div class="lg:col-span-6">
				<div class="antique-card rounded-sm p-6 sm:p-8">
					<div class="border-soft border-b pb-4 text-center">
						<h3 class="text-ink font-serif text-xl font-bold tracking-wide sm:text-2xl">
							ANNUAL DISPATCH SUMMARY
						</h3>
						<div class="text-brass mt-2 flex items-center justify-center gap-2">
							<span class="h-px w-10 bg-current opacity-50"></span>
							<svg width="36" height="12" viewBox="0 0 42 14" aria-hidden="true">
								<use href="#leaf-sprig" />
							</svg>
							<span class="h-px w-10 bg-current opacity-50"></span>
						</div>
					</div>

					<div class="mt-5 space-y-3.5 font-mono text-xs sm:text-[13px]">
						{#each statRows as [k, v] (k)}
							<div class="flex items-end">
								<span class="text-muted text-[11px] tracking-wider uppercase">{k}</span>
								<span class="leader-dots"></span>
								<span class="text-ink font-serif text-base font-bold">{v}</span>
							</div>
						{/each}
					</div>

					<div class="border-soft mt-6 border-t pt-5">
						<div class="border-soft flex h-3 w-full overflow-hidden rounded-sm border">
							{#each yearData.languages as lang (lang.name)}
								<div
									style="width: {lang.pct}%; background-color: {lang.color};"
									title="{lang.name}: {lang.pct}%"
								></div>
							{/each}
						</div>
						<div class="text-muted mt-2.5 flex flex-wrap gap-x-4 gap-y-1.5 font-mono text-[10px]">
							{#each yearData.languages as lang (lang.name)}
								<span class="inline-flex items-center gap-1.5">
									<span class="h-2 w-2 rounded-full" style="background-color: {lang.color};"></span>
									{lang.name} ({lang.pct}%)
								</span>
							{/each}
						</div>
					</div>

					<div class="border-soft mt-6 flex flex-wrap items-center justify-between gap-3 border-t pt-4">
						<span
							class="border-soft bg-surface-2 text-muted-soft rounded-sm border px-2 py-0.5 font-mono text-[9.5px] tracking-wider uppercase"
						>
							{sourceBadge}
						</span>
						<a
							href={githubLink}
							target="_blank"
							rel="noopener noreferrer"
							class="btn-primary inline-flex items-center gap-1.5 rounded-sm px-4 py-2 font-mono text-[11px] tracking-wider uppercase"
						>
							<span>View GitHub</span>
							<span>↗</span>
						</a>
					</div>
				</div>
			</div>
		</div>
	</div>
</section>
