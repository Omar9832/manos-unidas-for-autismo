<template>
	<div
		v-if="modelValue"
		class="fixed inset-0 z-50 flex items-center justify-center p-4"
	>
		<div
			class="absolute inset-0 bg-black/50"
			@click.self="closeModal"
		></div>
		<div
			class="relative z-10 max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded bg-white shadow-xl"
		>
			<div class="border-b px-6 py-4">
				<h2 class="text-xl font-semibold">
					Assign
					{{ mode === "appointment" ? "Evaluator" : "Therapist" }}
				</h2>
				<p class="mt-1 text-sm text-gray-600">
					Review this request and assign the right professional, or
					decline the time.
				</p>
			</div>
			<div class="space-y-4 px-6 py-5">
				<div class="rounded border border-gray-200 bg-gray-50 p-4">
					<div class="text-sm font-semibold text-gray-700">
						Request Details
					</div>
					<div
						class="mt-3 grid gap-3 text-sm text-gray-700 sm:grid-cols-2"
					>
						<div>
							<div class="font-medium">Request ID</div>
							<div>{{ item?.id ?? "—" }}</div>
						</div>
						<div>
							<div class="font-medium">Type</div>
							<div>
								{{
									mode === "appointment"
										? "Appointment"
										: "Referral"
								}}
							</div>
						</div>
						<div v-if="mode === 'appointment'">
							<div class="font-medium">Patient</div>
							<div>
								{{ item?.firstName ?? "" }}
								{{ item?.lastName ?? "" }}
							</div>
						</div>
						<div v-if="mode === 'appointment'">
							<div class="font-medium">Service Type</div>
							<div>{{ item?.serviceType ?? "—" }}</div>
						</div>
						<div v-if="mode === 'referral'">
							<div class="font-medium">Patient ID</div>
							<div>{{ item?.patientId ?? "—" }}</div>
						</div>
						<div v-if="mode === 'referral'">
							<div class="font-medium">Therapist Type</div>
							<div>{{ item?.therapistType ?? "—" }}</div>
						</div>
						<div v-if="mode === 'referral'">
							<div class="font-medium">Recommendation</div>
							<div>{{ item?.therapyRecommendation ?? "—" }}</div>
						</div>
						<div class="sm:col-span-2">
							<div class="font-medium">Submitted At</div>
							<div>{{ formatDate(item?.submittedAt) }}</div>
						</div>
					</div>
				</div>

				<div>
					<label class="block text-sm font-medium text-gray-700">
						Assign
						{{
							mode === "appointment"
								? "Evaluator"
								: "Therapist ID"
						}}
					</label>
					<select
						v-if="mode === 'appointment'"
						v-model="assigneeId"
						class="mt-2 w-full rounded border border-gray-300 bg-white px-3 py-2 focus:border-blue-500 focus:outline-none"
						:disabled="isLoading"
					>
						<option value="" disabled>
							{{
								isLoading
									? "Loading evaluators..."
									: "Select an evaluator"
							}}
						</option>
						<option
							v-for="ev in evaluators"
							:key="ev.id"
							:value="ev.id"
						>
							{{ ev.fName }}{{ ev.mInit ? " " + ev.mInit : "" }}
							{{ ev.lName }}
						</option>
					</select>
					<input
						v-else
						v-model="assigneeId"
						type="text"
						class="mt-2 w-full rounded border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none"
						placeholder="Enter user ID"
					/>
				</div>
				<div v-if="mode === 'appointment' && assigneeId" class="mt-4">
					<label class="block text-sm font-medium text-gray-700">Select Day</label>
					<div class="mt-2 flex flex-wrap gap-2">
						<button
							v-for="day in DAYS"
							:key="day"
							type="button"
							class="rounded-full border px-4 py-2 text-sm transition"
							:class="dayButtonClass(day)"
							:disabled="!availability.hasAnySlots(day)"
							@click="selectDay(day)"
						>
							{{ day }}
						</button>
					</div>
					<div v-if="selectedDay" class="mt-4">
						<label class="block text-sm font-medium text-gray-700">Available Times</label>
						<div class="mt-2 flex flex-wrap gap-2">
							<button
								v-for="slot in availability.slotsForWeekday(selectedDay)"
								:key="slot.startMin"
								type="button"
								class="rounded border px-3 py-1 text-sm"
								:class="slotButtonClass(slot)"
								@click="selectSlot(slot)"
							>
								{{ formatTime(slot.startMin) }}
							</button>
						</div>
					</div>
				</div>
				<div
					v-if="errorMessage"
					class="rounded border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
				>
					{{ errorMessage }}
				</div>
			</div>
			<div
				class="flex flex-wrap items-center justify-end gap-3 border-t px-6 py-4"
			>
				<button
					type="button"
					class="rounded border border-gray-300 bg-white px-4 py-2 text-gray-700 hover:bg-gray-50"
					@click="cancel"
				>
					Cancel
				</button>
				<button
					type="button"
					class="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-blue-300"
					:disabled="!assigneeId || (mode === 'appointment' && !selectedSlot) || isSubmitting"
					@click="submitAssignment"
				>
					{{ isSubmitting ? "Submitting..." : "Submit" }}
				</button>
			</div>
		</div>
	</div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from "vue";

