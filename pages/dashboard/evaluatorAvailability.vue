<template>
	<div class="mx-auto max-w-4xl p-6">
		<h1 class="mb-4 text-2xl font-semibold">My Availability</h1>
		<p class="mb-6 text-sm text-gray-600">Set weekly recurring time blocks when you're available to take interviews.</p>
		<div class="space-y-4">
			<div v-for="day in DAYS" :key="day" class="rounded border border-gray-200 p-4">
				<div class="mb-2 flex items-center justify-between">
					<span class="font-semibold">{{ dayLabel(day) }}</span>
					<button type="button" class="rounded bg-blue-50 px-3 py-1 text-sm text-blue-700 hover:bg-blue-100" @click="addBlock(day)">+ Add block</button>
				</div>
				<div v-if="!groupedBlocks[day].length" class="text-sm text-gray-400">No blocks set.</div>
				<div v-for="(block, i) in groupedBlocks[day]" :key="i" class="mt-2 flex items-center gap-3">
					<input v-model="block.startStr" type="time" class="rounded border px-2 py-1" />
					<span>to</span>
					<input v-model="block.endStr" type="time" class="rounded border px-2 py-1" />
					<button type="button" class="text-red-600 hover:underline" @click="removeBlock(day, i)">Remove</button>
				</div>
			</div>
		</div>
		<div class="mt-6 flex justify-end">
			<button
				type="button"
				class="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:bg-blue-300"
				:disabled="isSaving"
				@click="save"
			>
				{{ isSaving ? "Saving..." : "Save" }}
			</button>
		</div>
		<div v-if="message" class="mt-3 text-sm text-gray-700">{{ message }}</div>
	</div>
</template>

<script setup lang="ts">
import { useDashboardGuard } from '#imports';
import { ref } from '#imports';
useDashboardGuard("EVALUATOR");

type DayOfWeek = "MON" | "TUE" | "WED" | "THU" | "FRI";
type ServerBlock = { id: string; dayOfWeek: DayOfWeek; startMin: number; endMin: number };
type EditBlock = { startStr: string; endStr: string };

const DAYS: DayOfWeek[] = ["MON", "TUE", "WED", "THU", "FRI"];
const groupedBlocks = ref<Record<DayOfWeek, EditBlock[]>>({ MON: [], TUE: [], WED: [], THU: [], FRI: [] });
const isSaving = ref(false);
const message = ref("");

function dayLabel(d: DayOfWeek): string {
	return { MON: "Monday", TUE: "Tuesday", WED: "Wednesday", THU: "Thursday", FRI: "Friday" }[d];
}

function minToStr(m: number): string {
	const h = Math.floor(m / 60).toString().padStart(2, "0");
	const mm = (m % 60).toString().padStart(2, "0");
	return `${h}:${mm}`;
}

function strToMin(s: string): number {
	const [h, m] = s.split(":").map(Number);
	if (h === undefined || m  === undefined) {
		return 0;
	}
	return h * 60 + m;
}

function addBlock(day: DayOfWeek) {
	groupedBlocks.value[day].push({ startStr: "09:00", endStr: "10:00" });
}

function removeBlock(day: DayOfWeek, i: number) {
	groupedBlocks.value[day].splice(i, 1);
}

const { data: existing } = await useFetch<ServerBlock[]>("/api/evaluator/availability");
for (const b of existing.value ?? []) {
	groupedBlocks.value[b.dayOfWeek].push({ startStr: minToStr(b.startMin), endStr: minToStr(b.endMin) });
}

async function save() {
	isSaving.value = true;
	message.value = "";
	try {
		const blocks: { dayOfWeek: DayOfWeek; startMin: number; endMin: number }[] = [];
		for (const day of DAYS) {
			for (const b of groupedBlocks.value[day]) {
				const startMin = strToMin(b.startStr);
				const endMin = strToMin(b.endStr);
				if (endMin <= startMin) continue;
				blocks.push({ dayOfWeek: day, startMin, endMin });
			}
		}
		await $fetch("/api/evaluator/availability", { method: "PUT", body: { blocks } });
		message.value = "Saved.";
	} catch (e) {
		message.value = (e instanceof Error && e.message) || "Failed to save.";
	} finally {
		isSaving.value = false;
	}
}
</script>
