<template>
	<div class="mx-auto max-w-4xl p-6">
		<button type="button" class="mb-4 inline-flex items-center text-sm text-gray-600 hover:text-gray-900" @click="$router.back()">← Back</button>

		<h1 class="mb-4 text-2xl font-semibold">My Availability</h1>

		<div class="space-y-8">
			<section>
				<h2 class="mb-2 text-lg font-semibold">Default Weekly Availability</h2>
				<p class="mb-6 text-sm text-gray-600">These are your default hours applied to every week.</p>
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
						:disabled="isSavingBlocks"
						@click="saveBlocks"
					>
						{{ isSavingBlocks ? "Saving..." : "Save" }}
					</button>
				</div>
				<div v-if="messageBlocks" class="mt-3 text-sm text-gray-700">{{ messageBlocks }}</div>
			</section>

			<section>
				<h2 class="mb-2 text-lg font-semibold">Unavailability / Time Off</h2>
				<p class="mb-6 text-sm text-gray-600">Mark specific dates or time ranges when you're unavailable.</p>
				<div class="space-y-4">
					<div v-if="!unavailabilityEntries.length" class="text-sm text-gray-400">No unavailability entries.</div>
					<div v-for="(entry, i) in unavailabilityEntries" :key="i" class="rounded border border-gray-200 p-4">
						<div class="flex flex-col gap-4">
							<div class="flex items-center gap-3">
								<label class="text-sm font-medium">Date:</label>
								<input v-model="entry.dateStr" type="date" class="rounded border px-2 py-1" />
							</div>
							<div class="flex items-center gap-3">
								<label class="flex items-center gap-2">
									<input v-model="entry.allDay" type="checkbox" class="rounded" />
									<span class="text-sm font-medium">All day</span>
								</label>
							</div>
							<div v-if="!entry.allDay" class="flex items-center gap-3">
								<label class="text-sm font-medium">From:</label>
								<input v-model="entry.startStr" type="time" class="rounded border px-2 py-1" />
								<label class="text-sm font-medium">To:</label>
								<input v-model="entry.endStr" type="time" class="rounded border px-2 py-1" />
							</div>
							<div class="flex justify-end">
								<button type="button" class="text-red-600 hover:underline" @click="removeUnavailability(i)">Remove</button>
							</div>
						</div>
					</div>
				</div>
				<div class="mt-4">
					<button type="button" class="rounded bg-blue-50 px-3 py-1 text-sm text-blue-700 hover:bg-blue-100" @click="addUnavailability">+ Add unavailability</button>
				</div>
				<div class="mt-6 flex justify-end">
					<button
						type="button"
						class="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:bg-blue-300"
						:disabled="isSavingUnavailability"
						@click="saveUnavailability"
					>
						{{ isSavingUnavailability ? "Saving..." : "Save" }}
					</button>
				</div>
				<div v-if="messageUnavailability" class="mt-3 text-sm text-gray-700">{{ messageUnavailability }}</div>
			</section>
		</div>
	</div>
</template>

<script setup lang="ts">
import { useDashboardGuard } from '#imports';
import { ref, useFetch } from '#imports';
useDashboardGuard("THERAPIST");

type DayOfWeek = "MON" | "TUE" | "WED" | "THU" | "FRI";
type ServerBlock = { id: string; dayOfWeek: DayOfWeek; startMin: number; endMin: number };
type EditBlock = { startStr: string; endStr: string };
type ServerUnavailability = { id: string; date: string; startMin: number | null; endMin: number | null };
type EditUnavailability = { dateStr: string; allDay: boolean; startStr: string; endStr: string };

const DAYS: DayOfWeek[] = ["MON", "TUE", "WED", "THU", "FRI"];
const groupedBlocks = ref<Record<DayOfWeek, EditBlock[]>>({ MON: [], TUE: [], WED: [], THU: [], FRI: [] });
const unavailabilityEntries = ref<EditUnavailability[]>([]);
const isSavingBlocks = ref(false);
const isSavingUnavailability = ref(false);
const messageBlocks = ref("");
const messageUnavailability = ref("");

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
	if (h === undefined || m === undefined) {
		return 0;
	}
	return h * 60 + m;
}

function dateToStr(d: string | Date): string {
	const date = typeof d === "string" ? new Date(d) : d;
	const year = date.getFullYear();
	const month = String(date.getMonth() + 1).padStart(2, "0");
	const day = String(date.getDate()).padStart(2, "0");
	return `${year}-${month}-${day}`;
}

function addBlock(day: DayOfWeek) {
	groupedBlocks.value[day].push({ startStr: "09:00", endStr: "10:00" });
}

function removeBlock(day: DayOfWeek, i: number) {
	groupedBlocks.value[day].splice(i, 1);
}

function addUnavailability() {
	const today = new Date();
	unavailabilityEntries.value.push({
		dateStr: dateToStr(today),
		allDay: true,
		startStr: "09:00",
		endStr: "10:00",
	});
}

function removeUnavailability(i: number) {
	unavailabilityEntries.value.splice(i, 1);
}

const { data: existingBlocks } = await useFetch<ServerBlock[]>("/api/therapist/availability");
for (const b of existingBlocks.value ?? []) {
	groupedBlocks.value[b.dayOfWeek].push({ startStr: minToStr(b.startMin), endStr: minToStr(b.endMin) });
}

const { data: existingUnavailability } = await useFetch<ServerUnavailability[]>("/api/therapist/unavailability");
for (const u of existingUnavailability.value ?? []) {
	unavailabilityEntries.value.push({
		dateStr: dateToStr(u.date),
		allDay: u.startMin === null && u.endMin === null,
		startStr: u.startMin !== null ? minToStr(u.startMin) : "09:00",
		endStr: u.endMin !== null ? minToStr(u.endMin) : "10:00",
	});
}

async function saveBlocks() {
	isSavingBlocks.value = true;
	messageBlocks.value = "";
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
		await $fetch("/api/therapist/availability", { method: "PUT", body: { blocks } });
		messageBlocks.value = "Saved.";
	} catch (e) {
		messageBlocks.value = (e instanceof Error && e.message) || "Failed to save.";
	} finally {
		isSavingBlocks.value = false;
	}
}

async function saveUnavailability() {
	isSavingUnavailability.value = true;
	messageUnavailability.value = "";
	try {
		const entries: { date: string; startMin: number | null; endMin: number | null }[] = [];
		for (const e of unavailabilityEntries.value) {
			const date = new Date(e.dateStr);
			date.setUTCHours(0, 0, 0, 0);
			if (e.allDay) {
				entries.push({ date: date.toISOString(), startMin: null, endMin: null });
			} else {
				const startMin = strToMin(e.startStr);
				const endMin = strToMin(e.endStr);
				if (endMin <= startMin) continue;
				entries.push({ date: date.toISOString(), startMin, endMin });
			}
		}
		await $fetch("/api/therapist/unavailability", { method: "PUT", body: { entries } });
		messageUnavailability.value = "Saved.";
	} catch (e) {
		messageUnavailability.value = (e instanceof Error && e.message) || "Failed to save.";
	} finally {
		isSavingUnavailability.value = false;
	}
}
</script>