type DayOfWeek = "MON" | "TUE" | "WED" | "THU" | "FRI";

const DAYS: DayOfWeek[] = ["MON", "TUE", "WED", "THU", "FRI"];

const { evaluators, isLoading, loadEvaluators } = useEvaluators();
const availability = useEvaluatorAvailability();

const props = defineProps<{
	modelValue: boolean;
	mode: "appointment" | "referral";
	item: Record<string, unknown> | null;
}>();

const emit = defineEmits<{
	(event: "update:modelValue", value: boolean): void;
	(event: "assigned"): void;
}>();

const assigneeId = ref("");
const isSubmitting = ref(false);
const errorMessage = ref("");
const selectedDay = ref<DayOfWeek | null>(null);
const selectedSlot = ref<{ date: Date; startMin: number } | null>(null);

const assignmentLabel = computed(() =>
	props.mode === "appointment" ? "Evaluator ID" : "Therapist ID"
);

watch(
	() => props.modelValue,
	(val) => {
		if (val) {
			assigneeId.value = "";
			errorMessage.value = "";
			selectedDay.value = null;
			selectedSlot.value = null;
			availability.reset();
			if (props.mode === "appointment") {
				loadEvaluators();
			}
		}
	}
);

watch(
	() => assigneeId.value,
	async (id) => {
		selectedDay.value = null;
		selectedSlot.value = null;
		if (id) {
			await availability.load(id);
		} else {
			availability.reset();
		}
	}
);

function closeModal() {
	emit("update:modelValue", false);
	errorMessage.value = "";
}

function cancel() {
	closeModal();
}

function selectDay(d: DayOfWeek) {
	selectedDay.value = d;
	selectedSlot.value = null;
}

function selectSlot(s: { date: Date; startMin: number }) {
	selectedSlot.value = s;
}

function formatTime(min: number): string {
	const h = Math.floor(min / 60).toString().padStart(2, "0");
	const m = (min % 60).toString().padStart(2, "0");
	return `${h}:${m}`;
}

function dayButtonClass(day: DayOfWeek): string {
	if (!availability.hasAnySlots(day)) return "bg-gray-100 text-gray-400 cursor-not-allowed";
	if (selectedDay.value === day) return "bg-blue-600 text-white border-blue-600";
	return "bg-white hover:bg-gray-50";
}

function slotButtonClass(slot: { startMin: number }): string {
	if (selectedSlot.value?.startMin === slot.startMin) return "bg-blue-600 text-white border-blue-600";
	return "bg-white hover:bg-gray-50";
}

async function submitAssignment() {
	if (!props.item) {
		errorMessage.value = "No request selected.";
		return;
	}

	if (!assigneeId.value) {
		errorMessage.value = `${assignmentLabel.value} is required.`;
		return;
	}

	isSubmitting.value = true;
	errorMessage.value = "";

	const endpoint =
		props.mode === "appointment"
			? "/api/session/appointments"
			: "/api/session/referrals";
	const payload =
		props.mode === "appointment"
			? {
					appointmentRequestId: String(props.item.id),
					evaluatorId: assigneeId.value,
					...(selectedSlot.value && { scheduledDate: selectedSlot.value.date.toISOString() }),
				}
			: {
					therapistReferralId: String(props.item.id),
					therapistId: assigneeId.value,
				};

	try {
		await $fetch(endpoint, {
			method: "PUT",
			body: payload,
		});
		emit("assigned");
		closeModal();
	} catch (err) {
		errorMessage.value =
			(err instanceof Error && err.message) ||
			"Failed to complete assignment. Please try again.";
	} finally {
		isSubmitting.value = false;
	}
}
</script>
