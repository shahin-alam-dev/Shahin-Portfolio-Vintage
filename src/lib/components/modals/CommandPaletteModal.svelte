<script lang="ts">
	import { NAV_STOPS } from '#lib/data/navigation.js';
	import { PROJECTS } from '#lib/data/projects.js';
	import { SKILL_ISLANDS } from '#lib/data/skills.js';
	import { atlas } from '#lib/state/atlas.svelte.js';
	import type { CommandItem } from '#lib/types.js';

	let query = $state('');
	let selectedIdx = $state(0);
	let inputEl: HTMLInputElement | undefined = $state();

	const commands: CommandItem[] = [
		...NAV_STOPS.map((s) => ({
			label: `Jump to ${s.label}`,
			group: 'NAV',
			action: () => atlas.scrollToSection(s.id)
		})),
		...SKILL_ISLANDS.map((i) => ({
			label: `Inspect Island: ${i.title}`,
			group: 'MAP',
			action: () => {
				atlas.activeIslandId = i.id;
				atlas.scrollToSection('skills');
			}
		})),
		...PROJECTS.map((p, idx) => ({
			label: `Open Project: ${p.title}`,
			group: 'WORK',
			action: () => atlas.jumpToProject(idx)
		})),
		...PROJECTS.map((p, idx) => ({
			label: `Architecture Blueprint: ${p.title}`,
			group: 'ARCH',
			action: () => atlas.openArchModal(idx)
		})),
		{
			label: 'Inspect Endorsements Dispatch Logbook',
			group: 'LOG',
			action: () => (atlas.dispatchModalOpen = true)
		},
		{
			label: 'Toggle Day / Night Mode',
			group: 'THEME',
			action: () => atlas.toggleTheme(true)
		},
		{
			label: 'Copy Email Address',
			group: 'COPY',
			action: () => atlas.copyEmail()
		},
		{
			label: 'Open Printable Vintage Resume',
			group: 'RESUME',
			action: () => (atlas.resumeModalOpen = true)
		}
	];

	const filtered = $derived.by(() => {
		const q = query.trim().toLowerCase();
		if (!q) return commands;
		return commands.filter(
			(c) => c.label.toLowerCase().includes(q) || c.group.toLowerCase().includes(q)
		);
	});

	$effect(() => {
		if (atlas.cmdkOpen) {
			query = '';
			selectedIdx = 0;
			setTimeout(() => inputEl?.focus(), 40);
		}
	});

	$effect(() => {
		void query;
		selectedIdx = 0;
	});

	function runCommand(cmd: CommandItem) {
		atlas.cmdkOpen = false;
		cmd.action();
	}

	function handleInputKey(e: KeyboardEvent) {
		if (!filtered.length) return;
		if (e.key === 'ArrowDown') {
			e.preventDefault();
			selectedIdx = (selectedIdx + 1) % filtered.length;
		} else if (e.key === 'ArrowUp') {
			e.preventDefault();
			selectedIdx = (selectedIdx - 1 + filtered.length) % filtered.length;
		} else if (e.key === 'Enter') {
			e.preventDefault();
			runCommand(filtered[selectedIdx]);
		}
	}
</script>

{#if atlas.cmdkOpen}
	<!-- svelte-ignore a11y_click_events_have_key_events -->
	<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
	<div
		class="fixed inset-0 z-50 flex items-start justify-center bg-black/50 px-4 pt-[12vh] backdrop-blur-sm"
		role="dialog"
		tabindex="-1"
		aria-modal="true"
		aria-label="Cartographer's Index Command Palette"
		onclick={(e) => {
			if (e.target === e.currentTarget) atlas.cmdkOpen = false;
		}}
	>
		<div
			class="antique-card w-full max-w-lg overflow-hidden rounded-sm"
			style="box-shadow: var(--shadow-float);"
		>
			<div class="border-soft flex items-center gap-3 border-b px-4 py-3">
				<svg
					width="16"
					height="16"
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					stroke-width="2"
					class="text-muted shrink-0"><circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" /></svg
				>
				<input
					bind:this={inputEl}
					type="text"
					bind:value={query}
					placeholder="Search sections, islands, projects, dispatches, actions..."
					class="text-ink placeholder:text-muted-soft w-full bg-transparent text-sm focus:outline-none"
					onkeydown={handleInputKey}
				/>
				<button
					type="button"
					class="border-ink text-muted rounded border px-1.5 py-0.5 font-mono text-[10px]"
					onclick={() => (atlas.cmdkOpen = false)}>ESC</button
				>
			</div>

			<div class="max-h-72 space-y-0.5 overflow-y-auto p-2">
				{#if filtered.length}
					{#each filtered as cmd, idx (cmd.label)}
						<button
							type="button"
							class={[
								'text-ink hover:bg-surface-2 flex w-full items-center justify-between rounded-sm px-3 py-2 text-left text-sm transition-colors',
								{ 'bg-surface-2': idx === selectedIdx }
							]}
							onclick={() => runCommand(cmd)}
							onmouseenter={() => (selectedIdx = idx)}
						>
							<span>{cmd.label}</span>
							<span class="text-brass font-mono text-[9.5px] tracking-wider uppercase">
								{cmd.group}
							</span>
						</button>
					{/each}
				{:else}
					<p class="text-muted px-3 py-6 text-center font-mono text-xs">No matching entries.</p>
				{/if}
			</div>
		</div>
	</div>
{/if}
