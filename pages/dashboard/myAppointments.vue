<template>
	<div class="mx-auto max-w-4xl p-6">
		<h1 class="mb-4 text-2xl font-semibold">My Appointments</h1>
		<div v-if="isLoading" class="text-gray-500">Loading...</div>
		<div v-else-if="!appointments.length" class="text-gray-500">No appointments yet.</div>
		<table v-else class="w-full border-collapse text-left text-sm">
			<thead class="border-b bg-gray-50">
				<tr>
					<th class="px-3 py-2">Patient</th>
					<th class="px-3 py-2">Services</th>
					<th class="px-3 py-2">Scheduled</th>
				</tr>
			</thead>
			<tbody>
				<tr v-for="a in appointments" :key="a.id" class="border-b">
					<td class="px-3 py-2">{{ a.firstName }} {{ a.middleName ?? "" }} {{ a.lastName }}</td>
					<td class="px-3 py-2">{{ a.services }}</td>
					<td class="px-3 py-2">{{ formatDate(a.scheduledDate) }}</td>
				</tr>
			</tbody>
		</table>
	</div>
</template>

<script setup lang="ts">
useDashboardGuard("EVALUATOR");

type Appointment = {
	id: string;
	firstName: string;
	middleName: string | null;
	lastName: string;
	services: string;
	scheduledDate: string | null;
};

const { data, pending } = await useFetch<Appointment[]>("/api/evaluator/myAppointments");
const appointments = computed(() => data.value || []);
const isLoading = computed(() => pending.value);

function formatDate(iso: string | null): string {
	if (!iso) return "—";
	const d = new Date(iso);
	return d.toLocaleString();
}
</script>
