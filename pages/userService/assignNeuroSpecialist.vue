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
				Assign Neuro Specialist Referrals
			</h1>
		</div>
		<div class="mb-4 flex justify-end">
			<RefreshButton :onRefresh="refreshReferrals" />
		</div>
		<AssignTherapistModal
			v-model:modelValue="isAssignTherapistModalOpen"
			:item="selectedTherapistReferral"
			@assigned="handleTherapistReferralAssigned"
		/>

		<!-- Neuro Specialist Referrals (therapist referrals) -->
		<section class="mb-8">
			<h2 class="mb-4 text-xl font-semibold">
				Neuro Specialist Referrals
			</h2>
			<table class="w-full table-auto border-collapse">
				<thead class="bg-gray-100">
					<tr>
						<th class="w-1/5 px-4 py-2 text-left">Patient</th>
						<th class="w-1/5 px-4 py-2 text-left">Evaluator</th>
						<th class="w-1/5 px-4 py-2 text-left">
							Therapist Type
						</th>
						<th class="w-1/5 px-4 py-2 text-left">
							Recommendation
						</th>
						<th class="w-1/5 px-4 py-2 text-left">Submitted At</th>
					</tr>
				</thead>
				<tbody>
					<tr
						v-for="referral in referrals"
						:key="referral.id"
						class="cursor-pointer border-t hover:bg-gray-100"
						@click="openAssignTherapistModal(referral)"
					>
						<td class="px-4 py-2">
							<span class="text-blue-600 hover:underline">
								{{ referral.Patient?.User?.User?.fName }}
								{{ referral.Patient?.User?.User?.lName }} ({{
									referral.patientId
								}})
							</span>
						</td>
						<td class="px-4 py-2">
							{{ referral.Evaluator?.fName }}
							{{
								referral.Evaluator?.lName ||
								referral.evaluatorId ||
								"—"
							}}
						</td>
						<td class="px-4 py-2">
							{{ referral.therapistType || "—" }}
						</td>
						<td class="px-4 py-2">
							{{ referral.therapyRecommendation || "—" }}
						</td>
						<td class="px-4 py-2">
							{{ formatDate(referral.submittedAt) }}
						</td>
					</tr>
					<tr v-if="!referrals.length" class="border-t">
						<td colspan="5" class="px-4 py-2 text-center">
							No neuro specialist referrals found.
						</td>
					</tr>
				</tbody>
			</table>

			<!-- Error State -->
			<div v-if="error" class="mt-4 text-red-600">
				Failed to load referral requests.
			</div>
		</section>
	</div>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import AssignTherapistModal from "./assignTherapistModal.vue";
import RefreshButton from "./refreshButton.vue";
import { useFetch, useCookie } from "#imports";
import { AccessPermission } from "~/types/permissions";

const access = useCookie<Record<AccessPermission, boolean> | null>(
	"AccessPermission"
);

interface TherapistReferralRequest {
	id: string;
	patientId: string;
	evaluatorId: string;
	therapyRecommendation: string;
	therapistType: string;
	submittedAt: string;
	Patient?: {
		User?: {
			User?: {
				fName: string;
				lName: string;
			};
		};
	};
	Evaluator?: {
		fName: string;
		lName: string;
	};
}

const {
	data: referralData,
	error,
	refresh: refreshReferralData,
} = access.value?.[AccessPermission.USER_SERVICE]
	? useFetch<TherapistReferralRequest[]>("/api/therapistReferral")
	: {
			data: ref([]),
			error: ref("User not authorized to view referral requests"),
			refresh: async () => {},
		};

const referrals = computed(() => referralData?.value ?? []);
const isAssignTherapistModalOpen = ref(false);
const selectedTherapistReferral = ref<TherapistReferralRequest | null>(null);

function openAssignTherapistModal(referral: TherapistReferralRequest) {
	selectedTherapistReferral.value = referral;
	isAssignTherapistModalOpen.value = true;
}

async function handleTherapistReferralAssigned() {
	await refreshReferralData();
}

async function refreshReferrals() {
	await refreshReferralData();
}

function formatDate(value: string) {
	return value ? new Date(value).toLocaleString() : "—";
}
</script>
