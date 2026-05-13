<template>
	<div class="mx-auto px-6 py-6" style="max-width: none">
		<button
			type="button"
			class="mb-4 inline-flex items-center text-sm text-gray-600 hover:text-gray-900"
			@click="$router.back()"
		>
			← Back
		</button>
		<h1 class="mb-6 text-2xl font-semibold">My Appointments</h1>

		<div v-if="isLoading" class="text-gray-500">Loading...</div>
		<div v-else-if="!appointments.length" class="text-gray-500">
			No appointments yet.
		</div>
		<table v-else class="w-full border-collapse text-left text-sm">
			<thead class="border-b bg-gray-50">
				<tr>
					<th class="px-3 py-2">Patient</th>
					<th class="px-3 py-2">Type</th>
					<th class="px-3 py-2">Scheduled</th>
					<th class="px-3 py-2">Duration</th>
					<th class="px-3 py-2">Actions</th>
				</tr>
			</thead>
			<tbody>
				<tr v-for="a in appointments" :key="a.id" class="border-b">
					<td class="px-3 py-2">
						{{ a.patientName ?? a.patientId ?? "—" }}
					</td>
					<td class="px-3 py-2">{{ a.typeName ?? "—" }}</td>
					<td class="px-3 py-2">{{ formatDate(a.time) }}</td>
					<td class="px-3 py-2">{{ a.duration }} min</td>
					<td class="px-3 py-2">
						<div class="flex gap-2">
							<button
								type="button"
								:disabled="updating[a.id]"
								class="rounded bg-green-600 px-3 py-1 text-xs text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:bg-gray-400"
								@click="updateStatus(a.id, 'COMPLETED')"
							>
								Complete
							</button>
							<button
								type="button"
								:disabled="updating[a.id]"
								class="rounded bg-red-600 px-3 py-1 text-xs text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:bg-gray-400"
								@click="updateStatus(a.id, 'CANCELED')"
							>
								Cancel
							</button>
						</div>
					</td>
				</tr>
			</tbody>
		</table>
	</div>
</template>

<script setup lang="ts">
useDashboardGuard("THERAPIST");

type TherapistAppointment = {
	id: string;
	time: string;
	duration: number;
	typeName: string | null;
	patientId: string | null;
	patientName: string | null;
};

const { data, pending, refresh } = await useFetch<TherapistAppointment[]>(
	"/api/therapist/myAppointments"
);
const appointments = computed(() => data.value || []);
const isLoading = computed(() => pending.value);
const updating = reactive<Record<string, boolean>>({});

async function updateStatus(id: string, status: "COMPLETED" | "CANCELED") {
	updating[id] = true;
	try {
		await $fetch(`/api/session/${id}`, {
			method: "PATCH",
			body: { status },
		});
		await refresh();
	} catch (err) {
		console.error(err);
		alert("Failed to update appointment.");
	} finally {
		updating[id] = false;
	}
}

function formatDate(iso: string | null): string {
	if (!iso) return "—";
	return new Date(iso).toLocaleString();
}
</script>
