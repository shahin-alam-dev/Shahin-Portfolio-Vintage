<script lang="ts">
	import { onDestroy } from 'svelte';
	import { TOOL_ICONS } from '#lib/data/icons.js';
	import {
		DECORATIVE_FEATURES,
		SEA_ROUTES,
		SHIP_SPOTS,
		SKILL_ISLANDS
	} from '#lib/data/skills.js';
	import { atlas } from '#lib/state/atlas.svelte.js';
	import { reveal } from '#lib/utils/actions.js';

	let mapWrapEl: HTMLDivElement | undefined = $state();
	let packetLayerEl: SVGGElement | undefined = $state();
	let routesGroupEl: SVGGElement | undefined = $state();
	let sliderEl: HTMLDivElement | undefined = $state();
	// 3-copy loop: [copyIdx 0, 1, 2] x [islandIdx 0..4] for seamless infinite scrolling
	let slideEls: Record<string, HTMLElement | undefined> = {};
	const COPIES = [0, 1, 2] as const;

	let autoSailing = $state(false);
	let autoSailTimer: ReturnType<typeof setInterval> | null = null;
	let packetRaf = 0;
	let scrollRaf = 0;
	let isProgrammaticScroll = false;
	let isNormalizing = false;
	let programmaticTimer: ReturnType<typeof setTimeout> | null = null;
	let lastUserScrolledId: string | null = null;
	let hasInitializedLoop = false;

	let tooltipVisible = $state(false);
	let tooltipText = $state('');
	let tooltipX = $state(0);
	let tooltipY = $state(0);

	const activeIsland = $derived(
		SKILL_ISLANDS.find((i) => i.id === atlas.activeIslandId) ?? SKILL_ISLANDS[0]
	);
	const activeIslandIdx = $derived(
		Math.max(
			0,
			SKILL_ISLANDS.findIndex((i) => i.id === atlas.activeIslandId)
		)
	);
	const shipPos = $derived(SHIP_SPOTS[activeIsland.id] ?? [290, 294]);

	// 16 radiating portolan rhumb lines centered softly between the islands
	const RHUMB_CX = 382;
	const RHUMB_CY = 224;
	const RHUMB_R = 320;
	const RHUMB_ANGLES = Array.from({ length: 16 }, (_, i) => (i * Math.PI * 2) / 16);

	// Base organic shape with soft irregular corner wear — SVG feTurbulence displacement creates genuine torn fibers!
	const TORN_BASE_D =
		'M 26 22 Q 110 14, 210 20 T 405 16 Q 468 15, 492 26 Q 504 38, 502 68 ' +
		'Q 506 168, 498 272 T 503 442 Q 502 496, 488 532 ' +
		// Soft charred curved bite near bottom-right corner
		'C 476 544, 466 562, 452 574 Q 422 584, 344 579 T 142 582 Q 66 584, 32 574 ' +
		'Q 18 564, 19 528 Q 14 410, 21 292 T 16 122 Q 14 58, 22 34 Z';

	function getSingleCycleHeight(): number {
		const a = slideEls[`0-${SKILL_ISLANDS[0].id}`];
		const b = slideEls[`1-${SKILL_ISLANDS[0].id}`];
		if (!a || !b) return 0;
		return b.offsetTop - a.offsetTop;
	}

	function jumpSliderToMiddle(id: string) {
		if (!sliderEl) return;
		const el = slideEls[`1-${id}`];
		if (!el) return;
		isNormalizing = true;
		sliderEl.scrollTop = Math.max(0, el.offsetTop - 16);
		requestAnimationFrame(() => {
			isNormalizing = false;
		});
	}

	function scrollSliderToIsland(id: string) {
		if (!sliderEl) return;
		const curTop = sliderEl.scrollTop;
		// Pick the closest copy (0, 1, or 2) so wrapping from UI & Tools -> Frontend glides forward smoothly!
		let bestEl: HTMLElement | undefined;
		let bestDist = Infinity;
		for (const c of COPIES) {
			const el = slideEls[`${c}-${id}`];
			if (!el) continue;
			const dist = Math.abs(el.offsetTop - 16 - curTop);
			if (dist < bestDist) {
				bestDist = dist;
				bestEl = el;
			}
		}
		if (!bestEl) return;

		isProgrammaticScroll = true;
		if (programmaticTimer) clearTimeout(programmaticTimer);

		const targetTop = Math.max(0, bestEl.offsetTop - 16);
		sliderEl.scrollTo({
			top: targetTop,
			behavior: atlas.reducedMotion ? 'auto' : 'smooth'
		});

		programmaticTimer = setTimeout(() => {
			isProgrammaticScroll = false;
			normalizeLoopPosition();
		}, 650);
	}

	function normalizeLoopPosition() {
		if (!sliderEl || isNormalizing || isProgrammaticScroll) return;
		const cycleH = getSingleCycleHeight();
		if (cycleH <= 0) return;

		const firstMid = slideEls[`1-${SKILL_ISLANDS[0].id}`]?.offsetTop ?? cycleH;
		const lowBound = firstMid - cycleH * 0.5;
		const highBound = firstMid + cycleH * 1.15;

		if (sliderEl.scrollTop < lowBound) {
			isNormalizing = true;
			sliderEl.scrollTop += cycleH;
			requestAnimationFrame(() => {
				isNormalizing = false;
			});
		} else if (sliderEl.scrollTop > highBound) {
			isNormalizing = true;
			sliderEl.scrollTop -= cycleH;
			requestAnimationFrame(() => {
				isNormalizing = false;
			});
		}
	}

	function selectIsland(id: string, shouldScroll = true) {
		stopAutoSail();
		lastUserScrolledId = null;
		atlas.activeIslandId = id;
		if (shouldScroll) scrollSliderToIsland(id);
	}

	function handleSliderScroll() {
		if (!sliderEl || isNormalizing) return;
		if (scrollRaf) cancelAnimationFrame(scrollRaf);

		scrollRaf = requestAnimationFrame(() => {
			if (!sliderEl) return;
			if (!isProgrammaticScroll) {
				normalizeLoopPosition();
			}

			const anchorY = sliderEl.scrollTop + sliderEl.clientHeight * 0.34;
			let bestId = atlas.activeIslandId;
			let bestDist = Infinity;

			for (const c of COPIES) {
				for (const isl of SKILL_ISLANDS) {
					const el = slideEls[`${c}-${isl.id}`];
					if (!el) continue;
					const center = el.offsetTop + el.offsetHeight * 0.36;
					const dist = Math.abs(center - anchorY);
					if (dist < bestDist) {
						bestDist = dist;
						bestId = isl.id;
					}
				}
			}

			if (!isProgrammaticScroll && bestId !== atlas.activeIslandId) {
				stopAutoSail();
				lastUserScrolledId = bestId;
				atlas.activeIslandId = bestId;
			}
		});
	}

	function stopAutoSail() {
		if (autoSailTimer) {
			clearInterval(autoSailTimer);
			autoSailTimer = null;
		}
		autoSailing = false;
	}

	function toggleAutoSail() {
		if (autoSailing) {
			stopAutoSail();
			return;
		}
		autoSailing = true;
		autoSailTimer = setInterval(() => {
			const curIdx = SKILL_ISLANDS.findIndex((i) => i.id === atlas.activeIslandId);
			const nextIdx = (curIdx + 1) % SKILL_ISLANDS.length;
			lastUserScrolledId = null;
			atlas.activeIslandId = SKILL_ISLANDS[nextIdx].id;
		}, 3200);
	}

	// Position slider on the middle copy once mounted, then keep it synced with external changes
	$effect(() => {
		const id = atlas.activeIslandId;
		if (!sliderEl) return;
		if (!hasInitializedLoop) {
			hasInitializedLoop = true;
			requestAnimationFrame(() => jumpSliderToMiddle(id));
			document.fonts?.ready.then(() => {
				if (!isProgrammaticScroll && lastUserScrolledId === null) {
					jumpSliderToMiddle(atlas.activeIslandId);
				}
			});
			return;
		}
		if (lastUserScrolledId === id) {
			lastUserScrolledId = null;
			return;
		}
		scrollSliderToIsland(id);
	});

	function handleIslandMove(e: MouseEvent) {
		if (!mapWrapEl) return;
		const rect = mapWrapEl.getBoundingClientRect();
		tooltipX = Math.min(e.clientX - rect.left + 14, rect.width - 170);
		tooltipY = Math.max(e.clientY - rect.top - 32, 6);
	}

	// Animate glowing route courier dots along active sea routes
	$effect(() => {
		const currentId = atlas.activeIslandId;
		if (packetRaf) cancelAnimationFrame(packetRaf);
		if (!packetLayerEl || !routesGroupEl) return;

		packetLayerEl.innerHTML = '';
		if (atlas.reducedMotion) return;

		const activePaths = Array.from(
			routesGroupEl.querySelectorAll<SVGPathElement>('path.arch-route-active')
		);
		if (!activePaths.length) return;

		const ns = 'http://www.w3.org/2000/svg';
		const packets = activePaths.map((pathEl, idx) => {
			let len = 0;
			try {
				len = pathEl.getTotalLength();
			} catch {
				len = 0;
			}
			const dot = document.createElementNS(ns, 'circle');
			dot.setAttribute('r', '3');
			dot.setAttribute('fill', 'var(--brass-bright)');
			dot.setAttribute('stroke', 'var(--accent)');
			dot.setAttribute('stroke-width', '0.9');
			packetLayerEl!.appendChild(dot);
			return {
				pathEl,
				len,
				dot,
				phase: idx * 0.37,
				reverse: pathEl.dataset.from !== currentId
			};
		});

		let startTs: number | null = null;
		const step = (ts: number) => {
			if (!startTs) startTs = ts;
			const elapsed = (ts - startTs) / 2800;
			for (const p of packets) {
				if (!p.len) continue;
				let t = (elapsed + p.phase) % 1;
				if (p.reverse) t = 1 - t;
				try {
					const pt = p.pathEl.getPointAtLength(t * p.len);
					p.dot.setAttribute('cx', pt.x.toFixed(1));
					p.dot.setAttribute('cy', pt.y.toFixed(1));
				} catch {
					// Ignore SVG measurement errors
				}
			}
			packetRaf = requestAnimationFrame(step);
		};
		packetRaf = requestAnimationFrame(step);

		return () => {
			if (packetRaf) cancelAnimationFrame(packetRaf);
		};
	});

	onDestroy(() => {
		stopAutoSail();
		if (packetRaf) cancelAnimationFrame(packetRaf);
		if (scrollRaf) cancelAnimationFrame(scrollRaf);
		if (programmaticTimer) clearTimeout(programmaticTimer);
	});
