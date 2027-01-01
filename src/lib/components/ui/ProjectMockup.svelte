<script lang="ts">
	interface Props {
		projectId: string;
	}

	let { projectId }: Props = $props();
</script>

{#if projectId === 'medishine'}
	<div class="flex h-full w-full flex-col gap-2 bg-slate-50 p-3 text-left font-sans">
		<div class="flex items-center justify-between border-b border-slate-200 pb-1.5">
			<div class="flex items-center gap-1.5">
				<span class="inline-block h-2.5 w-2.5 rounded bg-emerald-700"></span>
				<span class="text-[10.5px] font-bold text-slate-800">MediShine</span>
			</div>
			<div class="flex gap-1">
				<span class="rounded bg-emerald-50 px-1.5 py-0.5 text-[7.5px] text-emerald-800">
					Pharmacy
				</span>
				<span class="rounded bg-slate-200 px-1.5 py-0.5 text-[7.5px] text-slate-600">Vendors</span>
			</div>
		</div>
		<div class="flex items-center justify-between rounded bg-emerald-800 p-2 text-white">
			<div>
				<div class="text-[9.5px] font-bold">Multi-Vendor Healthcare</div>
				<div class="mt-0.5 text-[7.5px] text-emerald-100">Verified suppliers &amp; fast dispatch</div>
			</div>
			<span class="rounded bg-white px-2 py-0.5 text-[7px] font-semibold text-emerald-900">
				Shop
			</span>
		</div>
		<div class="grid flex-1 grid-cols-3 gap-1.5">
			<div class="rounded border border-slate-200 bg-white p-1.5">
				<div class="mb-1 h-7 rounded bg-emerald-50"></div>
				<div class="h-1.5 w-3/4 rounded bg-slate-300"></div>
			</div>
			<div class="rounded border border-slate-200 bg-white p-1.5">
				<div class="mb-1 h-7 rounded bg-teal-50"></div>
				<div class="h-1.5 w-2/3 rounded bg-slate-300"></div>
			</div>
			<div class="rounded border border-slate-200 bg-white p-1.5">
				<div class="mb-1 h-7 rounded bg-amber-50"></div>
				<div class="h-1.5 w-4/5 rounded bg-slate-300"></div>
			</div>
		</div>
	</div>
{:else if projectId === 'shinerlux'}
	<div class="flex h-full w-full flex-col gap-2 bg-stone-50 p-3 text-left font-sans">
		<div class="flex items-center justify-between border-b border-stone-200 pb-1.5">
			<span class="text-[10.5px] font-bold tracking-wide text-stone-800">SHINERLUX</span>
			<div class="flex gap-2 text-[7.5px] text-stone-500">
				<span>Buy</span>
				<span>Rent</span>
				<span>CRM</span>
			</div>
		</div>
		<div class="flex items-center justify-between rounded bg-stone-800 p-2 text-white">
			<div>
				<div class="text-[9.5px] font-semibold">Curated Modern Homes</div>
				<div class="mt-0.5 text-[7.5px] text-stone-300">Filter by city, budget &amp; style</div>
			</div>
			<span class="rounded bg-amber-500 px-2 py-0.5 text-[7px] font-bold text-stone-900">
				Browse
			</span>
		</div>
		<div class="grid flex-1 grid-cols-2 gap-2">
			<div class="flex flex-col gap-1 rounded border border-stone-200 bg-white p-1.5">
				<div class="h-9 rounded bg-stone-200"></div>
				<div class="h-1.5 w-3/4 rounded bg-stone-600"></div>
			</div>
			<div class="flex flex-col gap-1 rounded border border-stone-200 bg-white p-1.5">
				<div class="h-9 rounded bg-stone-300"></div>
				<div class="h-1.5 w-2/3 rounded bg-stone-600"></div>
			</div>
		</div>
	</div>
{:else}
	<div class="flex h-full w-full flex-col gap-2 bg-slate-50 p-3 text-left font-sans">
		<div class="flex items-center justify-between border-b border-slate-200 pb-1.5">
			<span class="text-[10.5px] font-bold text-sky-900">Shinefix</span>
			<span class="rounded bg-sky-700 px-2 py-0.5 text-[7.5px] text-white">Book</span>
		</div>
		<div class="grid grid-cols-3 gap-1.5">
			<div class="rounded border border-slate-200 bg-white p-1.5 text-center">
				<div class="mx-auto mb-1 h-4 w-4 rounded-full bg-sky-100"></div>
				<div class="text-[7px] font-semibold text-slate-700">Electrical</div>
			</div>
			<div class="rounded border border-slate-200 bg-white p-1.5 text-center">
				<div class="mx-auto mb-1 h-4 w-4 rounded-full bg-amber-100"></div>
				<div class="text-[7px] font-semibold text-slate-700">Plumbing</div>
			</div>
			<div class="rounded border border-slate-200 bg-white p-1.5 text-center">
				<div class="mx-auto mb-1 h-4 w-4 rounded-full bg-emerald-100"></div>
				<div class="text-[7px] font-semibold text-slate-700">Cleaning</div>
			</div>
		</div>
		<div class="flex flex-1 flex-col justify-center gap-1 rounded border border-slate-200 bg-white p-2">
			<div class="flex justify-between text-[7.5px]">
				<span class="font-semibold text-slate-600">Booking #1042</span>
				<span class="font-semibold text-emerald-700">Confirmed</span>
			</div>
			<div class="h-1.5 overflow-hidden rounded bg-slate-100">
				<div class="h-full w-3/4 bg-sky-700"></div>
			</div>
		</div>
	</div>
{/if}
