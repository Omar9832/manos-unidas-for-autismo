<template>
	<div class="font-sc-encode p-4">
		<button
			type="button"
			class="mb-4 inline-flex items-center text-sm text-gray-600 hover:text-gray-900"
			@click="$router.back()"
		>
			← Back
		</button>
		<!-- Header + Search -->
		<div class="mb-4 flex items-center">
			<h1 class="font-cormorant-garamond text-2xl font-bold">
				View All Patients
			</h1>

			<div
				class="ml-4 flex flex-1 items-center overflow-hidden rounded border border-gray-300"
			>
				<input
					v-model="searchQuery"
					type="text"
					placeholder="Search by name..."
					class="flex-1 px-3 py-2 focus:outline-none"
				/>
				<button class="px-3">
					<Search class="h-5 w-5" />
				</button>
			</div>
		</div>

		<!-- Patients Table (REFERRALS ONLY) -->
		<table class="w-full table-auto border-collapse">
			<thead class="bg-gray-100">
				<tr>
					<th class="px-4 py-2 text-left">Name</th>
					<th class="px-4 py-2 text-left">Age</th>
					<th class="px-4 py-2 text-left">Gender</th>
					<th v-if="isEvaluator" class="px-4 py-2 text-left">
						Refer to Therapist
					</th>
				</tr>
			</thead>

			<tbody>
				<tr
					v-for="ref in filteredReferrals"
					:key="ref.id"
					class="border-t hover:bg-gray-100"
				>
					<td
						class="cursor-pointer px-4 py-2"
						@click="openModal(ref)"
					>
						{{ ref.patient.name }}
					</td>
					<td
						class="cursor-pointer px-4 py-2"
						@click="openModal(ref)"
					>
						{{ ref.patient.age ?? "—" }}
					</td>
					<td
						class="cursor-pointer px-4 py-2"
						@click="openModal(ref)"
					>
						{{ ref.patient.gender ?? "—" }}
					</td>
					<td v-if="isEvaluator" class="px-4 py-2">
						<div
							v-if="ref.therapistType"
							class="mb-1 text-sm text-gray-700"
						>
							Referred Therapy Type:
							<span class="font-medium">{{
								ref.therapistType
							}}</span>
						</div>
						<div class="flex items-center gap-2">
							<select
								v-model="referralInputs[ref.id]"
								class="flex-1 rounded border border-gray-300 px-2 py-1 text-sm focus:outline-none"
								@click.stop
							>
								<option value="" disabled>
									Select therapy type...
								</option>
								<option
									v-for="label in Object.values(therapyTypes)"
									:key="label"
									:value="label"
								>
									{{ label }}
								</option>
							</select>
							<button
								type="button"
								:disabled="
									!referralInputs[ref.id] ||
									referralSubmitting[ref.id]
								"
								class="rounded bg-blue-600 px-3 py-1 text-sm text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-gray-400"
								@click.stop="submitReferral(ref)"
							>
								{{
									referralSubmitting[ref.id]
										? "..."
										: ref.therapistType
											? "Change"
											: "Refer"
								}}
							</button>
						</div>
					</td>
				</tr>

				<tr v-if="!filteredReferrals.length" class="border-t">
					<td
						:colspan="isEvaluator ? 4 : 3"
						class="px-4 py-2 text-center"
					>
						No patients found.
					</td>
				</tr>
			</tbody>
		</table>

		<!-- MODAL -->
		<PatientModal
			v-if="is_clicked && selectedItem"
			:patient="{
				id: selectedItem.patient.id,
				name: selectedItem.patient.name,
				gender: selectedItem.patient.gender,
				age: selectedItem.patient.age,
				identification: selectedItem.patient.identification,

				email: selectedItem.patient.email,
				phone: selectedItem.patient.phone,
				whatsApp: selectedItem.patient.whatsApp,
				contactPref: selectedItem.patient.contactPref,

				diagnosed: selectedItem.patient.diagnosed,
				sponsorId: selectedItem.patient.sponsorId,
			}"
			:therapist="selectedItem.therapist"
			:therapyRecommendation="selectedItem.therapyRecommendation"
			:therapistType="selectedItem.therapistType"
			:createdAt="selectedItem.createdAt"
			@close="is_clicked = false"
		/>
	</div>
</template>

<script setup lang="ts">
import { ref, computed, reactive } from "vue";
import { Search } from "lucide-vue-next";
import PatientModal from "~/components/therapy/PatientModal.vue";
import { AccessPermission } from "~/types/permissions";
import { therapyTypes } from "~/composables/therapy/therapyData";

/* AUTH */
const { userId } = useAuthState();
const access = useCookie<Record<AccessPermission, boolean> | null>(
	"AccessPermission"
);
const isEvaluator = computed(
	() => access.value?.[AccessPermission.EVALUATOR] === true
);

/* STATE */
const searchQuery = ref("");
const is_clicked = ref(false);
const selectedItem = ref<any>(null);

/* FETCH REFERRALS (THIS IS THE ONLY DATA SOURCE YOU NEED) */
const { data: referrals, refresh: refreshReferrals } = await useFetch(
	"/api/session/referrals"
);

/* SEARCH FILTER */
const filteredReferrals = computed(() => {
	if (!referrals.value) return [];

	return referrals.value.filter((r: any) =>
		r.patient.name.toLowerCase().includes(searchQuery.value.toLowerCase())
	);
});

/* OPEN MODAL */
function openModal(ref: any) {
	selectedItem.value = ref;
	is_clicked.value = true;
}

/* REFER TO THERAPIST */
const referralInputs = reactive<Record<string, string>>({});
const referralSubmitting = reactive<Record<string, boolean>>({});

async function submitReferral(ref: any) {
	const therapistType = (referralInputs[ref.id] ?? "").trim();
	if (!therapistType) return;
	referralSubmitting[ref.id] = true;
	try {
		const body: Record<string, string> = {
			therapistType,
			therapyRecommendation: "",
			appointmentRequestId: ref.id,
		};
		if (ref.patient.id) body.patientId = ref.patient.id;
		await $fetch("/api/therapistReferral", { method: "POST", body });
		referralInputs[ref.id] = "";
		await refreshReferrals();
		alert("Referral submitted.");
	} catch (err) {
		console.error(err);
		alert("Failed to submit referral.");
	} finally {
		referralSubmitting[ref.id] = false;
	}
}
</script>