</script>

<section id="skills" class="border-ink border-b py-20 sm:py-24">
	<div class="mx-auto max-w-6xl px-5 sm:px-8 lg:px-10">
		<div class="reveal mb-10 flex flex-wrap items-end justify-between gap-4" {@attach reveal}>
			<div class="flex items-center gap-3">
				<h2 class="text-accent font-mono text-xs font-semibold tracking-[0.16em] uppercase sm:text-sm">
					// 02 // THE STACK ARCHIPELAGO
				</h2>
				<svg width="42" height="14" viewBox="0 0 42 14" class="text-brass hidden sm:block" aria-hidden="true">
					<use href="#leaf-sprig" />
				</svg>
			</div>
			<div class="flex items-center gap-3">
				<button
					type="button"
					class="border-strong text-muted hover:text-ink hover:bg-surface-2 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[10px] tracking-wider uppercase transition-colors"
					style="background-color: var(--glass-bg);"
					aria-pressed={autoSailing}
					onclick={toggleAutoSail}
				>
					<span
						class="h-1.5 w-1.5 rounded-full {autoSailing
							? 'animate-pulse bg-emerald-600'
							: 'bg-stone-400'}"
					></span>
					<span>{autoSailing ? 'Sailing…' : 'Auto-Sail'}</span>
				</button>
				<span class="text-muted hidden font-mono text-[11px] tracking-wider uppercase sm:inline">
					[ INTERACTIVE ARCHIPELAGO ]
				</span>
			</div>
		</div>

		<div class="reveal grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-6" {@attach reveal}>
			<!-- Left: Borderless Transparent Archipelago Map Floating Directly on Parchment -->
			<div class="relative flex flex-col lg:col-span-7">
				<div bind:this={mapWrapEl} class="relative w-full">
					{#if tooltipVisible}
						<div
							class="border-strong bg-surface text-ink pointer-events-none absolute z-20 rounded-sm border px-2.5 py-1 font-mono text-[10px] whitespace-nowrap shadow-md"
							style="left: {tooltipX}px; top: {tooltipY}px;"
						>
							{tooltipText}
						</div>
					{/if}

					<svg
						viewBox="0 0 700 450"
						class="block h-auto w-full overflow-visible select-none"
						role="img"
						aria-label="Interactive transparent cartographic archipelago map of technical skills"
					>
						<defs>
							<!-- Soft radial fade so radiating rhumb lines dissolve organically into parchment -->
							<radialGradient
								id="arch-rhumb-fade"
								cx={RHUMB_CX}
								cy={RHUMB_CY}
								r={RHUMB_R}
								gradientUnits="userSpaceOnUse"
							>
								<stop offset="0%" stop-color="white" stop-opacity="0.9" />
								<stop offset="68%" stop-color="white" stop-opacity="0.7" />
								<stop offset="100%" stop-color="white" stop-opacity="0" />
							</radialGradient>
							<mask id="arch-rhumb-mask">
								<rect x="0" y="0" width="700" height="450" fill="url(#arch-rhumb-fade)" />
							</mask>
						</defs>

						<!-- 16 Delicate Radiating Portolan Rhumb Lines (no box edges!) -->
						<g
							mask="url(#arch-rhumb-mask)"
							stroke="var(--map-contour)"
							stroke-opacity="0.52"
							stroke-width="0.85"
						>
							{#each RHUMB_ANGLES as angle (angle)}
								<line
									x1={RHUMB_CX}
									y1={RHUMB_CY}
									x2={(RHUMB_CX + Math.cos(angle) * RHUMB_R).toFixed(1)}
									y2={(RHUMB_CY + Math.sin(angle) * RHUMB_R).toFixed(1)}
								/>
							{/each}
							<circle cx={RHUMB_CX} cy={RHUMB_CY} r="4.5" fill="var(--map-contour)" fill-opacity="0.24" stroke="none" />
						</g>

						<!-- Subtle Depth Soundings -->
						<text
							x="306"
							y="56"
							text-anchor="middle"
							font-family="'Source Sans 3', system-ui, sans-serif"
							font-size="11.5"
							font-weight="500"
							fill="var(--muted)"
							opacity="0.8">-24m</text
						>

						<!-- Decorative Uncharted Islets, Sandbars & Dashed Underwater Shoals -->
						<g pointer-events="none">
							{#each DECORATIVE_FEATURES as feat (feat.id)}
								{#each feat.rings as ringD, rIdx (ringD)}
									<path
										d={ringD}
										fill="none"
										stroke="var(--map-contour)"
										stroke-opacity={rIdx === 0 ? 0.56 : 0.34}
										stroke-width={rIdx === 0 ? 0.85 : 0.68}
									/>
								{/each}
								<path
									d={feat.path}
									fill="none"
									stroke="var(--map-river-bank)"
									stroke-opacity={feat.dashed ? 0.62 : 0.72}
									stroke-width="1.05"
									stroke-dasharray={feat.dashed ? '4 3' : undefined}
								/>
								{#if feat.label && feat.labelX && feat.labelY}
									<text
										x={feat.labelX}
										y={feat.labelY}
										text-anchor="middle"
										font-family="'Source Sans 3', system-ui, sans-serif"
										font-size="11"
										font-weight="500"
										fill="var(--muted)"
										opacity="0.82">{feat.label}</text
									>
								{/if}
							{/each}
						</g>

						<!-- 5 Authentic Hand-Engraved Islands with Normal-Offset Bathymetry -->
						<g>
							{#each SKILL_ISLANDS as isl (isl.id)}
								{const isAct = $derived(isl.id === atlas.activeIslandId)}
								<g
									class={['island-group', { active: isAct }]}
									tabindex="0"
									role="button"
									aria-label={isl.title}
									onmouseenter={() => {
										tooltipText = `${isl.title} • ${isl.tools.length} tools`;
										tooltipVisible = true;
									}}
									onmousemove={handleIslandMove}
									onmouseleave={() => (tooltipVisible = false)}
									onclick={() => selectIsland(isl.id)}
									onkeydown={(e) => {
										if (e.key === 'Enter' || e.key === ' ') {
											e.preventDefault();
											selectIsland(isl.id);
										}
									}}
								>
									<!-- Outward normal-offset smoothed bathymetric contour rings (outermost -> innermost) -->
									{#each isl.contourPaths as cPath, rIdx (cPath)}
										<path
											d={cPath}
											class="island-contour-ring"
											style:stroke-opacity={isAct
												? [0.66, 0.48, 0.34, 0.22][rIdx]
												: [0.54, 0.38, 0.26, 0.16][rIdx]}
											style:stroke-width={[0.98, 0.84, 0.72, 0.62][rIdx]}
										/>
									{/each}

									<!-- Tiny satellite rocks & skerries off island capes -->
									{#each isl.skerries as sk (`${sk.cx}-${sk.cy}`)}
										<ellipse
											cx={sk.cx}
											cy={sk.cy}
											rx={sk.rx}
											ry={sk.ry}
											transform="rotate({sk.rot} {sk.cx} {sk.cy})"
											class="island-skerry"
										/>
									{/each}

									<!-- Gentle breathing sonar wave around the active island -->
									{#if isAct && !atlas.reducedMotion}
										<path d={isl.path} class="island-active-wave" />
									{/if}

									<!-- Main engraved rugged coastline -->
									<path d={isl.path} class="island-shape" />

									<!-- Delicate interior elevation ridge hint -->
									{#if isl.ridgePath}
										<path d={isl.ridgePath} class="island-inner-ridge" />
									{/if}

									<!-- Island Title -->
									<text
										x={isl.lx}
										y={isAct ? isl.ly + 4 : isl.ly + 2}
										text-anchor="middle"
										class="island-label-clean"
									>
										{isl.name}
									</text>

									{#if isAct}
										<text
											x={isl.lx}
											y={isl.ly + 21}
											text-anchor="middle"
											class="island-active-sub"
										>
											[ACTIVE]
										</text>
									{/if}
								</g>
							{/each}
						</g>

						<!-- Dashed Sea Routes Layer (drawn ABOVE shorelines so port anchor dots sit cleanly inside!) -->
						<g bind:this={routesGroupEl} pointer-events="none">
							{#each SEA_ROUTES as r (`${r.from}-${r.to}`)}
								{const connected = $derived(
									r.from === atlas.activeIslandId || r.to === atlas.activeIslandId
								)}
								<path
									d={r.d}
									data-from={r.from}
									data-to={r.to}
									class={connected ? 'arch-route-active' : 'arch-route-idle'}
								/>
								<!-- Crisp circular port anchor dots -->
								<circle cx={r.x1} cy={r.y1} r="3.4" fill="var(--map-river-bank)" />
								<circle cx={r.x2} cy={r.y2} r="3.4" fill="var(--map-river-bank)" />

								{#if r.label && r.lx && r.ly}
									<text
										x={r.lx}
										y={r.ly}
										text-anchor="middle"
										font-family="'Source Sans 3', system-ui, sans-serif"
										font-size="11"
										font-weight="500"
										fill="var(--muted)"
										paint-order="stroke"
										stroke="var(--bg-base)"
										stroke-width="4"
										stroke-linejoin="round">{r.label}</text
									>
								{/if}
							{/each}
						</g>

						<!-- Glowing Traveling Route Courier Dots -->
						<g bind:this={packetLayerEl} pointer-events="none"></g>

						<!-- Active Island Brass CURRENT Pill & Pin (rendered ABOVE routes so dots never cross over text!) -->
						<g pointer-events="none" transform="translate({activeIsland.lx}, {activeIsland.ly - 12})">
							<g class="pin-bob">
								<path
									d="M 0 0 C -4.6 -5.2, -7.8 -9.6, -7.8 -13.6 A 7.8 7.8 0 1 1 7.8 -13.6 C 7.8 -9.6, 4.6 -5.2, 0 0 Z"
									fill="var(--brass-light)"
									fill-opacity="0.92"
									stroke="var(--map-ink)"
									stroke-width="1.2"
								/>
								<circle cx="0" cy="-13.6" r="2.5" fill="none" stroke="var(--map-ink)" stroke-width="1.15" />
								<rect x="-27" y="-41" width="54" height="16" rx="8" fill="var(--brass)" />
								<text
									x="0"
									y="-29.8"
									text-anchor="middle"
									font-family="'Source Sans 3', system-ui, sans-serif"
									font-size="7.8"
									font-weight="600"
									letter-spacing="0.8"
									fill="var(--surface)">CURRENT</text
								>
							</g>
						</g>

						<!-- Detailed Vintage Engraved 3-Masted Sailing Ship -->
						<g
							pointer-events="none"
							transform="translate({shipPos[0]}, {shipPos[1]})"
							style:transition={atlas.reducedMotion
								? 'none'
								: 'transform 1.2s cubic-bezier(0.22, 1, 0.36, 1)'}
						>
							<g class="ship-bob" stroke="var(--map-ink)" fill="var(--surface)" stroke-linecap="round" stroke-linejoin="round">
								<!-- Gentle wake ripples -->
								<path d="M -22 14 Q -14 16 -6 14 T 10 14 T 22 14" fill="none" stroke-opacity="0.45" stroke-width="0.7" />
								<path d="M -16 18 Q -8 19.5 0 18 T 16 18" fill="none" stroke-opacity="0.3" stroke-width="0.6" />
								<!-- Hull & Bowsprit -->
								<path d="M -17 4 L 16 4 L 12 11.5 L -13 11.5 Z" fill="var(--surface-2)" stroke-width="1" />
								<line x1="-15" y1="7.5" x2="14" y2="7.5" stroke-width="0.65" stroke-opacity="0.6" />
								<line x1="15" y1="4.5" x2="23" y2="0.5" stroke-width="0.9" />
								<line x1="-16" y1="4.5" x2="-19" y2="1.5" stroke-width="0.8" />
								<!-- Masts -->
								<line x1="-9" y1="4" x2="-9" y2="-13" stroke-width="0.9" />
								<line x1="0" y1="4" x2="0" y2="-20" stroke-width="1.05" />
								<line x1="9" y1="4" x2="9" y2="-15" stroke-width="0.9" />
								<!-- Pennant flag -->
								<path d="M 0 -20 L 6 -18.5 L 0 -17 Z" fill="var(--map-ink)" fill-opacity="0.55" stroke="none" />
								<!-- Jib sails -->
								<path d="M 9 -12 L 21 1 L 11 1.5 Z" fill-opacity="0.85" stroke-width="0.7" />
								<!-- Mizzen sail -->
								<path d="M -10 -11 C -15 -7, -15 -1, -12 3 L -8 3 C -10 -1, -10 -7, -8 -11 Z" stroke-width="0.75" />
								<!-- Main lower & upper square sails -->
								<path d="M -5 -7 C 0 -8.5, 5 -7, 6 -1 C 1 0.5, -3 0.5, -6 -1 Z" stroke-width="0.8" />
								<path d="M -4 -16 C 0 -17.2, 4 -16, 4.5 -10 C 1 -8.8, -2.5 -8.8, -4.5 -10 Z" stroke-width="0.75" />
								<!-- Fore sail -->
								<path d="M 5 -11 C 9 -12, 12.5 -11, 13.5 -3 C 10 -1.8, 6.5 -1.8, 4.5 -3 Z" stroke-width="0.75" />
								<!-- Fine rigging -->
								<line x1="-9" y1="-13" x2="0" y2="-18" stroke-width="0.45" stroke-opacity="0.55" />
								<line x1="0" y1="-18" x2="9" y2="-14" stroke-width="0.45" stroke-opacity="0.55" />
							</g>
						</g>
					</svg>
				</div>
			</div>

			<!-- Right: Torn & Singed Antique Map Fragment holding Scrollable Stack Ledger -->
			<div class="relative flex flex-col lg:col-span-5">
				<div class="torn-scrap-wrap relative px-6 py-8 sm:px-8 sm:py-9">
					<!-- Aged Masking Tape Strip pinning the top edge -->
					<span
						class="photo-tape top-0 left-1/2 z-20 -translate-x-1/2 -rotate-1"
						aria-hidden="true"
					></span>

					<!-- Organic Multi-Scale Fibrous Torn & Singed Parchment Scrap SVG Backing -->
					<svg
						viewBox="0 0 520 600"
						preserveAspectRatio="none"
						class="pointer-events-none absolute inset-0 h-full w-full"
						aria-hidden="true"
					>
						<defs>
							<!-- Multi-octave organic torn paper fiber displacement (NO scissor zigzags!) -->
							<filter id="scrap-torn-edge" x="-6%" y="-6%" width="112%" height="112%">
								<feTurbulence
									type="fractalNoise"
									baseFrequency="0.024 0.03"
									numOctaves="5"
									seed="29"
									result="tornNoise"
								/>
								<feDisplacementMap
									in="SourceGraphic"
									in2="tornNoise"
									scale="19"
									xChannelSelector="R"
									yChannelSelector="G"
								/>
							</filter>

							<!-- Slightly wider fuzzy raw-fiber edge peeking behind top sheet -->
							<filter id="scrap-fiber-under" x="-6%" y="-6%" width="112%" height="112%">
								<feTurbulence
									type="fractalNoise"
									baseFrequency="0.055 0.065"
									numOctaves="4"
									seed="43"
									result="fiberNoise"
								/>
								<feDisplacementMap
									in="SourceGraphic"
									in2="fiberNoise"
									scale="23"
									xChannelSelector="R"
									yChannelSelector="G"
								/>
							</filter>

							<!-- Subtle tactile paper grain overlay -->
							<filter id="scrap-paper-grain" x="0%" y="0%" width="100%" height="100%">
								<feTurbulence
									type="fractalNoise"
									baseFrequency="0.72"
									numOctaves="3"
									seed="11"
									result="grain"
								/>
								<feColorMatrix type="saturate" values="0" />
							</filter>

							<filter id="scrap-burn-blur" x="-12%" y="-12%" width="124%" height="124%">
								<feGaussianBlur stdDeviation="11" />
							</filter>

							<radialGradient id="scrap-paper-grad" cx="46%" cy="38%" r="72%">
								<stop offset="0%" class="torn-scrap-base-a" />
								<stop offset="68%" class="torn-scrap-base-b" />
								<stop offset="100%" class="torn-scrap-base-c" />
							</radialGradient>
							<radialGradient id="scrap-foxing-1" cx="14%" cy="14%" r="30%">
								<stop offset="0%" stop-color="#8A5A2B" stop-opacity="0.28" />
								<stop offset="100%" stop-color="#8A5A2B" stop-opacity="0" />
							</radialGradient>
							<radialGradient id="scrap-foxing-2" cx="86%" cy="84%" r="34%">
								<stop offset="0%" stop-color="#603614" stop-opacity="0.34" />
								<stop offset="100%" stop-color="#603614" stop-opacity="0" />
							</radialGradient>
							<radialGradient id="scrap-foxing-3" cx="82%" cy="18%" r="22%">
								<stop offset="0%" stop-color="#9B6E3A" stop-opacity="0.2" />
								<stop offset="100%" stop-color="#9B6E3A" stop-opacity="0" />
							</radialGradient>
							<clipPath id="torn-scrap-clip">
								<path d={TORN_BASE_D} />
							</clipPath>
						</defs>

						<!-- Exposed torn raw paper pulp layer peeking slightly beneath -->
						<g filter="url(#scrap-fiber-under)" opacity="0.55">
							<path d={TORN_BASE_D} class="torn-scrap-pulp" />
						</g>

						<!-- Main displaced torn parchment sheet with organic burnt edges & foxing -->
						<g filter="url(#scrap-torn-edge)">
							<path d={TORN_BASE_D} fill="url(#scrap-paper-grad)" />

							<g clip-path="url(#torn-scrap-clip)">
								<rect x="0" y="0" width="520" height="600" fill="url(#scrap-foxing-1)" />
								<rect x="0" y="0" width="520" height="600" fill="url(#scrap-foxing-2)" />
								<rect x="0" y="0" width="520" height="600" fill="url(#scrap-foxing-3)" />

								<!-- Multi-stage toasted & dark soot burn hugging the ragged perimeter -->
								<path
									d={TORN_BASE_D}
									fill="none"
									class="torn-scrap-burn"
									stroke-width="36"
									stroke-opacity="0.32"
									filter="url(#scrap-burn-blur)"
								/>
								<path
									d={TORN_BASE_D}
									fill="none"
									class="torn-scrap-soot"
									stroke-width="11"
									stroke-opacity="0.48"
									filter="url(#scrap-burn-blur)"
								/>

								<!-- Subtle tactile fiber grain -->
								<rect
									x="0"
									y="0"
									width="520"
									height="600"
									filter="url(#scrap-paper-grain)"
									opacity="0.065"
								/>

								<!-- Subtle folded old-map crease lines -->
								<line x1="0" y1="298" x2="520" y2="302" class="torn-scrap-crease" stroke-width="1.4" />
								<line x1="0" y1="300" x2="520" y2="304" stroke="#ffffff" stroke-opacity="0.16" stroke-width="0.8" />
								<line x1="262" y1="0" x2="258" y2="600" class="torn-scrap-crease" stroke-width="1" stroke-dasharray="6 4" />

								<!-- Ultra-faint engraved map fragment latitude lines & corner compass mark -->
								<g class="torn-scrap-crease" stroke-width="0.7" opacity="0.55">
									<line x1="18" y1="110" x2="502" y2="110" />
									<line x1="18" y1="490" x2="502" y2="490" />
									<circle cx="468" cy="534" r="24" fill="none" stroke-dasharray="2 3" />
									<line x1="468" y1="502" x2="468" y2="566" />
									<line x1="436" y1="534" x2="500" y2="534" />
								</g>
							</g>

							<!-- Thin organic charred outer fiber hairline -->
							<path
								d={TORN_BASE_D}
								fill="none"
								class="torn-scrap-rim"
								stroke-width="1.15"
								stroke-opacity="0.52"
							/>
						</g>
					</svg>

					<!-- Content floating cleanly on top of the torn map fragment -->
					<div class="relative z-10">
						<div class="flex items-stretch gap-3 sm:gap-3.5">
							<!-- Minimal Vertical Waypoint Dot Rail -->
							<div
								class="relative flex shrink-0 flex-col items-center justify-center py-6"
								aria-hidden="true"
							>
								<span class="border-strong absolute inset-y-10 w-px border-l border-dashed opacity-60"></span>
								<div class="relative z-10 flex flex-col gap-5">
									{#each SKILL_ISLANDS as isl, idx (isl.id)}
										{const isDotAct = $derived(idx === activeIslandIdx)}
										<button
											type="button"
											tabindex="-1"
											title={isl.title}
											class={[
												'h-2.5 w-2.5 rounded-full border transition-all duration-300',
												isDotAct
													? 'scale-125 border-[var(--brass-bright)] bg-[var(--accent)] shadow-[0_0_0_4px_var(--brass-tint)]'
													: 'border-[var(--border-strong)] bg-transparent hover:border-[var(--accent)]'
											]}
											onclick={() => selectIsland(isl.id)}
										></button>
									{/each}
								</div>
							</div>

							<!-- Infinite-Loop Scrollable Ledger Deck (3 copies seamlessly wrapped) -->
							<div
								bind:this={sliderEl}
								onscroll={handleSliderScroll}
								aria-label="Infinite scrollable tech stack islands"
								class="atlas-scroll-rail arch-slider-mask relative h-[440px] flex-1 space-y-9 overflow-y-auto py-3 pr-1 sm:h-[476px]"
							>
								{#each COPIES as copyIdx (copyIdx)}
									{#each SKILL_ISLANDS as isl, sIdx (`${copyIdx}-${isl.id}`)}
										{const isAct = $derived(isl.id === atlas.activeIslandId)}
										<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
										<article
											bind:this={slideEls[`${copyIdx}-${isl.id}`]}
											aria-hidden={copyIdx !== 1 ? true : undefined}
											class={[
												'rounded-sm py-1.5 transition-opacity duration-300',
												isAct ? 'opacity-100' : 'cursor-pointer opacity-35 hover:opacity-75'
											]}
											onclick={() => {
												if (!isAct) selectIsland(isl.id);
											}}
											onkeydown={(e) => {
												if (!isAct && (e.key === 'Enter' || e.key === ' ')) {
													e.preventDefault();
													selectIsland(isl.id);
												}
											}}
										>
											<!-- Island Section Header -->
											<div class="border-strong/35 flex items-start justify-between gap-3 border-b pb-3">
												<div>
													<span class="text-brass block font-mono text-[10px] tracking-[0.14em] uppercase">
														{String(sIdx + 1).padStart(2, '0')} / {String(SKILL_ISLANDS.length).padStart(2, '0')} // STACK LEDGER
													</span>
													<h3 class="text-ink mt-0.5 font-serif text-2xl font-semibold sm:text-[1.7rem]">
														{isl.title}
													</h3>
													<p class="text-muted font-serif text-xs italic">{isl.sub}</p>
												</div>
												{#if isAct}
													<span
														class="stamp-badge text-accent mt-1 shrink-0 px-2 py-0.5 font-mono text-[8.5px]"
													>
														ACTIVE
													</span>
												{/if}
											</div>

											<!-- Clean Hand-Ruled Skill List -->
											<div
												class="mt-3 grid gap-x-4 gap-y-2.5 {isl.tools.length > 5
													? 'grid-cols-1 sm:grid-cols-2'
													: 'grid-cols-1'}"
											>
												{#each isl.tools as tool (tool.name)}
													<div class="border-strong/20 flex items-start gap-2.5 border-b pb-2.5">
														<span
															class="border-strong/55 text-accent mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-sm border bg-transparent"
														>
															<svg
																width="14"
																height="14"
																viewBox="0 0 24 24"
																fill="none"
																stroke="currentColor"
																stroke-width="1.7"
																stroke-linecap="round"
																stroke-linejoin="round"
																aria-hidden="true"
															>
																{@html TOOL_ICONS[tool.icon] ?? TOOL_ICONS.layers}
															</svg>
														</span>
														<div class="min-w-0">
															<p class="text-ink text-[13.5px] leading-tight font-semibold">
																{tool.name}
															</p>
															<p class="text-muted mt-0.5 text-[11.5px] leading-snug">{tool.desc}</p>
														</div>
													</div>
												{/each}
											</div>
										</article>
									{/each}
								{/each}
							</div>
						</div>

						<!-- Footer Controls inside bottom edge of the torn map fragment -->
						<div
							class="border-strong/30 mt-3 flex flex-wrap items-center justify-between gap-2 border-t pt-3 pl-5 sm:pl-6"
						>
							<div class="flex flex-wrap gap-1.5">
								{#each SKILL_ISLANDS as isl (isl.id)}
									{const isAct = $derived(isl.id === atlas.activeIslandId)}
									<button
										type="button"
										class="rounded-sm border px-2 py-1 font-mono text-[9.5px] tracking-wider uppercase transition-colors {isAct
											? 'btn-primary border-transparent'
											: 'border-strong/60 text-muted hover:text-ink bg-transparent'}"
										onclick={() => selectIsland(isl.id)}
									>
										{isl.title.split(' ')[0]}
									</button>
								{/each}
							</div>
							<span class="text-muted-soft font-mono text-[9.5px] tracking-wider uppercase">
								Loop ↻ Scroll ↑↓
							</span>
						</div>
					</div>
				</div>
			</div>
		</div>
	</div>
</section>
