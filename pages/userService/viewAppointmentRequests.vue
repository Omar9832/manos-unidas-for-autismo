<template>
	<div class="font-sc-encode p-4">
		<button
			type="button"
			class="mb-4 inline-flex items-center text-sm text-gray-600 hover:text-gray-900"
			@click="$router.back()"
		>
			← Back
		</button>
		<!-- Header -->
		<div class="mb-2">
			<h1 class="font-cormorant-garamond text-2xl font-bold">
				Evaluation Appointment Requests
			</h1>
		</div>
		<div class="mb-4 flex justify-end">
			<RefreshButton :onRefresh="refreshAppointments" />
		</div>
		<AssignModal
			v-model:modelValue="isAssignModalOpen"
			:mode="assignMode"
			:item="selectedAppointment"
			@assigned="handleAppointmentAssigned"
		/>

		<!-- Appointments Table -->
		<table class="w-full table-auto border-collapse">
			<thead class="bg-gray-100">
				<tr>
					<th class="px-4 py-2 text-left">Name</th>
					<th class="px-4 py-2 text-left">Email</th>
					<th class="px-4 py-2 text-left">Phone</th>
					<th class="px-4 py-2 text-left">Service Type</th>
					<th class="px-4 py-2 text-left">Actions</th>
				</tr>
			</thead>
			<tbody>
				<tr
					v-for="appointment in appointmentRequests"
					:key="appointment.id"
					class="cursor-pointer border-t hover:bg-gray-100"
					@click="openAssignModal(appointment)"
				>
					<td class="px-4 py-2">
						<span
							class="cursor-pointer text-blue-600 hover:underline"
						>
							{{ appointment.firstName }}
							{{ appointment.lastName }}
						</span>
					</td>
					<td class="px-4 py-2">{{ appointment.email || "—" }}</td>
					<td class="px-4 py-2">{{ appointment.phone || "—" }}</td>
					<td class="px-4 py-2">
						{{ appointment.serviceType || "—" }}
					</td>
					<td class="px-4 py-2">
						<button
							type="button"
							:disabled="deleting[appointment.id]"
							class="rounded bg-red-600 px-3 py-1 text-xs text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:bg-gray-400"
							@click.stop="deleteAppointment(appointment.id)"
						>
							Delete
						</button>
					</td>
				</tr>
				<tr v-if="!appointmentRequests.length" class="border-t">
					<td colspan="5" class="px-4 py-2 text-center">
						No appointment requests found.
					</td>
				</tr>
			</tbody>
		</table>

		<!-- Error State -->
		<div v-if="error" class="mt-4 text-red-600">
			Failed to load appointment requests.
		</div>
	</div>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from "vue";
import AssignModal from "./assignModal.vue";
import RefreshButton from "./refreshButton.vue";
import { useFetch, useCookie } from "nuxt/app";
import { AccessPermission } from "~/types/permissions";

const access = useCookie<Record<AccessPermission, boolean> | null>(
	"AccessPermission"
);

interface Appointment {
	id: string;
	firstName: string;
	lastName: string;
	email: string;
	phone: string;
	serviceType: string;
}

const {
	data: appointmentData,
	error,
	refresh: refreshAppointmentData,
} = access.value?.[AccessPermission.USER_SERVICE]
	? useFetch<Appointment[]>("/api/session/appointments")
	: {
			data: ref([]),
			error: ref("User not authorized to view appointment requests"),
			refresh: async () => {},
		};

const appointmentRequests = computed(() => appointmentData?.value ?? []);
const isAssignModalOpen = ref(false);
const selectedAppointment = ref<Appointment | null>(null);
const assignMode = ref<"appointment" | "referral">("appointment");

function openAssignModal(appointment: Appointment) {
	selectedAppointment.value = appointment;
	assignMode.value = "appointment";
	isAssignModalOpen.value = true;
}

async function handleAppointmentAssigned() {
	await refreshAppointmentData();
}

async function refreshAppointments() {
	await refreshAppointmentData();
}

const deleting = reactive<Record<string, boolean>>({});

async function deleteAppointment(id: string) {
	if (!confirm("Delete this appointment request? This cannot be undone."))
		return;
	deleting[id] = true;
	try {
		await $fetch(`/api/session/appointments/${id}`, { method: "DELETE" });
		await refreshAppointmentData();
	} catch (err) {
		console.error(err);
		alert("Failed to delete appointment request.");
	} finally {
		deleting[id] = false;
	}
}
</script>
