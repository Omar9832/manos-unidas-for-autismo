<template>
	<div class="mx-auto px-6 py-6" style="max-width: none">
		<button
			@click="$router.back()"
			class="mb-4 inline-flex items-center text-sm text-gray-600 hover:text-gray-900"
		>
			← Back
		</button>
		<h1 class="mb-6 text-2xl font-semibold">My Appointments</h1>

		<div v-if="isLoading" class="text-gray-500">Loading...</div>
		<div v-else-if="!appointments.length" class="text-gray-500">
			No appointments yet.
		</div>
		<div v-else>
			<div
				class="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:gap-6"
			>
				<div>
					<label class="block text-sm font-medium text-gray-700"
						>Search by patient name</label
					>
					<input
						v-model="searchQuery"
						type="text"
						placeholder="First, middle, or last name..."
						class="mt-1 block w-full rounded border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-blue-500"
					/>
				</div>
				<div>
					<label class="block text-sm font-medium text-gray-700"
						>Filter by service</label
					>
					<select
						v-model="selectedService"
						class="mt-1 block w-full rounded border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-blue-500"
					>
						<option value="">All services</option>
						<option
							v-for="svc in availableServices"
							:key="svc"
							:value="svc"
						>
							{{ svc }}
						</option>
					</select>
				</div>
				<div>
					<label class="block text-sm font-medium text-gray-700"
						>Before date</label
					>
					<input
						v-model="beforeDate"
						type="date"
						class="mt-1 block w-full rounded border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-blue-500"
					/>
				</div>
			</div>

			<table class="w-full border-collapse text-left text-sm">
				<thead class="border-b bg-gray-50">
					<tr>
						<th class="px-3 py-2">Patient</th>
						<th class="px-3 py-2">Services</th>
						<th class="px-3 py-2">Scheduled</th>
						<th class="px-3 py-2">Actions</th>
					</tr>
				</thead>
				<tbody>
					<tr
						v-for="a in filteredAppointments"
						:key="a.id"
						class="border-b"
					>
						<td class="px-3 py-2">
							{{ a.firstName }} {{ a.middleName ?? "" }}
							{{ a.lastName }}
						</td>
						<td class="px-3 py-2">
							<span
								v-for="svc in parseServices(a.services)"
								:key="svc"
								class="mr-1 mb-1 inline-block rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-medium text-blue-800"
							>
								{{ svc }}
							</span>
						</td>
						<td class="px-3 py-2">
							{{ formatDate(a.scheduledDate) }}
						</td>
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

const { data, pending, refresh } = await useFetch<Appointment[]>(
	"/api/evaluator/myAppointments"
);
const appointments = computed(() => data.value || []);
const isLoading = computed(() => pending.value);

const searchQuery = ref("");
const selectedService = ref("");
const beforeDate = ref("");
const updating = reactive<Record<string, boolean>>({});

async function updateStatus(id: string, status: "COMPLETED" | "CANCELED") {
	updating[id] = true;
	try {
		await $fetch(`/api/session/appointments/${id}`, {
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

function parseServices(s: string): string[] {
	try {
		const parsed = JSON.parse(s);
		return Array.isArray(parsed) ? parsed : [s];
	} catch {
		return [s];
	}
}

const availableServices = computed(() => {
	const services = new Set<string>();
	appointments.value.forEach((a) => {
		parseServices(a.services).forEach((svc) => services.add(svc));
	});
	return Array.from(services).sort();
});

const filteredAppointments = computed(() => {
	return appointments.value.filter((a) => {
		const fullName =
			`${a.firstName} ${a.middleName ?? ""} ${a.lastName}`.toLowerCase();
		const matchesSearch = fullName.includes(
			searchQuery.value.toLowerCase()
		);

		const appServices = parseServices(a.services);
		const matchesService =
			!selectedService.value ||
			appServices.includes(selectedService.value);

		const matchesDate =
			!beforeDate.value ||
			(a.scheduledDate &&
				new Date(a.scheduledDate) < new Date(beforeDate.value));

		return matchesSearch && matchesService && matchesDate;
	});
});

function formatDate(iso: string | null): string {
	if (!iso) return "—";
	const d = new Date(iso);
	return d.toLocaleString();
}
</script>
